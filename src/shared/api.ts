export const CHANNELS = {
  appInfo: 'app:get-info',
  presentationsList: 'presentations:list',
  presentationsCreate: 'presentations:create',
  presentationsUpdate: 'presentations:update',
  presentationsRemove: 'presentations:remove',
  liveGet: 'live:get',
  liveShowSlide: 'live:show-slide',
  liveShowBackground: 'live:show-background',
  liveClear: 'live:clear',
  liveChanged: 'live:changed',
  mediaList: 'media:list',
  mediaAdd: 'media:add',
  mediaRemove: 'media:remove',
  displaysList: 'displays:list',
  displaysSetOutput: 'displays:set-output',
  displaysChanged: 'displays:changed',
  playlistsList: 'playlists:list',
  playlistsCreate: 'playlists:create',
  playlistsRemove: 'playlists:remove',
  playlistsAddItem: 'playlists:add-item',
  playlistsMoveItem: 'playlists:move-item',
  playlistsRemoveItem: 'playlists:remove-item'
} as const

export const MEDIA_SCHEME = 'kima-media'
export const MEDIA_KINDS = { image: 'image', video: 'video' } as const
export const LAYERS = { text: 'text', background: 'background', all: 'all' } as const
export const MOVE_DIRECTIONS = { up: 'up', down: 'down' } as const
export const OUTPUT_ROLES = { audience: 'audience', stage: 'stage' } as const

export type MediaKind = (typeof MEDIA_KINDS)[keyof typeof MEDIA_KINDS]
export type Layer = (typeof LAYERS)[keyof typeof LAYERS]
export type MoveDirection = (typeof MOVE_DIRECTIONS)[keyof typeof MOVE_DIRECTIONS]

export type OutputRole = (typeof OUTPUT_ROLES)[keyof typeof OUTPUT_ROLES]

export interface AppInfo {
  electron: string
  sqlite: string
}

export interface Presentation {
  id: number
  title: string
  body: string
  createdAt: string
  updatedAt: string
}

export interface PresentationInput {
  title: string
  body: string
}

export interface Media {
  id: number
  name: string
  kind: MediaKind
  url: string
}

export interface LiveState {
  text: { presentationId: number; slideIndex: number; content: string; next: string } | null
  background: { mediaId: number; kind: MediaKind; url: string } | null
}

export interface DisplayInfo {
  id: number
  label: string
  isOperatorDisplay: boolean
  outputs: Record<OutputRole, boolean>
}

export interface PlaylistItem {
  id: number
  presentationId: number
  title: string
}

export interface Playlist {
  id: number
  name: string
  items: PlaylistItem[]
}

type Unsubscribe = () => void

export interface AppApi {
  getAppInfo: () => Promise<AppInfo>
  presentations: {
    list: () => Promise<Presentation[]>
    create: (input: { title: string }) => Promise<Presentation>
    update: (id: number, input: PresentationInput) => Promise<Presentation>
    remove: (id: number) => Promise<void>
  }
  live: {
    get: () => Promise<LiveState>
    showSlide: (presentationId: number, slideIndex: number) => Promise<void>
    showBackground: (mediaId: number) => Promise<void>
    clear: (layer: Layer) => Promise<void>
    onChange: (listener: (state: LiveState) => void) => Unsubscribe
  }
  media: {
    list: () => Promise<Media[]>
    add: () => Promise<Media[]>
    remove: (id: number) => Promise<void>
  }
  displays: {
    list: () => Promise<DisplayInfo[]>
    setOutput: (role: OutputRole, displayId: number, isEnabled: boolean) => Promise<void>
    onChange: (listener: (displays: DisplayInfo[]) => void) => Unsubscribe
  }
  playlists: {
    list: () => Promise<Playlist[]>
    create: (input: { name: string }) => Promise<Playlist>
    remove: (id: number) => Promise<void>
    addItem: (playlistId: number, presentationId: number) => Promise<void>
    moveItem: (itemId: number, direction: MoveDirection) => Promise<void>
    removeItem: (itemId: number) => Promise<void>
  }
}

declare global {
  interface Window {
    appApi: AppApi
  }
}
