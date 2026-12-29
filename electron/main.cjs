const { app, BrowserWindow, ipcMain, desktopCapturer, screen, Tray, Menu } = require('electron')
const path = require('path')
const { imageToText, getWorker } = require('./ocr.cjs')
const { registerShortcuts } = require('./shortcuts.cjs')
const appIcon = path.join(__dirname, app.isPackaged ? '../dist/icon.png' : '../public/icon.png')

if (!app.requestSingleInstanceLock()) app.exit()
  app.on('second-instance', () => {
  if (mainWin) showMain()
})


let mainWin, overlayWin, display, shot, done
const preload = path.join(__dirname, 'preload.cjs')
const sleep = ms => new Promise(r => setTimeout(r, ms))

function load(win, hash = '') {
  if (app.isPackaged) win.loadFile(path.join(__dirname, '../dist/index.html'), { hash })
  else win.loadURL(`http://localhost:2307/#${hash}`)
}

async function closeOverlay() {
  overlayWin.webContents.send('shot', null) // xoá ảnh cũ
  await sleep(50)
  overlayWin.hide()
  mainWin.show()
}

app.whenReady().then(() => {
  mainWin = new BrowserWindow({
    icon: appIcon,
    frame: false,
    width: 950, height: 620, useContentSize: true,
    resizable: false, maximizable: false, fullscreenable: false,
    autoHideMenuBar: true, webPreferences: { preload },
  })
  mainWin.on('closed', () => app.quit())
  load(mainWin)

  overlayWin = new BrowserWindow({
    type: 'toolbar', transparent: true, frame: false, show: false,
    skipTaskbar: true, hasShadow: false,
    webPreferences: { preload, backgroundThrottling: false },
  })
  overlayWin.setAlwaysOnTop(true, 'screen-saver')
  load(overlayWin, 'overlay')
  getWorker().catch(console.error)
  registerShortcuts(() => mainWin)

  createTray()
  mainWin.on('minimize', () => mainWin.hide())
})

let tray // phải khai báo ngoài cùng, nếu không icon sẽ tự mất

function showMain() {
  if (mainWin.isMinimized()) mainWin.restore()
  mainWin.show()
  mainWin.focus()
}

function createTray() {
  const icon = app.isPackaged ? '../dist/tray.png' : '../public/tray.png'
  tray = new Tray(path.join(__dirname, icon))
  tray.setToolTip('Tool Mini')
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Chụp màn hình', click: () => mainWin.webContents.send('shortcut:capture') },
    { label: 'Mở giao diện', click: showMain },
    { type: 'separator' },
    { label: 'Thoát', click: () => app.quit() },
  ]))

  tray.on('click', showMain)
  tray.on('double-click', showMain) // Windows, macOS
}

ipcMain.handle('hide', () => mainWin.hide())
ipcMain.handle('close', () => mainWin.close())

ipcMain.handle('capture', async () => {
  done?.('')
  mainWin.hide()
  await sleep(150)

  try {
    display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint())
    const { bounds, workArea, scaleFactor } = display
    const sources = await desktopCapturer.getSources({
      types: ['screen'],
      thumbnailSize: {
        width: Math.round(bounds.width * scaleFactor),
        height: Math.round(bounds.height * scaleFactor),
      },
    })
    const source = sources.find(s => s.display_id === String(display.id)) || sources[0]
    shot = source.thumbnail // khung hình đóng băng

    overlayWin.setBounds(workArea)
    overlayWin.webContents.send('shot', {
      url: shot.toDataURL(),
      left: bounds.x - workArea.x,
      top: bounds.y - workArea.y,
      width: bounds.width,
      height: bounds.height,
    })
    return new Promise(resolve => { done = resolve })
  } catch (err) {
    console.error(err)
    mainWin.show()
    return 'Lỗi: ' + err.message
  }
})

ipcMain.handle('ready', () => {
  overlayWin.show()
  overlayWin.focus()
})

ipcMain.handle('cancel', async () => {
  await closeOverlay()
  done?.('')
})

ipcMain.handle('crop', async (_e, rect) => {
  await closeOverlay()
  try {
    const { bounds, workArea } = display
    const s = shot.getSize().width / bounds.width
    const image = shot.crop({
      x: Math.round((workArea.x - bounds.x + rect.x) * s),
      y: Math.round((workArea.y - bounds.y + rect.y) * s),
      width: Math.round(rect.w * s),
      height: Math.round(rect.h * s),
    })
    done?.(await imageToText(image))
  } catch (err) {
    console.error(err)
    done?.('Lỗi: ' + err.message)
  }
})