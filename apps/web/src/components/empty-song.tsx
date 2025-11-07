import { Music, Plus, Wand2 } from "lucide-react";
import React from "react";
import { Button } from "./ui/button";
import type { Song } from "@/lib/types";


export interface EmptySongProps {
  handleCreateSong: () => void;
  handleLoadSamples: () => void;
  songs: Song[];
}

function EmptySong({ handleCreateSong, handleLoadSamples, songs }: EmptySongProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl border-2 border-dashed border-indigo-200/50 bg-linear-to-br from-indigo-50/30 via-purple-50/20 to-emerald-50/30 backdrop-blur-xl p-16 text-center shadow-xl">
      <div className="absolute inset-0 bg-linear-to-br from-indigo-500/5 via-purple-500/5 to-emerald-500/5" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiM4NzY2ZWUiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-40" />
      <div className="relative">
        <div className="mx-auto mb-8 grid h-28 w-28 place-items-center rounded-3xl bg-linear-to-br from-indigo-600 via-purple-600 to-sky-600 text-white shadow-2xl shadow-indigo-500/40 hover:scale-110 transition-transform duration-300 ring-4 ring-indigo-200/50">
          <Music className="w-14 h-14" />
        </div>
        <h3 className="text-3xl font-bold mb-3 bg-linear-to-r from-indigo-600 via-purple-600 to-sky-600 bg-clip-text text-transparent">
          No song selected
        </h3>
        <p className="text-gray-600 mb-10 text-lg max-w-md mx-auto leading-relaxed">
          Create a new song or load samples to get started with your MIDI editor
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Button 
            onClick={handleCreateSong}
            variant="default"
            size="lg"
            className="gap-2 bg-linear-to-r from-indigo-600 via-purple-600 to-sky-600 hover:from-indigo-500 hover:via-purple-500 hover:to-sky-500 shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 transition-all duration-300 hover:scale-105"
          >
            <Plus className="h-5 w-5" /> Create New Song
          </Button>
          {songs.length === 0 && (
            <Button
              onClick={handleLoadSamples}
              variant="outline"
              size="lg"
              className="gap-2 border-2 border-gray-300 bg-white/90 hover:bg-white hover:shadow-lg transition-all duration-300 hover:scale-105"
            >
              <Wand2 className="h-5 w-5" /> Load Sample Songs
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default EmptySong;
