import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import { CHANNELS, type AppApi } from '../shared/api'

const invoke =
  (channel: string) =>
  (...args: unknown[]) =>
    ipcRenderer.invoke(channel, ...args)

const subscribe =
  <T>(channel: string) =>
  (listener: (payload: T) => void) => {
    const forward = (_event: IpcRendererEvent, payload: T) => listener(payload)
    ipcRenderer.on(channel, forward)
    return () => void ipcRenderer.removeListener(channel, forward)
  }

const appApi: AppApi = {
  getAppInfo: invoke(CHANNELS.appInfo),
  presentations: {
    list: invoke(CHANNELS.presentationsList),
    create: invoke(CHANNELS.presentationsCreate),
    update: invoke(CHANNELS.presentationsUpdate),
    remove: invoke(CHANNELS.presentationsRemove)
  },
  live: {
    get: invoke(CHANNELS.liveGet),
    showSlide: invoke(CHANNELS.liveShowSlide),
    showBackground: invoke(CHANNELS.liveShowBackground),
    clear: invoke(CHANNELS.liveClear),
    onChange: subscribe(CHANNELS.liveChanged)
  },
  media: {
    list: invoke(CHANNELS.mediaList),
    add: invoke(CHANNELS.mediaAdd),
    remove: invoke(CHANNELS.mediaRemove)
  },
  displays: {
    list: invoke(CHANNELS.displaysList),
    setOutput: invoke(CHANNELS.displaysSetOutput),
    onChange: subscribe(CHANNELS.displaysChanged)
  },
  playlists: {
    list: invoke(CHANNELS.playlistsList),
    create: invoke(CHANNELS.playlistsCreate),
    remove: invoke(CHANNELS.playlistsRemove),
    addItem: invoke(CHANNELS.playlistsAddItem),
    moveItem: invoke(CHANNELS.playlistsMoveItem),
    removeItem: invoke(CHANNELS.playlistsRemoveItem)
  }
}

contextBridge.exposeInMainWorld('appApi', appApi)
