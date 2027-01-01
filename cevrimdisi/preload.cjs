const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('cevrimdisi', { kapat: () => ipcRenderer.send('kapat') });
