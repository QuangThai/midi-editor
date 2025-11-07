"use client";

import { ImportExport } from "@/components/import-export";
import { NoteForm } from "@/components/note-form";
import { NoteList } from "@/components/note-list";
import { PianoRoll } from "@/components/piano-roll";
import { SongEditor } from "@/components/song-editor";
import { SongList } from "@/components/song-list";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { MidiProvider, useMidiStore } from "@/hooks/useMidiStore";
import { SAMPLE_SONGS } from "@/lib/sample-data";
import type { MidiNote, Song } from "@/lib/types";
import { Edit3, Music, Plus, Wand2 } from "lucide-react";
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
    <div className="relative min-h-screen bg-linear-to-b from-slate-50 via-white to-white text-gray-900 p-6">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      <header className="mb-8">
        <div className="max-w-[1440px] mx-auto">
          <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white backdrop-blur shadow-sm">
            <div className="absolute inset-0 bg-linear-to-r from-indigo-400/5 via-sky-400/5 to-emerald-400/5" />
            <div className="relative p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="grid place-items-center h-10 w-10 rounded-lg bg-linear-to-br from-indigo-600 to-sky-600 text-white shadow-md shadow-indigo-500/20">
                    <Music className="w-5 h-5" />
                  </div>
                  <div>
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                      MIDI Editor
                    </h1>
                    <p className="text-sm text-gray-600">
                      Create and visualize MIDI sequences with a modern piano
                      roll
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-4 max-h-screen overflow-y-auto">
          <div className="rounded-xl border border-gray-200 bg-white p-4 backdrop-blur shadow-sm space-y-4">
            <SongList
              songs={songs}
              currentSongId={currentSongId}
              onSelectSong={setCurrentSong}
              onDeleteSong={deleteSong}
              onEditSong={setEditingSong}
              onNewSong={handleCreateSong}
            />
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4 backdrop-blur shadow-sm">
            <ImportExport
              song={currentSong}
              onImportSong={(song) => {
                setSongs((prev) => [...prev, song]);
                setCurrentSong(song.id);
              }}
            />
          </div>
        </div>

        <div className="lg:col-span-3 space-y-6">
          {currentSong ? (
            <>
              <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 backdrop-blur shadow-sm">
                <div className="absolute inset-x-0 -top-20 mx-auto h-40 w-[80%] rounded-full bg-linear-to-r from-indigo-500/5 via-sky-500/5 to-emerald-500/5 blur-3xl" />
                <div className="relative">
                  <h2 className="text-2xl font-bold tracking-tight mb-1">
                    {currentSong.name}
                  </h2>
                  {currentSong.description && (
                    <p className="text-gray-600 mb-3">
                      {currentSong.description}
                    </p>
                  )}
                  <Button
                    onClick={() => setEditingSong(currentSong)}
                    variant="outline"
                    size="sm"
                    className="gap-2 border-gray-300 bg-white hover:bg-gray-50"
                  >
                    <Edit3 className="h-4 w-4" /> Edit Song Details
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2">
                  <div className="group rounded-2xl border border-gray-200 bg-white p-4 backdrop-blur overflow-visible transition-all duration-300 hover:shadow-md">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <span className="inline-block h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
                      Piano Roll
                    </h3>
                    <div
                      style={{ height: "420px" }}
                      className="rounded-lg border border-gray-200 bg-gray-50"
                    >
                      <PianoRoll
                        song={currentSong}
                        onNoteClick={handlePianoRollNoteClick}
                        onTrackClick={handlePianoRollTrackClick}
                      />
                    </div>
                  </div>
                </div>

                <aside className="xl:col-span-1">
                  <div className="sticky top-20 space-y-4">
                    <div className="rounded-xl border border-gray-200 bg-white p-4 backdrop-blur shadow-sm">
                      <div className="text-center py-2 text-gray-600">
                        <p className="text-sm mb-2">
                          Add or edit notes quickly
                        </p>
                        <Button
                          onClick={() => setShowNoteForm(true)}
                          variant="default"
                          className="w-full gap-2 bg-linear-to-r from-emerald-600 to-sky-600 hover:from-emerald-500 hover:to-sky-500 shadow-md shadow-emerald-700/20"
                        >
                          <Plus className="h-4 w-4" /> Add Note
                        </Button>
                      </div>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-white p-4 backdrop-blur shadow-sm">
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
                  <SheetContent side="right" className="md:rounded-l-2xl">
                    <SheetHeader>
                      <SheetTitle>
                        {editingNote ? "Edit Note" : "Add New Note"}
                      </SheetTitle>
                    </SheetHeader>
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
              <SheetContent side="right" className="md:rounded-l-2xl">
                <SongEditor
                  song={editingSong}
                  onSave={handleSaveSongChanges}
                  onCancel={() => setEditingSong(null)}
                />
              </SheetContent>
            </Sheet>
          )}

          {!currentSong && !editingSong && (
            <div className="relative overflow-hidden rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center backdrop-blur">
              <div className="absolute inset-0 bg-linear-to-br from-indigo-500/5 via-transparent to-emerald-500/5" />
              <div className="relative">
                <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-2xl bg-linear-to-br from-indigo-600 to-sky-600 text-white shadow-md shadow-indigo-700/20">
                  <Music className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No song selected
                </h3>
                <p className="text-gray-600 mb-6">
                  Create a new song or load samples to get started
                </p>
                <div className="flex flex-wrap gap-3 justify-center">
                  <Button
                    onClick={handleCreateSong}
                    variant="default"
                    className="gap-2 bg-linear-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 shadow-md shadow-indigo-700/20"
                  >
                    <Plus className="h-4 w-4" /> Create Song
                  </Button>
                  {songs.length === 0 && (
                    <Button
                      onClick={handleLoadSamples}
                      variant="outline"
                      className="gap-2 border-gray-300 bg-white hover:bg-gray-50"
                    >
                      <Wand2 className="h-4 w-4" /> Load Samples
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
