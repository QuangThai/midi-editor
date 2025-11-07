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
    <div className="space-y-3">
      <h3 className="font-semibold text-gray-900 flex items-center gap-2">
        <Music className="w-4 h-4" />
        Notes ({notes.length})
      </h3>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {notes.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            No notes yet. Add one on the piano roll!
          </div>
        ) : (
          sortedNotes.map((note) => (
            <Card
              key={note.id}
              className="p-2.5 gap-0 flex flex-col border-gray-200/70 hover:border-gray-300 transition-colors rounded-lg hover:shadow-sm bg-white/80"
              style={{
                boxShadow: "inset 0 -1px 0 0 rgba(0,0,0,0.02)",
              }}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className="w-5 h-5 rounded-full border border-white/70 shadow-sm ring-1 ring-black/5"
                    style={{
                      backgroundColor: note.color,
                      boxShadow:
                        "0 6px 14px rgba(0,0,0,0.12), 0 0 0 2px rgba(255,255,255,0.85) inset",
                      backgroundImage:
                        "radial-gradient(circle at 28% 28%, rgba(255,255,255,0.9), rgba(255,255,255,0) 58%)",
                    }}
                    aria-hidden
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-gray-900 truncate">
                        {note.title}{" "}
                        {note.icon && <span className="ml-1">{note.icon}</span>}
                      </span>
                      <span className="text-[11px] leading-4 px-1.5 py-0.5 rounded-md bg-gray-100 text-gray-700 font-mono shrink-0">
                        T{note.track} · {formatTime(note.time)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-1 ml-2 shrink-0 whitespace-nowrap">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="hover:bg-gray-100"
                    aria-label="Edit note"
                    onClick={() => onEditNote(note)}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    aria-label="Delete note"
                    onClick={() => {
                      if (window.confirm(`Delete note \"${note.title}\"?`)) {
                        onDeleteNote(note.id);
                      }
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
