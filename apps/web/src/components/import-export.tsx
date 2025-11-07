"use client"

import type React from "react"
import { useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { exportSongAsJSON, importSongFromJSON } from "@/lib/storage"
import type { Song } from "@/lib/types"
import { Download, Upload } from "lucide-react"

interface ImportExportProps {
  song: Song | undefined
  onImportSong: (song: Song) => void
}

export const ImportExport: React.FC<ImportExportProps> = ({ song, onImportSong }) => {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleExport = () => {
    if (!song) return
    const json = exportSongAsJSON(song)
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${song.name.replace(/\s+/g, "-")}-midi.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      const importedSong = importSongFromJSON(content)
      if (importedSong) {
        onImportSong(importedSong)
        alert("Song imported successfully!")
      } else {
        alert("Failed to import song. Invalid JSON format.")
      }
    }
    reader.readAsText(file)

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <Card className="p-4 gap-3 border border-gray-200 bg-white shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Import / Export</h3>
        <span className="text-xs text-gray-500">JSON</span>
      </div>
      <p className="text-xs text-gray-600">
        Import a song from JSON or export the current song.
      </p>
      <div className="flex gap-2">
        <Button
          onClick={handleExport}
          disabled={!song}
          size="sm"
          className="flex-1 gap-2 bg-linear-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-4 h-4" />
          Export
        </Button>
        <Button
          onClick={handleImportClick}
          variant="outline"
          size="sm"
          className="flex-1 gap-2 border-gray-300 bg-white hover:bg-gray-50"
        >
          <Upload className="w-4 h-4" />
          Import
        </Button>
      </div>
      <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileSelect} className="hidden" />
    </Card>
  )
}
