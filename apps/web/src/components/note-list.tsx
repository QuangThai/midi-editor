import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { MidiNote } from "@/lib/types";
import { formatTime } from "@/lib/utils";
import { AlertTriangle, Edit2, Music, Trash2 } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { toast } from "sonner";

interface NoteListProps {
  notes: MidiNote[];
  trackLabels: string[];
  onEditNote: (note: MidiNote) => void;
  onDeleteNote: (noteId: string) => void;
}

export const NoteList: React.FC<NoteListProps> = ({
  notes,
  trackLabels,
  onEditNote,
  onDeleteNote,
}) => {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const sortedNotes = [...notes].sort((a, b) => {
    if (a.time !== b.time) return a.time - b.time;
    return a.track - b.track;
  });

  const handleDeleteClick = (e: React.MouseEvent, note: MidiNote) => {
    e.stopPropagation();
    setPendingDeleteId(note.id);
  };

  const confirmDelete = (noteId: string, noteTitle: string) => {
    setDeletingId(noteId);
    setPendingDeleteId(null);

    try {
      onDeleteNote(noteId);
      toast.success(`"${noteTitle}" deleted successfully`, {
        icon: <Trash2 className="w-4 h-4" />,
      });
    } catch (error) {
      toast.error("Failed to delete note. Please try again.", {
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
      <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
        <Music className="w-5 h-5 text-indigo-600" />
        <span className="bg-linear-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
          Notes ({notes.length})
        </span>
      </h3>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {notes.length === 0 ? (
          <div className="text-center py-12 text-gray-500 text-sm bg-linear-to-br from-gray-50 to-white rounded-xl border border-dashed border-gray-200">
            <Music className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            No notes yet. Add one on the piano roll!
          </div>
        ) : (
          sortedNotes.map((note, index) => (
            <div key={note.id}>
              {pendingDeleteId === note.id ? (
                <Card
                  className="p-4 bg-linear-to-br from-red-50 to-orange-50 border-red-200/70 shadow-lg animate-fade-in"
                  style={{
                    animationDelay: `${index * 0.03}s`,
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div className="shrink-0 mt-0.5">
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-red-900 mb-1">
                        Delete "{note.title}"?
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
                          onClick={() => confirmDelete(note.id, note.title)}
                          disabled={deletingId === note.id}
                          className="text-xs h-8 bg-linear-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-md transition-all duration-200"
                        >
                          {deletingId === note.id ? "Deleting..." : "Delete"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ) : (
                <Card
                  className="p-3 gap-0 flex flex-col border-gray-200/70 hover:border-indigo-300 transition-all duration-300 rounded-xl hover:shadow-md bg-white/90 hover-lift animate-fade-in"
                  style={{
                    animationDelay: `${index * 0.03}s`,
                    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div
                        className="w-6 h-6 rounded-full border-2 border-white/90 shadow-md ring-2 ring-black/5 hover:ring-indigo-300/50 transition-all duration-300"
                        style={{
                          backgroundColor: note.color,
                          boxShadow:
                            "0 4px 12px rgba(0,0,0,0.15), 0 0 0 2px rgba(255,255,255,0.9) inset",
                          backgroundImage:
                            "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(255,255,255,0) 60%)",
                        }}
                        aria-hidden
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-gray-900 truncate">
                            {note.title}{" "}
                            {note.icon && (
                              <span className="ml-1">{note.icon}</span>
                            )}
                          </span>
                          <span className="text-xs leading-4 px-2 py-1 rounded-lg bg-linear-to-r from-gray-100 to-gray-50 text-gray-700 font-mono shrink-0 border border-gray-200/50">
                            T{note.track} · {formatTime(note.time)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-1 ml-2 shrink-0 whitespace-nowrap">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="hover:bg-indigo-50 hover:text-indigo-600 hover:scale-110 transition-all duration-200"
                        aria-label="Edit note"
                        onClick={() => onEditNote(note)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 hover:scale-110 transition-all duration-200"
                        aria-label="Delete note"
                        onClick={(e) => handleDeleteClick(e, note)}
                        disabled={deletingId === note.id}
                      >
                        {deletingId === note.id ? (
                          <span className="animate-spin">⏳</span>
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  {note.description && (
                    <p className="text-xs text-gray-600 line-clamp-1 mt-1 ml-8">
                      {note.description}
                    </p>
                  )}
                </Card>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
