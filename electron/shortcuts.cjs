const { app, globalShortcut, ipcMain } = require('electron')
const fs = require('fs')
const path = require('path')

const DEFAULT = 'Control+Alt+Z'

function registerShortcuts(getMainWin) {
  const file = path.join(app.getPath('userData'), 'shortcut.json')

  // đọc phím đã lưu, chưa có thì dùng mặc định
  let current = DEFAULT
  try { current = JSON.parse(fs.readFileSync(file, 'utf8')).shortcut || DEFAULT } catch {}

  const register = key => {
    try {
      return globalShortcut.register(key, () => {
        getMainWin()?.webContents.send('shortcut:capture')
      })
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
    if (next !== current) globalShortcut.unregister(current)
    current = next
    fs.writeFileSync(file, JSON.stringify({ shortcut: next }))
    return true
  })

  app.on('will-quit', () => globalShortcut.unregisterAll())
}

module.exports = { registerShortcuts }