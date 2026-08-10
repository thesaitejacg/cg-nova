export interface DuixAvailability {
  isAvailable: boolean
  reason: string | null
}

export type DuixAvatarStage
  = | 'downloading-base'
    | 'unzipping-base'
    | 'downloading-model'
    | 'unzipping-model'
    | 'initializing'
    | 'ready'
    | 'playing'
    | 'error'

export interface DuixAvatarStatus {
  message: string
  progress: number | null
  stage: DuixAvatarStage
}
