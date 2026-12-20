import { create } from 'zustand'
import type { AppInfo } from '../../../../shared/api'

interface AppInfoState {
  appInfo: AppInfo | null
  errorMessage: string
  loadAppInfo: () => Promise<void>
}

export const useAppInfoStore = create<AppInfoState>()((set) => ({
  appInfo: null,
  errorMessage: '',
  loadAppInfo: async () => {
    try {
      set({ appInfo: await window.appApi.getAppInfo(), errorMessage: '' })
    } catch (error) {
      set({ errorMessage: `Could not load app information: ${String(error)}` })
    }
  }
}))
