const { app, BrowserWindow, ipcMain, desktopCapturer, screen, Tray, Menu } = require('electron')
const path = require('path')
const { imageToText, getWorker } = require('./ocr.cjs')
const { registerShortcuts } = require('./shortcuts.cjs')

let mainWin, overlayWin, tray, display, shot, done
const preload = path.join(__dirname, 'preload.cjs')
const asset = name => path.join(__dirname, app.isPackaged ? '../dist' : '../public', name)
const sleep = ms => new Promise(r => setTimeout(r, ms))

// chỉ cho chạy 1 bản
if (!app.requestSingleInstanceLock()) app.exit()
app.on('second-instance', () => { if (mainWin) showMain() })

function load(win, hash = '') {
  if (app.isPackaged) win.loadFile(path.join(__dirname, '../dist/index.html'), { hash })
  else win.loadURL(`http://localhost:2307/#${hash}`)
}

function showMain() {
  if (mainWin.isMinimized()) mainWin.restore()
  mainWin.show()
  mainWin.focus()
  setTimeout(() => mainWin.webContents.invalidate(), 50)
}

function createMain() {
mainWin = new BrowserWindow({
  icon: asset('icon.png'),
  frame: false,
  width: 950, height: 620, useContentSize: true,
  minWidth: 950, minHeight: 620,
  resizable: false,     // thêm: không kéo mép để đổi kích thước
  maximizable: false,   // thêm: không phóng to
  fullscreenable: false, autoHideMenuBar: true,
  webPreferences: { preload, backgroundThrottling: false },
})
  mainWin.on('closed', () => app.quit())
  mainWin.on('minimize', () => mainWin.hide())
  mainWin.webContents.on('render-process-gone', (_e, details) => {
    console.log('Renderer chết:', details.reason)
    load(mainWin)
  })
  load(mainWin)
}

function createOverlay() {
  overlayWin = new BrowserWindow({
    type: 'toolbar', transparent: true, frame: false, show: false,
    skipTaskbar: true, hasShadow: false,
    webPreferences: { preload, backgroundThrottling: false },
  })
  overlayWin.setAlwaysOnTop(true, 'screen-saver')
  load(overlayWin, 'overlay')
}

function createTray() {
  tray = new Tray(asset('tray.png'))
  tray.setToolTip('Tool Mini')
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Chụp màn hình', click: () => mainWin.webContents.send('shortcut:capture') },
    { label: 'Mở giao diện', click: showMain },
    { type: 'separator' },
    { label: 'Thoát', click: () => app.quit() },
  ]))
  tray.on('click', showMain)
}

async function closeOverlay() {
  overlayWin.webContents.send('shot', null)
  await sleep(50)
  overlayWin.hide()
  showMain()
}

app.whenReady().then(() => {
  createMain()
  createOverlay()
  createTray()
  registerShortcuts(() => mainWin)
  getWorker().catch(console.error)
})

ipcMain.handle('hide', () => mainWin.hide())
ipcMain.handle('close', () => mainWin.close())
ipcMain.handle('toggle-maximize', () => {
  if (mainWin.isMaximized()) mainWin.unmaximize()
  else mainWin.maximize()
})

ipcMain.handle('capture', async () => {
  done?.('')
  mainWin.hide()
  await sleep(130)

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
    shot = source.thumbnail

    overlayWin.setBounds(workArea)
    overlayWin.webContents.send('shot', {
      url: `data:image/jpeg;base64,${shot.toJPEG(90).toString('base64')}`,
      left: bounds.x - workArea.x,
      top: bounds.y - workArea.y,
      width: bounds.width,
      height: bounds.height,
    })
    return new Promise(resolve => { done = resolve })
  } catch (err) {
    console.error(err)
    showMain()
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