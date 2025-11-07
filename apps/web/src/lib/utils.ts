import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = (seconds % 60).toFixed(0)
  return `${mins}:${Number.parseInt(secs) < 10 ? "0" : ""}${secs}`
}

export function calculateNotePosition(
  time: number,
  trackIndex: number,
  cellHeight: number,
  trackWidth: number,
  timeInterval = 5,
): { top: number; left: number } {
  const top = (time / timeInterval) * cellHeight
  const left = trackIndex * trackWidth
  return { top, left }
}

export function getTimeFromPosition(top: number, cellHeight: number, timeInterval = 5): number {
  return (top / cellHeight) * timeInterval
}

export function validateNote(track: number, time: number, duration: number): { valid: boolean; error?: string } {
  if (track < 1 || track > 8) {
    return { valid: false, error: "Track must be between 1 and 8" }
  }
  if (time < 0 || time > duration) {
    return { valid: false, error: "Time must be within song duration" }
  }
  return { valid: true }
}

export const presetColors = [
  "#EF4444", // red
  "#F97316", // orange
  "#EAB308", // yellow
  "#22C55E", // green
  "#10B981", // emerald
  "#06B6D4", // cyan
  "#3B82F6", // blue
  "#8B5CF6", // purple
  "#EC4899", // pink
  "#000000", // black
  "#FFFFFF", // white
  "#808080", // gray
  "#C0C0C0", // silver
  "#FF0000", // red
  "#00FF00", // lime
  "#0000FF", // blue
]
