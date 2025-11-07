"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Song } from "@/lib/types";
import { formatTime } from "@/lib/utils-extra";
import { AlertTriangle, Edit2, Music, Trash2 } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { toast } from "sonner";

interface SongListProps {
  songs: Song[];
  currentSongId: string | null;
  onSelectSong: (id: string) => void;
  onDeleteSong: (id: string) => void;
  onEditSong: (song: Song) => void;
  onNewSong: () => void;
}

export const SongList: React.FC<SongListProps> = ({
  songs,
  currentSongId,
  onSelectSong,
  onDeleteSong,
  onEditSong,
  onNewSong,
}) => {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const handleDeleteClick = (e: React.MouseEvent, song: Song) => {
    e.stopPropagation();
    setPendingDeleteId(song.id);
  };

  const confirmDelete = (songId: string, songName: string) => {
    setDeletingId(songId);
    setPendingDeleteId(null);

    try {
      onDeleteSong(songId);
      toast.success(`"${songName}" deleted successfully`, {
        icon: <Trash2 className="w-4 h-4" />,
      });
    } catch (error) {
      toast.error("Failed to delete song. Please try again.", {
        icon: <AlertTriangle className="w-4 h-4" />,
      });
    } finally {
      setDeletingId(null);
    }
  };

  const cancelDelete = () => {
    setPendingDeleteId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
          <Music className="w-5 h-5 text-indigo-600" />
          <span className="bg-linear-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">Songs</span>
        </h3>
        <Button
          onClick={onNewSong}
          size="sm"
          variant="default"
          className="bg-linear-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 shadow-md shadow-indigo-500/30 hover:shadow-lg transition-all duration-300 hover:scale-105"
        >
          New Song
        </Button>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {songs.length === 0 ? (
          <div className="text-center py-12 text-gray-500 text-sm bg-linear-to-br from-gray-50 to-white rounded-xl border border-dashed border-gray-200">
            <Music className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            No songs yet. Create one to get started!
          </div>
        ) : (
          songs.map((song, index) => (
            <div key={song.id}>
              {pendingDeleteId === song.id ? (
                <Card className="p-4 bg-linear-to-br from-red-50 to-orange-50 border-red-200/70 shadow-lg">
                  <div className="flex items-start gap-3">
                    <div className="shrink-0 mt-0.5">
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-red-900 mb-1">
                        Delete "{song.name}"?
                      </p>
                      <p className="text-xs text-red-700 mb-3">
                        This action cannot be undone.
                      </p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={cancelDelete}
                          className="text-xs h-8 border-red-300 text-red-700 hover:bg-red-100 transition-all duration-200"
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => confirmDelete(song.id, song.name)}
                          disabled={deletingId === song.id}
                          className="text-xs h-8 bg-linear-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-md transition-all duration-200"
                        >
                          {deletingId === song.id ? "Deleting..." : "Delete"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ) : (
                <Card
                  className={`p-4 cursor-pointer transition-all duration-300 hover:shadow-lg group hover-lift ${
                    currentSongId === song.id
                      ? "bg-linear-to-br from-indigo-600 via-purple-600 to-sky-600 text-white border-indigo-500 shadow-xl shadow-indigo-500/30"
                      : "bg-white border-gray-200/70 hover:border-indigo-200"
                  }`}
                  onClick={() => onSelectSong(song.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className={`font-bold text-base truncate mb-1.5 ${
                        currentSongId === song.id ? "text-white" : "text-gray-900"
                      }`}>
                        {song.name}
                      </h4>
                      <p
                        className={`text-sm line-clamp-2 mb-3 ${
                          currentSongId === song.id
                            ? "text-white/80"
                            : "text-gray-600"
                        }`}
                      >
                        {song.description || "No description"}
                      </p>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span
                          className={`text-xs font-medium px-2 py-1 rounded-md ${
                            currentSongId === song.id
                              ? "text-white/90 bg-white/20"
                              : "text-gray-600 bg-gray-100"
                          }`}
                        >
                          ⏱ {formatTime(song.totalDuration)}
                        </span>
                        <span
                          className={`text-xs font-medium px-2 py-1 rounded-md ${
                            currentSongId === song.id
                              ? "text-white/90 bg-white/20"
                              : "text-gray-600 bg-gray-100"
                          }`}
                        >
                          🎵 {song.notes.length}{" "}
                          {song.notes.length === 1 ? "note" : "notes"}
                        </span>
                        {song.tags && song.tags.length > 0 && (
                          <span
                            className={`text-xs font-medium px-2 py-1 rounded-md ${
                              currentSongId === song.id
                                ? "text-white/90 bg-white/20"
                                : "text-gray-600 bg-gray-100"
                            }`}
                          >
                            🏷 {song.tags.length}{" "}
                            {song.tags.length === 1 ? "tag" : "tags"}
                          </span>
                        )}
                      </div>
                    </div>
                    <div
                      className={`flex gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-all duration-300 ${
                        currentSongId === song.id ? "opacity-100" : ""
                      }`}
                    >
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditSong(song);
                        }}
                        className={
                          currentSongId === song.id
                            ? "text-white hover:bg-white/20 hover:scale-110 transition-all duration-200"
                            : "hover:bg-gray-100 hover:scale-110 transition-all duration-200"
                        }
                        title="Edit song"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => handleDeleteClick(e, song)}
                        disabled={deletingId === song.id}
                        className={
                          currentSongId === song.id
                            ? "text-red-200 hover:text-white hover:bg-red-500/30 hover:scale-110 transition-all duration-200"
                            : "text-red-600 hover:text-red-700 hover:bg-red-50 hover:scale-110 transition-all duration-200"
                        }
                        title="Delete song"
                      >
                        {deletingId === song.id ? (
                          <span className="animate-spin">⏳</span>
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </Card>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
