import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SheetBody } from "@/components/ui/sheet";
import type { Song } from "@/lib/types";
import {
  AlertCircle,
  Clock,
  FileText,
  Hash,
  Music,
  Music2,
  Save,
  Sparkles,
} from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

interface SongEditorProps {
  song: Song;
  onSave: (updates: Partial<Song>) => void;
  onCancel: () => void;
}

export const SongEditor: React.FC<SongEditorProps> = ({
  song,
  onSave,
  onCancel,
}) => {
  const [name, setName] = useState(song.name);
  const [description, setDescription] = useState(song.description || "");
  const [totalDuration, setTotalDuration] = useState(song.totalDuration);
  const [trackLabels, setTrackLabels] = useState(song.trackLabels);
  const [tags, setTags] = useState(song.tags?.join(", ") || "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Reset form when song changes
  useEffect(() => {
    setName(song.name);
    setDescription(song.description || "");
    setTotalDuration(song.totalDuration);
    setTrackLabels(song.trackLabels);
    setTags(song.tags?.join(", ") || "");
    setErrors({});
  }, [song.id]);

  const handleTrackLabelChange = (index: number, value: string) => {
    const newLabels = [...trackLabels];
    newLabels[index] = value;
    setTrackLabels(newLabels);
    if (errors.trackLabels) {
      setErrors((prev) => ({ ...prev, trackLabels: "" }));
    }
  };

  const handleSave = useCallback(async () => {
    const validate = (): boolean => {
      const newErrors: Record<string, string> = {};

      if (!name.trim()) {
        newErrors.name = "Song name is required";
      } else if (name.length > 100) {
        newErrors.name = "Song name must be less than 100 characters";
      }

      if (description.length > 500) {
        newErrors.description = "Description must be less than 500 characters";
      }

      if (totalDuration < 1 || totalDuration > 300) {
        newErrors.totalDuration = "Duration must be between 1 and 300 seconds";
      }

      if (trackLabels.some((label) => label.length > 50)) {
        newErrors.trackLabels = "Track labels must be less than 50 characters";
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    };

    if (!validate()) {
      toast.error("Please fix the errors before saving", {
        icon: <AlertCircle className="w-4 h-4" />,
      });
      return;
    }

    setIsSaving(true);
    try {
      const tagsArray = tags
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      onSave({
        name: name.trim(),
        description: description.trim() || undefined,
        totalDuration: Math.min(300, Math.max(1, totalDuration)),
        trackLabels,
        tags: tagsArray.length > 0 ? tagsArray : undefined,
      });

      toast.success("Song updated successfully!", {
        icon: <Save className="w-4 h-4" />,
      });
      onCancel();
    } catch (error) {
      toast.error("Failed to save song. Please try again.", {
        icon: <AlertCircle className="w-4 h-4" />,
      });
    } finally {
      setIsSaving(false);
    }
  }, [name, description, totalDuration, trackLabels, tags, onSave, onCancel]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCancel();
      } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSave, onCancel]);

  const hasChanges =
    name !== song.name ||
    description !== (song.description || "") ||
    totalDuration !== song.totalDuration ||
    JSON.stringify(trackLabels) !== JSON.stringify(song.trackLabels) ||
    tags !== (song.tags?.join(", ") || "");

  return (
    <SheetBody>
      <div className="space-y-6">
        {/* Beautiful Header */}
        <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-emerald-500 via-teal-500 to-cyan-500 p-6 text-white shadow-xl">
          <div className="absolute inset-0 bg-linear-to-br from-white/10 to-transparent" />
          <div className="relative flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm shadow-lg ring-2 ring-white/30">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold tracking-tight">
                Edit Song Details
              </h2>
              <p className="mt-1 text-sm text-white/90">
                Update your song information and settings
              </p>
            </div>
          </div>
        </div>

        {/* Unsaved Changes Warning */}
        {hasChanges && (
          <div className="relative overflow-hidden rounded-xl border border-blue-200/70 bg-linear-to-r from-blue-50 to-cyan-50 p-4 shadow-sm">
            <div className="absolute inset-0 bg-linear-to-r from-blue-100/50 to-transparent" />
            <div className="relative flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                <AlertCircle className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-900">
                  You have unsaved changes
                </p>
                <p className="mt-1 text-xs text-blue-700">
                  Press{" "}
                  <kbd className="px-1.5 py-0.5 rounded bg-blue-100 text-xs font-mono font-semibold">
                    ⌘
                  </kbd>{" "}
                  +{" "}
                  <kbd className="px-1.5 py-0.5 rounded bg-blue-100 text-xs font-mono font-semibold">
                    Enter
                  </kbd>{" "}
                  to save quickly
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {/* Song Name Section */}
          <div className="group space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Music className="h-4 w-4 text-emerald-600" />
              Song Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) {
                    setErrors((prev) => ({ ...prev, name: "" }));
                  }
                }}
                placeholder="Enter song name"
                className={`pl-10 shadow-sm transition-all duration-200 focus:ring-2 ${
                  errors.name
                    ? "border-red-500 focus:ring-red-500"
                    : "focus:ring-emerald-500"
                }`}
                autoFocus
              />
              <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Music className="h-4 w-4" />
              </div>
            </div>
            {errors.name && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 p-2 text-xs text-red-700">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.name}</span>
              </div>
            )}
          </div>

          {/* Description Section */}
          <div className="group space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <FileText className="h-4 w-4 text-emerald-600" />
              Description{" "}
              <span className="text-gray-400 text-xs font-normal">
                (optional)
              </span>
            </label>
            <div className="relative">
              <textarea
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description) {
                    setErrors((prev) => ({ ...prev, description: "" }));
                  }
                }}
                placeholder="Enter song description (optional)"
                className={`w-full resize-none rounded-lg border border-gray-300 bg-white px-4 py-2.5 pl-10 text-sm shadow-sm transition-all duration-200 hover:border-gray-400 focus:outline-none focus:ring-2 ${
                  errors.description
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                    : "focus:border-emerald-500 focus:ring-emerald-500"
                }`}
                rows={3}
              />
              <div className="pointer-events-none absolute left-3 top-3 text-gray-400">
                <FileText className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              {errors.description ? (
                <div className="flex items-center gap-2 rounded-lg bg-red-50 p-2 text-xs text-red-700">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.description}</span>
                </div>
              ) : (
                <p className="text-xs text-gray-500">
                  {description.length}/500 characters
                </p>
              )}
            </div>
          </div>

          {/* Duration Section */}
          <div className="group space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Clock className="h-4 w-4 text-emerald-600" />
              Total Duration{" "}
              <span className="text-gray-400 text-xs font-normal">
                (seconds, max 300)
              </span>
            </label>
            <div className="relative">
              <Input
                type="number"
                min="1"
                max="300"
                value={totalDuration}
                onChange={(e) => {
                  const value = Number.parseInt(e.target.value) || 1;
                  setTotalDuration(value);
                  if (errors.totalDuration) {
                    setErrors((prev) => ({ ...prev, totalDuration: "" }));
                  }
                }}
                className={`pl-10 shadow-sm transition-all duration-200 focus:ring-2 ${
                  errors.totalDuration
                    ? "border-red-500 focus:ring-red-500"
                    : "focus:ring-emerald-500"
                }`}
              />
              <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Clock className="h-4 w-4" />
              </div>
            </div>
            {errors.totalDuration ? (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 p-2 text-xs text-red-700">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.totalDuration}</span>
              </div>
            ) : (
              <div className="rounded-lg bg-emerald-50 px-3 py-2">
                <p className="text-xs font-medium text-emerald-700">
                  Current duration:{" "}
                  <span className="font-mono font-semibold">
                    {Math.floor(totalDuration / 60)}:
                    {(totalDuration % 60).toString().padStart(2, "0")}
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* Track Labels Section */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Music2 className="h-4 w-4 text-emerald-600" />
              Track Labels
            </label>
            <div className="rounded-xl border border-gray-200 bg-linear-to-br from-gray-50 to-white p-4 shadow-sm">
              <div className="grid grid-cols-2 gap-3">
                {trackLabels.map((label, index) => (
                  <div key={index} className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                        <span className="text-xs font-bold">{index + 1}</span>
                      </div>
                      Track {index + 1}
                    </label>
                    <Input
                      value={label}
                      onChange={(e) =>
                        handleTrackLabelChange(index, e.target.value)
                      }
                      placeholder={`Track ${index + 1}`}
                      className="text-sm shadow-sm transition-all duration-200 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                ))}
              </div>
            </div>
            {errors.trackLabels && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 p-2 text-xs text-red-700">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.trackLabels}</span>
              </div>
            )}
          </div>

          {/* Tags Section */}
          <div className="group space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Hash className="h-4 w-4 text-emerald-600" />
              Tags{" "}
              <span className="text-gray-400 text-xs font-normal">
                (optional, comma-separated)
              </span>
            </label>
            <div className="relative">
              <Input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g., rock, drums, 120bpm"
                className="pl-10 shadow-sm transition-all duration-200 focus:ring-2 focus:ring-emerald-500"
              />
              <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Hash className="h-4 w-4" />
              </div>
            </div>
            <p className="text-xs text-gray-500">
              Enter keywords separated by commas for searching and organization
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button
            onClick={onCancel}
            variant="outline"
            disabled={isSaving}
            type="button"
            className="flex-1 border-gray-300 shadow-sm transition-all duration-200 hover:bg-gray-50 hover:shadow-md"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant="default"
            disabled={isSaving || !hasChanges}
            className="flex-1 bg-linear-to-r from-emerald-600 via-teal-600 to-cyan-600 shadow-lg shadow-emerald-500/30 transition-all duration-300 hover:scale-[1.02] hover:from-emerald-500 hover:via-teal-500 hover:to-cyan-500 hover:shadow-xl hover:shadow-emerald-500/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {isSaving ? (
              <>
                <span className="mr-2 animate-spin">⏳</span>
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>
    </SheetBody>
  );
};
