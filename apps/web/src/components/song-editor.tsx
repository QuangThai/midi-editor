import type React from "react"
import { useState, useEffect, useCallback } from "react"
import type { Song } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SheetBody, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { toast } from "sonner"
import { X, Save, AlertCircle } from "lucide-react"

interface SongEditorProps {
  song: Song
  onSave: (updates: Partial<Song>) => void
  onCancel: () => void
}

export const SongEditor: React.FC<SongEditorProps> = ({ song, onSave, onCancel }) => {
  const [name, setName] = useState(song.name)
  const [description, setDescription] = useState(song.description || "")
  const [totalDuration, setTotalDuration] = useState(song.totalDuration)
  const [trackLabels, setTrackLabels] = useState(song.trackLabels)
  const [tags, setTags] = useState(song.tags?.join(", ") || "")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSaving, setIsSaving] = useState(false)

  // Reset form when song changes
  useEffect(() => {
    setName(song.name)
    setDescription(song.description || "")
    setTotalDuration(song.totalDuration)
    setTrackLabels(song.trackLabels)
    setTags(song.tags?.join(", ") || "")
    setErrors({})
  }, [song.id])

  const handleTrackLabelChange = (index: number, value: string) => {
    const newLabels = [...trackLabels]
    newLabels[index] = value
    setTrackLabels(newLabels)
    if (errors.trackLabels) {
      setErrors((prev) => ({ ...prev, trackLabels: "" }))
    }
  }

  const handleSave = useCallback(async () => {
    const validate = (): boolean => {
      const newErrors: Record<string, string> = {}

      if (!name.trim()) {
        newErrors.name = "Song name is required"
      } else if (name.length > 100) {
        newErrors.name = "Song name must be less than 100 characters"
      }

      if (description.length > 500) {
        newErrors.description = "Description must be less than 500 characters"
      }

      if (totalDuration < 1 || totalDuration > 300) {
        newErrors.totalDuration = "Duration must be between 1 and 300 seconds"
      }

      if (trackLabels.some((label) => label.length > 50)) {
        newErrors.trackLabels = "Track labels must be less than 50 characters"
      }

      setErrors(newErrors)
      return Object.keys(newErrors).length === 0
    }

    if (!validate()) {
      toast.error("Please fix the errors before saving", {
        icon: <AlertCircle className="w-4 h-4" />,
      })
      return
    }

    setIsSaving(true)
    try {
      const tagsArray = tags
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0)

      onSave({
        name: name.trim(),
        description: description.trim() || undefined,
        totalDuration: Math.min(300, Math.max(1, totalDuration)),
        trackLabels,
        tags: tagsArray.length > 0 ? tagsArray : undefined,
      })

      toast.success("Song updated successfully!", {
        icon: <Save className="w-4 h-4" />,
      })
      onCancel()
    } catch (error) {
      toast.error("Failed to save song. Please try again.", {
        icon: <AlertCircle className="w-4 h-4" />,
      })
    } finally {
      setIsSaving(false)
    }
  }, [name, description, totalDuration, trackLabels, tags, onSave, onCancel])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCancel()
      } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        handleSave()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [handleSave, onCancel])

  const hasChanges =
    name !== song.name ||
    description !== (song.description || "") ||
    totalDuration !== song.totalDuration ||
    JSON.stringify(trackLabels) !== JSON.stringify(song.trackLabels) ||
    tags !== (song.tags?.join(", ") || "")

  return (
    <>
      <SheetHeader>
        <div className="flex items-center justify-between">
          <SheetTitle>Edit Song Details</SheetTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </SheetHeader>
      <SheetBody>
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Song Name <span className="text-red-500">*</span>
            </label>
            <Input
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: "" }))
                }
              }}
              placeholder="Enter song name"
              className={errors.name ? "border-red-500 focus:ring-red-500" : ""}
              autoFocus
            />
            {errors.name && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => {
                setDescription(e.target.value)
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: "" }))
                }
              }}
              placeholder="Enter song description (optional)"
              className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 transition-colors ${
                errors.description
                  ? "border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
              rows={3}
            />
            <div className="flex items-center justify-between mt-1">
              {errors.description ? (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.description}
                </p>
              ) : (
                <p className="text-xs text-gray-500">
                  {description.length}/500 characters
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Total Duration <span className="text-gray-500 text-xs">(seconds, max 300)</span>
            </label>
            <Input
              type="number"
              min="1"
              max="300"
              value={totalDuration}
              onChange={(e) => {
                const value = Number.parseInt(e.target.value) || 1
                setTotalDuration(value)
                if (errors.totalDuration) {
                  setErrors((prev) => ({ ...prev, totalDuration: "" }))
                }
              }}
              className={errors.totalDuration ? "border-red-500 focus:ring-red-500" : ""}
            />
            {errors.totalDuration && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.totalDuration}
              </p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Current duration: {Math.floor(totalDuration / 60)}:{(totalDuration % 60).toString().padStart(2, "0")}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Track Labels
            </label>
            <div className="grid grid-cols-2 gap-3">
              {trackLabels.map((label, index) => (
                <div key={index}>
                  <label className="text-xs text-gray-600 block mb-1.5 font-medium">
                    Track {index + 1}
                  </label>
                  <Input
                    value={label}
                    onChange={(e) => handleTrackLabelChange(index, e.target.value)}
                    placeholder={`Track ${index + 1}`}
                    className="text-sm"
                  />
                </div>
              ))}
            </div>
            {errors.trackLabels && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.trackLabels}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Tags <span className="text-gray-500 text-xs font-normal">(optional, comma-separated)</span>
            </label>
            <Input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g., rock, drums, 120bpm"
            />
            <p className="text-xs text-gray-500 mt-1.5">
              Enter keywords separated by commas for searching and organization
            </p>
          </div>

          {hasChanges && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-blue-800">
                You have unsaved changes. Press <kbd className="px-1.5 py-0.5 bg-blue-100 rounded text-xs font-mono">⌘</kbd> + <kbd className="px-1.5 py-0.5 bg-blue-100 rounded text-xs font-mono">Enter</kbd> to save quickly.
              </p>
            </div>
          )}

          <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
            <Button
              onClick={onCancel}
              variant="outline"
              disabled={isSaving}
              className="min-w-[100px]"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              variant="default"
              disabled={isSaving || !hasChanges}
              className="min-w-[100px] bg-linear-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500"
            >
              {isSaving ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </div>
      </SheetBody>
    </>
  )
}
