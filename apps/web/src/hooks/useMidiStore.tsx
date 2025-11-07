"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import type { Song, MidiNote } from "@/lib/types"
import { loadStorageState, saveStorageState } from "@/lib/storage"
import { generateId } from "@/lib/utils"

interface MidiContextType {
  songs: Song[]
  currentSongId: string | null
  currentSong: Song | undefined
  setSongs: (setter: (prev: Song[]) => Song[]) => void

  // Song operations
  createSong: (name: string, description?: string) => void
  updateSong: (id: string, updates: Partial<Song>) => void
  deleteSong: (id: string) => void
  setCurrentSong: (id: string | null) => void

  // Note operations
  addNote: (note: Omit<MidiNote, "id">) => boolean
  updateNote: (noteId: string, updates: Partial<MidiNote>) => boolean
  deleteNote: (noteId: string) => void

  // Persistence
  loadFromStorage: () => void
  saveToStorage: () => void
}

export const MidiContext = createContext<MidiContextType | undefined>(undefined)

export const MidiProvider = ({ children }: { children: ReactNode }) => {
  const [songs, setSongs] = useState<Song[]>([])
  const [currentSongId, setCurrentSongId] = useState<string | null>(null)

  // Load initial state
  const loadFromStorage = useCallback(() => {
    const state = loadStorageState()
    setSongs(state.songs)
    setCurrentSongId(state.currentSongId)
  }, [])

  // Save to storage
  const saveToStorage = useCallback(() => {
    saveStorageState({ songs, currentSongId })
  }, [songs, currentSongId])

  // Song operations
  const createSong = useCallback((name: string, description?: string) => {
    const newSong: Song = {
      id: generateId(),
      name,
      description,
      totalDuration: 60,
      trackLabels: ["Track 1", "Track 2", "Track 3", "Track 4", "Track 5", "Track 6", "Track 7", "Track 8"],
      notes: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    setSongs((prev) => [...prev, newSong])
  }, [])

  const updateSong = useCallback((id: string, updates: Partial<Song>) => {
    setSongs((prev) => prev.map((song) => (song.id === id ? { ...song, ...updates, updatedAt: Date.now() } : song)))
  }, [])

  const deleteSong = useCallback(
    (id: string) => {
      setSongs((prev) => prev.filter((song) => song.id !== id))
      if (currentSongId === id) setCurrentSongId(null)
    },
    [currentSongId],
  )

  const setCurrentSongFn = useCallback((id: string | null) => {
    setCurrentSongId(id)
  }, [])

  // Note operations
  const addNote = useCallback(
    (note: Omit<MidiNote, "id">) => {
      let success = false
      setSongs((prev) =>
        prev.map((song) => {
          if (song.id === currentSongId) {
            // Check for duplicates
            const duplicate = song.notes.some((n) => n.track === note.track && n.time === note.time)
            if (duplicate) return song

            success = true
            return {
              ...song,
              notes: [...song.notes, { ...note, id: generateId() }],
              updatedAt: Date.now(),
            }
          }
          return song
        }),
      )
      return success
    },
    [currentSongId],
  )

  const updateNote = useCallback(
    (noteId: string, updates: Partial<MidiNote>) => {
      let success = false
      setSongs((prev) =>
        prev.map((song) => {
          if (song.id === currentSongId) {
            // Prevent duplicates when changing track/time
            const target = song.notes.find((n) => n.id === noteId)
            const nextTrack = (updates.track ?? target?.track) ?? 1
            const nextTime = (updates.time ?? target?.time) ?? 0
            const duplicate = song.notes.some(
              (n) => n.id !== noteId && n.track === nextTrack && n.time === nextTime,
            )
            if (duplicate) {
              return song
            }
            success = true
            return {
              ...song,
              notes: song.notes.map((note) => (note.id === noteId ? { ...note, ...updates } : note)),
              updatedAt: Date.now(),
            }
          }
          return song
        }),
      )
      return success
    },
    [currentSongId],
  )

  const deleteNote = useCallback(
    (noteId: string) => {
      setSongs((prev) =>
        prev.map((song) => {
          if (song.id === currentSongId) {
            return {
              ...song,
              notes: song.notes.filter((note) => note.id !== noteId),
              updatedAt: Date.now(),
            }
          }
          return song
        }),
      )
    },
    [currentSongId],
  )

  const currentSong = songs.find((s) => s.id === currentSongId)

  const value: MidiContextType = {
    songs,
    currentSongId,
    currentSong,
    setSongs,
    createSong,
    updateSong,
    deleteSong,
    setCurrentSong: setCurrentSongFn,
    addNote,
    updateNote,
    deleteNote,
    loadFromStorage,
    saveToStorage,
  }

  return <MidiContext.Provider value={value}>{children}</MidiContext.Provider>
}

export const useMidiStore = () => {
  const context = useContext(MidiContext)
  if (!context) {
    throw new Error("useMidiStore must be used within MidiProvider")
  }
  return context
}
