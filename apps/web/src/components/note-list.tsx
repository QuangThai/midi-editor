import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { MidiNote } from "@/lib/types";
import { formatTime } from "@/lib/utils";
import { Edit2, Music, Trash2 } from "lucide-react";
import type React from "react";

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
  const sortedNotes = [...notes].sort((a, b) => {
    if (a.time !== b.time) return a.time - b.time;
    return a.track - b.track;
  });

  return (
    <div className="space-y-4">
      <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
        <Music className="w-5 h-5 text-indigo-600" />
        <span className="bg-linear-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">Notes ({notes.length})</span>
      </h3>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {notes.length === 0 ? (
          <div className="text-center py-12 text-gray-500 text-sm bg-linear-to-br from-gray-50 to-white rounded-xl border border-dashed border-gray-200">
            <Music className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            No notes yet. Add one on the piano roll!
          </div>
        ) : (
          sortedNotes.map((note, index) => (
            <Card
              key={note.id}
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
                        {note.icon && <span className="ml-1">{note.icon}</span>}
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
                    onClick={() => {
                      if (window.confirm(`Delete note \"${note.title}\"?`)) {
                        onDeleteNote(note.id);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {note.description && (
                <p className="text-xs text-gray-600 line-clamp-1 mt-1 ml-8">
                  {note.description}
                </p>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
