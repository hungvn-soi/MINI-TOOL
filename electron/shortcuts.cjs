const { app, globalShortcut, ipcMain } = require('electron')
const fs = require('fs')
const path = require('path')

function registerShortcuts(getMainWin) {
  const file = path.join(app.getPath('userData'), 'shortcut.json')
  let current = 'Control+Alt+Z'
  try { current = JSON.parse(fs.readFileSync(file, 'utf8')).shortcut || current } catch {}

const register = key => {
  try {
    const ok = globalShortcut.register(key, () => {
      // console.log('Đã nhấn', key)
      getMainWin()?.webContents.send('shortcut:capture')
    })
    // console.log('Đăng ký', key, ok)
    return ok
  } catch (err) {
    console.log(err.message)
    return false
  }
}

  if (!register(current)) console.log('Không đăng ký được:', current)

  ipcMain.handle('shortcut:get', () => current)
  ipcMain.handle('shortcut:set', (_e, next) => {
    if (next === current && globalShortcut.isRegistered(next)) return true
    if (!register(next)) return false
    globalShortcut.unregister(current)
    current = next
    fs.writeFileSync(file, JSON.stringify({ shortcut: next }))
    return true
  })

  app.on('will-quit', () => globalShortcut.unregisterAll())
}

module.exports = { registerShortcuts }