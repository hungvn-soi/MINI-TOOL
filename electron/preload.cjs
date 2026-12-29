const { contextBridge, ipcRenderer } = require('electron')

// đăng ký nghe tín hiệu từ main, trả về hàm huỷ đăng ký
const listen = (channel, cb) => {
  const fn = (_e, data) => cb(data)
  ipcRenderer.on(channel, fn)
  return () => ipcRenderer.removeListener(channel, fn)
}

contextBridge.exposeInMainWorld('api', {
  capture: () => ipcRenderer.invoke('capture'),
  cancel: () => ipcRenderer.invoke('cancel'),
  crop: (rect) => ipcRenderer.invoke('crop', rect),
  ready: () => ipcRenderer.invoke('ready'),
  onShot: (cb) => listen('shot', cb),
  onShortcut: (cb) => listen('shortcut:capture', () => cb()),
  hide: () => ipcRenderer.invoke('hide'),
  close: () => ipcRenderer.invoke('close'),
})

contextBridge.exposeInMainWorld('capture', {
  getShortcut: () => ipcRenderer.invoke('shortcut:get'),
  setShortcut: (key) => ipcRenderer.invoke('shortcut:set', key),
})