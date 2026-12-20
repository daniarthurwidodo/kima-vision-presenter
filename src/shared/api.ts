export const APP_INFO_CHANNEL = 'app:get-info'

export interface AppInfo {
  electron: string
  sqlite: string
}

export interface AppApi {
  getAppInfo: () => Promise<AppInfo>
}

declare global {
  interface Window {
    appApi: AppApi
  }
}
