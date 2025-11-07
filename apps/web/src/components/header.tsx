import type { Song } from "@/lib/types";
import { Piano, Sparkles } from "lucide-react";

export default function Header({ songs }: { songs: Song[] }) {
  return (
    <div className="relative overflow-hidden border-b border-white/20 bg-linear-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-xl">
      <div className="absolute inset-0 bg-linear-to-br from-white/10 to-transparent" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0YzAtMS4xLS45LTItMi0ycy0yIC45LTIgMiAuOSAyIDIgMiAyLS45IDItMnptMjQtMjRjMC0xLjEtLjktMi0yLTJzLTIgLjktMiAyIC45IDIgMiAyIDItLjkgMi0yek0xOCA4YzAtMS4xLS45LTItMi0ycy0yIC45LTIgMiAuOSAyIDIgMiAyLS45IDItMnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-20" />
      <div className="relative max-w-[1440px] mx-auto px-6 py-8">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm shadow-lg ring-2 ring-white/30">
            <Piano className="h-8 w-8 text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight text-white">
              MIDI Editor
            </h1>
            <p className="mt-1.5 text-sm text-white/90">
              Create and edit your MIDI sequences with ease
            </p>
          </div>
          <div className="hidden md:flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-sm px-4 py-2 border border-white/20">
            <Sparkles className="h-4 w-4 text-white" />
            <span className="text-sm font-medium text-white">
              {songs.length} {songs.length === 1 ? "Song" : "Songs"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
