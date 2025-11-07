"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { MidiNote, Song } from "@/lib/types";
import { presetColors, validateNote } from "@/lib/utils";
import { X } from "lucide-react";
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
    <Card className="p-4 space-y-4 bg-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">
          {note ? "Edit Note" : "Add New Note"}
        </h3>
        <button
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {(error || duplicateError) && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
          {duplicateError
            ? "A note already exists at this position (track + time)."
            : error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Track (1-8)
            </label>
            <select
              value={track}
              onChange={(e) => setTrack(Number.parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Array.from({ length: 8 }).map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} - {song.trackLabels[i]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Time (seconds)
            </label>
            <Input
              type="number"
              min="0"
              max={song.totalDuration}
              step="0.5"
              value={time}
              onChange={(e) => setTime(Number.parseFloat(e.target.value) || 0)}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Title (required)
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., C4, Kick, Snare"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add details about this note"
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={2}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Color
          </label>
          <div className="flex gap-2 flex-wrap">
            {presetColors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-8 h-8 rounded-full border-2 transition-all ${
                  color === c ? "border-gray-800 scale-110" : "border-gray-300"
                }`}
                style={{ backgroundColor: c }}
                title={c}
              />
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <label className="text-sm text-gray-600">Custom:</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-10 h-10 border border-gray-300 rounded cursor-pointer"
              />
              <span className="text-xs text-gray-500 font-mono">{color}</span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Icon/Emoji (optional)
          </label>
          <Input
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            placeholder="e.g., 🥁 🎸 🎹"
            maxLength={4}
          />
        </div>

        <div className="flex gap-2 justify-end pt-2">
          <Button onClick={onCancel} variant="outline" type="button">
            Cancel
          </Button>
          <Button type="submit" variant="default">
            {note ? "Update Note" : "Add Note"}
          </Button>
        </div>
      </form>
    </Card>
  );
};
