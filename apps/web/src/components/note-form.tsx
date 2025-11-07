"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MidiNote, Song } from "@/lib/types";
import { presetColors, validateNote } from "@/lib/utils";
import { Clock, FileText, Music, Palette, Sparkles, Type } from "lucide-react";
import type React from "react";
import { useEffect, useState } from "react";

interface NoteFormProps {
  song: Song;
  note?: MidiNote;
  onSubmit: (note: Omit<MidiNote, "id">) => void;
  onCancel: () => void;
  duplicateError?: boolean;
  defaultTrack?: number;
  defaultTime?: number;
}

export const NoteForm: React.FC<NoteFormProps> = ({
  song,
  note,
  onSubmit,
  onCancel,
  duplicateError,
  defaultTrack,
  defaultTime,
}) => {
  const [track, setTrack] = useState(note?.track || defaultTrack || 1);
  const [time, setTime] = useState(note?.time || defaultTime || 0);
  const [title, setTitle] = useState(note?.title || "");
  const [description, setDescription] = useState(note?.description || "");
  const [color, setColor] = useState(note?.color || presetColors[0]);
  const [icon, setIcon] = useState(note?.icon || "");
  const [error, setError] = useState("");

  useEffect(() => {
    if (note) {
      setTrack(note.track);
      setTime(note.time);
      setTitle(note.title);
      setDescription(note.description as string);
      setColor(note.color);
      setIcon(note.icon as string);
    }
  }, [note]);

  useEffect(() => {
    if (!note) {
      if (typeof defaultTrack === "number") setTrack(defaultTrack);
      if (typeof defaultTime === "number") setTime(defaultTime);
    }
  }, [defaultTrack, defaultTime, note]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    const validation = validateNote(track, time, song.totalDuration);
    if (!validation.valid) {
      setError(validation.error || "Invalid note");
      return;
    }

    onSubmit({
      track,
      time,
      title,
      description,
      color,
      icon,
    });
  };

  return (
    <div className="space-y-6">
      {/* Beautiful Header */}
      <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-indigo-500 via-purple-500 to-pink-500 p-6 text-white shadow-xl">
        <div className="absolute inset-0 bg-linear-to-br from-white/10 to-transparent" />
        <div className="relative flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm shadow-lg ring-2 ring-white/30">
            {note ? (
              <Sparkles className="h-7 w-7 text-white" />
            ) : (
              <Music className="h-7 w-7 text-white" />
            )}
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold tracking-tight">
              {note ? "Edit Note" : "Create New Note"}
            </h2>
            <p className="mt-1 text-sm text-white/90">
              {note
                ? "Update your note details"
                : "Fill in the details to add a new note"}
            </p>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {(error || duplicateError) && (
        <div className="relative overflow-hidden rounded-xl border border-red-200/70 bg-linear-to-r from-red-50 to-orange-50 p-4 text-sm text-red-700 shadow-sm animate-fade-in">
          <div className="absolute inset-0 bg-linear-to-r from-red-100/50 to-transparent" />
          <div className="relative flex items-start gap-3">
            <div className="mt-0.5 shrink-0">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-red-200">
                <span className="text-xs font-bold">!</span>
              </div>
            </div>
            <p className="flex-1">
              {duplicateError
                ? "A note already exists at this position (track + time)."
                : error}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Track & Time Section */}
        <div className="grid grid-cols-2 gap-4">
          <div className="group space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Music className="h-4 w-4 text-indigo-600" />
              Track (1-8)
            </label>
            <div className="relative">
              <select
                value={track}
                onChange={(e) => setTrack(Number.parseInt(e.target.value))}
                className="w-full appearance-none rounded-lg border border-gray-300 bg-white px-4 py-2.5 pl-10 text-sm shadow-sm transition-all duration-200 hover:border-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {Array.from({ length: 8 }).map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1} - {song.trackLabels[i]}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Music className="h-4 w-4" />
              </div>
            </div>
          </div>

          <div className="group space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Clock className="h-4 w-4 text-indigo-600" />
              Time (seconds)
            </label>
            <div className="relative">
              <Input
                type="number"
                min="0"
                max={song.totalDuration}
                step="0.5"
                value={time}
                onChange={(e) =>
                  setTime(Number.parseFloat(e.target.value) || 0)
                }
                className="pl-10 shadow-sm transition-all duration-200 focus:ring-2 focus:ring-indigo-500"
              />
              <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Clock className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>

        {/* Title Section */}
        <div className="group space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Type className="h-4 w-4 text-indigo-600" />
            Title <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., C4, Kick, Snare"
              className="pl-10 shadow-sm transition-all duration-200 focus:ring-2 focus:ring-indigo-500"
            />
            <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Type className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Description Section */}
        <div className="group space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <FileText className="h-4 w-4 text-indigo-600" />
            Description{" "}
            <span className="text-gray-400 text-xs font-normal">
              (optional)
            </span>
          </label>
          <div className="relative">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details about this note"
              className="w-full resize-none rounded-lg border border-gray-300 bg-white px-4 py-2.5 pl-10 text-sm shadow-sm transition-all duration-200 hover:border-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              rows={3}
            />
            <div className="pointer-events-none absolute left-3 top-3 text-gray-400">
              <FileText className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Color Section */}
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Palette className="h-4 w-4 text-indigo-600" />
            Color
          </label>

          {/* Color Preview */}
          <div className="relative overflow-hidden rounded-xl border-2 border-gray-200 bg-linear-to-br from-gray-50 to-white p-4 shadow-sm">
            <div
              className="absolute inset-0 opacity-10"
              style={{ backgroundColor: color }}
            />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="h-12 w-12 rounded-lg border-2 border-white shadow-lg ring-2 ring-gray-200"
                  style={{ backgroundColor: color }}
                />
                <div>
                  <p className="text-sm font-semibold text-gray-700">
                    Selected Color
                  </p>
                  <p className="text-xs font-mono text-gray-500">
                    {color.toUpperCase()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Preset Colors */}
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">
              Preset Colors
            </p>
            <div className="flex flex-wrap gap-2.5">
              {presetColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`group relative h-12 w-12 rounded-xl border-2 transition-all duration-300 hover:scale-110 hover:shadow-lg ${
                    color === c
                      ? "scale-110 border-gray-900 shadow-xl ring-4 ring-indigo-400 ring-offset-2"
                      : "border-gray-300 hover:border-gray-500"
                  }`}
                  style={{ backgroundColor: c }}
                  title={c}
                >
                  {color === c && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="h-2 w-2 rounded-full bg-white shadow-sm" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button
            onClick={onCancel}
            variant="outline"
            type="button"
            size={"lg"}
            className="flex-1 border-gray-300 shadow-sm transition-all duration-200 hover:bg-gray-50 hover:shadow-md cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="default"
            size={"lg"}
            className="flex-1 bg-linear-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:scale-[1.02] hover:from-indigo-500 hover:via-purple-500 hover:to-pink-500 hover:shadow-xl hover:shadow-indigo-500/40 cursor-pointer"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            {note ? "Update Note" : "Create Note"}
          </Button>
        </div>
      </form>
    </div>
  );
};
