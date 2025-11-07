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
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Music className="w-4 h-4" />
          Songs
        </h3>
        <Button
          onClick={onNewSong}
          size="sm"
          variant="default"
          className="bg-linear-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500"
        >
          New Song
        </Button>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {songs.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            No songs yet. Create one to get started!
          </div>
        ) : (
          songs.map((song) => (
            <div key={song.id}>
              {pendingDeleteId === song.id ? (
                <Card className="p-3 bg-red-50 border-red-200">
                  <div className="flex items-start gap-3">
                    <div className="shrink-0 mt-0.5">
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-red-900 mb-1">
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
                          className="text-xs h-7 border-red-300 text-red-700 hover:bg-red-100"
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => confirmDelete(song.id, song.name)}
                          disabled={deletingId === song.id}
                          className="text-xs h-7 bg-red-600 hover:bg-red-700 text-white"
                        >
                          {deletingId === song.id ? "Deleting..." : "Delete"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ) : (
                <Card
                  className={`p-3 cursor-pointer transition-all hover:shadow-md group ${
                    currentSongId === song.id
                      ? "bg-black text-white border-black shadow-md"
                      : "bg-white border-gray-200"
                  }`}
                  onClick={() => onSelectSong(song.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate mb-1">
                        {song.name}
                      </h4>
                      <p
                        className={`text-xs line-clamp-2 mb-2 ${
                          currentSongId === song.id
                            ? "text-gray-300"
                            : "text-gray-600"
                        }`}
                      >
                        {song.description || "No description"}
                      </p>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span
                          className={`text-xs ${
                            currentSongId === song.id
                              ? "text-gray-400"
                              : "text-gray-500"
                          }`}
                        >
                          ⏱ {formatTime(song.totalDuration)}
                        </span>
                        <span
                          className={`text-xs ${
                            currentSongId === song.id
                              ? "text-gray-400"
                              : "text-gray-500"
                          }`}
                        >
                          🎵 {song.notes.length}{" "}
                          {song.notes.length === 1 ? "note" : "notes"}
                        </span>
                        {song.tags && song.tags.length > 0 && (
                          <span
                            className={`text-xs ${
                              currentSongId === song.id
                                ? "text-gray-400"
                                : "text-gray-500"
                            }`}
                          >
                            🏷 {song.tags.length}{" "}
                            {song.tags.length === 1 ? "tag" : "tags"}
                          </span>
                        )}
                      </div>
                    </div>
                    <div
                      className={`flex gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity ${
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
                            ? "text-white hover:bg-white/20"
                            : "hover:bg-gray-100"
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
                            ? "text-red-300 hover:text-red-200 hover:bg-red-500/20"
                            : "text-red-600 hover:text-red-700 hover:bg-red-50"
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
