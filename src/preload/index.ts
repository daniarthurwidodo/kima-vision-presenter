import { contextBridge, ipcRenderer } from 'electron'
import { APP_INFO_CHANNEL, type AppApi } from '../shared/api'

const appApi: AppApi = {
  getAppInfo: () => ipcRenderer.invoke(APP_INFO_CHANNEL)
}

contextBridge.exposeInMainWorld('appApi', appApi)
