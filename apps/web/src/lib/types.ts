export interface MidiNote {
  id: string
  track: number // 1-8
  time: number // in seconds
  title: string
  description?: string
  color: string // hex color
  icon?: string // emoji or icon
}

export interface Song {
  id: string
  name: string
  description?: string
  totalDuration: number // max 300 seconds
  trackLabels: string[] // labels for tracks 1-8
  notes: MidiNote[]
  tags?: string[]
  createdAt: number
  updatedAt: number
}

export interface StorageState {
  songs: Song[]
  currentSongId: string | null
}
