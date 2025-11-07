import type { Song, StorageState, MidiNote } from "./types"
import { generateId } from "./utils"

const STORAGE_KEY = "midi-editor-data"

export const loadStorageState = (): StorageState => {
  if (typeof window === "undefined") return { songs: [], currentSongId: null }

  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : { songs: [], currentSongId: null }
  } catch {
    return { songs: [], currentSongId: null }
  }
}

export const saveStorageState = (state: StorageState): void => {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export const exportSongAsJSON = (song: Song): string => {
  return JSON.stringify(song, null, 2)
}

export const importSongFromJSON = (jsonString: string): Song | null => {
  try {
    const raw = JSON.parse(jsonString)
    if (!raw || typeof raw !== "object") return null

    // Basic shape checks
    const name: string | undefined = raw.name
    const description: string | undefined = raw.description
    const totalDurationNum: number = Number(raw.totalDuration)
    const trackLabels: string[] = Array.isArray(raw.trackLabels)
      ? raw.trackLabels.slice(0, 8)
      : Array.from({ length: 8 }, (_, i) => `Track ${i + 1}`)
    const notesArr: any[] = Array.isArray(raw.notes) ? raw.notes : []

    if (!name || Number.isNaN(totalDurationNum)) return null

    // Clamp duration 1..300
    const totalDuration = Math.min(300, Math.max(1, totalDurationNum))

    // Normalize notes
    const notes: MidiNote[] = notesArr
      .map((n) => ({
        id: generateId(),
        track: Math.min(8, Math.max(1, Number(n.track) || 1)),
        time: Math.max(0, Math.min(totalDuration, Number(n.time) || 0)),
        title: typeof n.title === "string" && n.title.trim() ? n.title : "Untitled",
        description: typeof n.description === "string" ? n.description : undefined,
        color: typeof n.color === "string" && n.color ? n.color : "#3B82F6",
        icon: typeof n.icon === "string" ? n.icon : undefined,
      }))

    const song: Song = {
      id: generateId(),
      name,
      description,
      totalDuration,
      trackLabels: trackLabels.length === 8
        ? trackLabels
        : [...trackLabels, ...Array.from({ length: 8 - trackLabels.length }, (_, i) => `Track ${trackLabels.length + i + 1}`)],
      notes,
      tags: Array.isArray(raw.tags) ? raw.tags.filter((t: unknown) => typeof t === "string") : undefined,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    return song
  } catch {
    return null
  }
}
