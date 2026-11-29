export type StudioAspect = 'landscape' | 'portrait' | 'square'
export type SceneStyle = 'city' | 'road' | 'rings'
export type StudioSpec = {
  scene: SceneStyle; color: string; seed: number
  understood: string[]; approximated: string[]; unsupported: string[]
}
export type StudioProject = {
  id: string; ownerId: string; title: string; artistName: string; prompt: string
  sourceId: string; startSeconds: number; durationSeconds: number; aspect: StudioAspect
  status: 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled'
  stage: string; progress: number; error?: string; createdAt: string; updatedAt: string
  rights: boolean[]; spec: StudioSpec; cancelRequested?: boolean; attempt: number
  output?: { bytes: number; width: number; height: number; duration: number; avDeltaMs: number }
}
export type StudioTrack = { id: string; title: string; duration: number }
export type StudioAsset = { id: string; ownerId: string; name: string; duration: number; bytes: number }
export type StudioSnapshot = {
  enabled: boolean; user: { name: string }; tracks: StudioTrack[]; projects: StudioProject[]
  workerOnline: boolean; storage: string
}
