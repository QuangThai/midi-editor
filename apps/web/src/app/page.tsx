"use client";

import { ImportExport } from "@/components/import-export";
import { NoteForm } from "@/components/note-form";
import { NoteList } from "@/components/note-list";
import { PianoRoll } from "@/components/piano-roll";
import { SongEditor } from "@/components/song-editor";
import { SongList } from "@/components/song-list";
import { Button } from "@/components/ui/button";
import { Sheet, SheetBody, SheetContent } from "@/components/ui/sheet";
import { MidiProvider, useMidiStore } from "@/hooks/useMidiStore";
import { SAMPLE_SONGS } from "@/lib/sample-data";
import type { MidiNote, Song } from "@/lib/types";
import {
  Edit3,
  Music,
  Piano,
  Plus,
  Sparkles,
  Wand2,
  Waves,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

function MidiEditorContent() {
  const {
    songs,
    currentSongId,
    currentSong,
    createSong,
    updateSong,
    deleteSong,
    setCurrentSong,
    addNote,
    updateNote,
    deleteNote,
    loadFromStorage,
    saveToStorage,
    setSongs,
  } = useMidiStore();

  const [editingNote, setEditingNote] = useState<MidiNote | undefined>(
    undefined
  );
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [editingSong, setEditingSong] = useState<Song | null>(null);
  const [duplicateNoteError, setDuplicateNoteError] = useState(false);
  const [draftTrack, setDraftTrack] = useState<number | undefined>(undefined);
  const [draftTime, setDraftTime] = useState<number | undefined>(undefined);

  // Load from storage on mount
  useEffect(() => {
    loadFromStorage();
  }, []);

  // Auto-save to storage when data changes
  useEffect(() => {
    saveToStorage();
  }, [songs, currentSongId]);

  const handleCreateSong = () => {
    createSong("Untitled Song", "New MIDI sequence");
  };

  const handleLoadSamples = () => {
    SAMPLE_SONGS.forEach((song) => {
      setSongs((prev) => [...prev, song]);
    });
    toast.success("Sample songs loaded! Refresh to see them.");
    // alert("Sample songs loaded! Refresh to see them.");
  };

  const handleSaveSongChanges = (updates: Partial<Song>) => {
    if (currentSongId) {
      updateSong(currentSongId, updates);
      setEditingSong(null);
    }
  };

  const handleAddNote = (noteData: Omit<MidiNote, "id">) => {
    setDuplicateNoteError(false);
    const success = addNote(noteData);
    if (!success) {
      setDuplicateNoteError(true);
    } else {
      setShowNoteForm(false);
      setEditingNote(undefined);
    }
  };

  const handleUpdateNote = (noteData: Omit<MidiNote, "id">) => {
    if (editingNote) {
      setDuplicateNoteError(false);
      const success = updateNote(editingNote.id, noteData);
      if (!success) {
        setDuplicateNoteError(true);
      } else {
        setEditingNote(undefined);
        setShowNoteForm(false);
      }
    }
  };

  const handleNoteFormSubmit = (noteData: Omit<MidiNote, "id">) => {
    if (editingNote) {
      handleUpdateNote(noteData);
    } else {
      handleAddNote(noteData);
    }
  };

  const handlePianoRollNoteClick = (note: MidiNote) => {
    setEditingNote(note);
    setShowNoteForm(true);
  };

  const handlePianoRollTrackClick = (track: number, time: number) => {
    setEditingNote(undefined);
    setShowNoteForm(true);
    setDraftTrack(track);
    setDraftTime(time);
  };

  return (
    <div className="relative min-h-screen bg-linear-to-br from-slate-50 via-white to-emerald-50/20 text-gray-900">
      {/* Beautiful Header */}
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

      <div className="max-w-[1440px] mx-auto p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-4 max-h-screen overflow-y-auto">
          <SongList
            songs={songs}
            currentSongId={currentSongId}
            onSelectSong={setCurrentSong}
            onDeleteSong={deleteSong}
            onEditSong={setEditingSong}
            onNewSong={handleCreateSong}
          />

          <ImportExport
            song={currentSong}
            onImportSong={(song) => {
              setSongs((prev) => [...prev, song]);
              setCurrentSong(song.id);
            }}
          />
        </div>

        <div className="lg:col-span-3 space-y-6">
          {currentSong ? (
            <>
              {/* Song Header Card */}
              <div className="relative overflow-hidden rounded-3xl border border-white/50 bg-linear-to-br from-white via-indigo-50/30 to-purple-50/20 backdrop-blur-xl p-8 shadow-xl hover:shadow-2xl transition-all duration-500">
                <div className="absolute inset-x-0 -top-20 mx-auto h-40 w-[80%] rounded-full bg-linear-to-r from-indigo-500/10 via-purple-500/10 to-emerald-500/10 blur-3xl" />
                <div className="relative">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-purple-500 text-white shadow-lg">
                          <Music className="h-6 w-6" />
                        </div>
                        <div>
                          <h2 className="text-3xl font-bold tracking-tight bg-linear-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                            {currentSong.name}
                          </h2>
                          {currentSong.tags && currentSong.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {currentSong.tags.slice(0, 3).map((tag, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 text-xs font-medium rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      {currentSong.description && (
                        <p className="text-gray-600 mb-4 text-base leading-relaxed">
                          {currentSong.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1.5">
                          <Waves className="h-4 w-4 text-indigo-500" />
                          <span className="font-medium">
                            {currentSong.notes.length} Notes
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium">
                            {currentSong.totalDuration}s Duration
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button
                      onClick={() => setEditingSong(currentSong)}
                      variant="outline"
                      size="sm"
                      className="gap-2 border-gray-300 bg-white/80 hover:bg-white hover:shadow-md transition-all duration-300 hover:scale-105 shrink-0"
                    >
                      <Edit3 className="h-4 w-4" /> Edit Details
                    </Button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Piano Roll Section */}
                <div className="xl:col-span-2">
                  <div className="group relative overflow-hidden rounded-3xl border border-white/50 bg-white/80 backdrop-blur-xl p-6 shadow-xl hover:shadow-2xl transition-all duration-500">
                    <div className="absolute inset-0 bg-linear-to-br from-sky-50/50 via-white to-emerald-50/30 opacity-50" />
                    <div className="relative">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-linear-to-br from-sky-500 to-emerald-500 text-white shadow-lg">
                            <Piano className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-gray-900">
                              Piano Roll
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                              Click on tracks to add notes
                            </p>
                          </div>
                        </div>
                      </div>
                      <div
                        style={{ height: "420px" }}
                        className="rounded-xl border-2 border-gray-200/50 bg-linear-to-br from-gray-50 to-white shadow-inner overflow-hidden ring-1 ring-gray-100"
                      >
                        <PianoRoll
                          song={currentSong}
                          onNoteClick={handlePianoRollNoteClick}
                          onTrackClick={handlePianoRollTrackClick}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sidebar */}
                <aside className="xl:col-span-1">
                  <div className="sticky top-24 space-y-4">
                    {/* Add Note Card */}
                    <div className="relative overflow-hidden rounded-2xl border border-white/50 bg-linear-to-br from-emerald-50/50 via-teal-50/30 to-cyan-50/20 backdrop-blur-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                      <div className="absolute inset-0 bg-linear-to-br from-emerald-500/5 via-teal-500/5 to-transparent" />
                      <div className="relative text-center">
                        <div className="flex items-center justify-center mb-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br from-emerald-500 to-teal-500 text-white shadow-lg">
                            <Plus className="h-6 w-6" />
                          </div>
                        </div>
                        <p className="text-sm mb-4 font-semibold text-gray-700">
                          Add or edit notes quickly
                        </p>
                        <Button
                          onClick={() => setShowNoteForm(true)}
                          variant="default"
                          className="w-full gap-2 bg-linear-to-r from-emerald-600 via-teal-600 to-sky-600 hover:from-emerald-500 hover:via-teal-500 hover:to-sky-500 shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 transition-all duration-300 hover:scale-105"
                        >
                          <Plus className="h-4 w-4" /> Add Note
                        </Button>
                      </div>
                    </div>

                    {/* Notes List Card */}
                    <div className="rounded-2xl border border-white/50 bg-white/80 backdrop-blur-xl p-5 shadow-lg hover:shadow-xl transition-all duration-300">
                      <NoteList
                        notes={currentSong.notes}
                        trackLabels={currentSong.trackLabels}
                        onEditNote={(note) => {
                          setEditingNote(note);
                          setShowNoteForm(true);
                        }}
                        onDeleteNote={deleteNote}
                      />
                    </div>
                  </div>
                </aside>
              </div>

              {showNoteForm && (
                <Sheet
                  open={showNoteForm}
                  onOpenChange={(o) => {
                    setShowNoteForm(o);
                    if (!o) {
                      setEditingNote(undefined);
                      setDuplicateNoteError(false);
                    }
                  }}
                >
                  <SheetContent side="right">
                    <SheetBody>
                      <NoteForm
                        song={currentSong}
                        note={editingNote}
                        defaultTrack={draftTrack}
                        defaultTime={draftTime}
                        onSubmit={(data) => {
                          handleNoteFormSubmit(data);
                        }}
                        onCancel={() => {
                          setShowNoteForm(false);
                          setEditingNote(undefined);
                          setDuplicateNoteError(false);
                          setDraftTrack(undefined);
                          setDraftTime(undefined);
                        }}
                        duplicateError={duplicateNoteError}
                      />
                    </SheetBody>
                  </SheetContent>
                </Sheet>
              )}
            </>
          ) : null}

          {editingSong && (
            <Sheet
              open={!!editingSong}
              onOpenChange={(open) => {
                if (!open) {
                  setEditingSong(null);
                }
              }}
            >
              <SheetContent side="right">
                <SongEditor
                  song={editingSong}
                  onSave={handleSaveSongChanges}
                  onCancel={() => setEditingSong(null)}
                />
              </SheetContent>
            </Sheet>
          )}

          {/* Empty State */}
          {!currentSong && !editingSong && (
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
                  Create a new song or load samples to get started with your
                  MIDI editor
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
          )}
        </div>
      </div>
    </div>
  );
}

export default function MidiEditorPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <MidiProvider>
      <MidiEditorContent />
    </MidiProvider>
  );
}
