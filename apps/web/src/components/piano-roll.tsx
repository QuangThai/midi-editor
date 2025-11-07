import { TooltipProvider } from "@/components/ui/tooltip";
import type { MidiNote, Song } from "@/lib/types";
import { calculateNotePosition, formatTime } from "@/lib/utils";
import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface PianoRollProps {
  song: Song;
  onNoteClick?: (note: MidiNote) => void;
  onTrackClick?: (track: number, time: number) => void;
}

export const PianoRoll: React.FC<PianoRollProps> = ({
  song,
  onNoteClick,
  onTrackClick,
}) => {
  const DEFAULT_TRACK_WIDTH = 100;
  const MIN_TRACK_WIDTH = 60;
  const TIME_COL_WIDTH = 80;
  const TIME_INTERVAL = 5; // 5 seconds per cell
  const CELL_HEIGHT = 50; // 50px per time interval
  const NOTE_RADIUS = 10;
  const NOTE_DIAMETER = NOTE_RADIUS * 2;
  const NOTE_GAP = 6;
  const NUM_TRACKS = 8;

  const containerRef = useRef<HTMLDivElement>(null);
  const [trackWidth, setTrackWidth] = useState<number>(DEFAULT_TRACK_WIDTH);

  // Resize-aware width calculation to avoid overflow
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const compute = () => {
      const available = element.clientWidth - TIME_COL_WIDTH - 2; // minus time column and small safety for borders
      if (available > 0) {
        const ideal = Math.floor(available / NUM_TRACKS);
        const clamped = Math.max(
          MIN_TRACK_WIDTH,
          Math.min(DEFAULT_TRACK_WIDTH, ideal)
        );
        setTrackWidth(clamped);
      } else {
        setTrackWidth(MIN_TRACK_WIDTH);
      }
    };

    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(element);
    return () => ro.disconnect();
  }, []);

  const numRows = Math.ceil(song.totalDuration / TIME_INTERVAL);

  // Helper function to calculate Y position for a note
  const calculateNoteY = useCallback(
    (noteTime: number, rowTops: number[], rowHeights: number[]) => {
      const rowIndex = Math.max(
        0,
        Math.min(numRows - 1, Math.floor(noteTime / TIME_INTERVAL))
      );
      const rowStart = rowTops[rowIndex];
      const rowHeight = rowHeights[rowIndex];
      const withinRowTime = noteTime - rowIndex * TIME_INTERVAL; // 0 to TIME_INTERVAL (e.g., 0 to 5)

      const padding = NOTE_RADIUS; // padding from top and bottom edges
      const usableHeight = Math.max(NOTE_DIAMETER, rowHeight - 2 * padding);

      // Map withinRowTime (0-5s) to position within usableHeight
      // time=0 should be at top (rowStart + padding)
      // time=5 should be at bottom (rowStart + rowHeight - padding)
      return (
        rowStart + padding + (withinRowTime / TIME_INTERVAL) * usableHeight
      );
    },
    [numRows, TIME_INTERVAL, NOTE_RADIUS, NOTE_DIAMETER]
  );

  const { rowHeights, rowTops, totalPixelHeight } = useMemo(() => {
    // Dynamic row heights: grow slightly with number of notes in the row
    const perRowPerTrackCounts: number[][] = Array.from(
      { length: numRows },
      () => Array(NUM_TRACKS).fill(0)
    );
    for (const n of song.notes) {
      const row = Math.max(
        0,
        Math.min(numRows - 1, Math.floor(n.time / TIME_INTERVAL))
      );
      const trackIdx = Math.min(NUM_TRACKS, Math.max(1, n.track)) - 1;
      perRowPerTrackCounts[row][trackIdx] += 1;
    }
    const heights: number[] = perRowPerTrackCounts.map((counts) => {
      const maxNotesInRow = Math.max(0, ...counts);
      const extra = Math.max(0, maxNotesInRow - 1) * 4; // grow 4px per extra note
      const minNeeded = NOTE_DIAMETER + 16; // dot + padding top/bottom
      return Math.max(CELL_HEIGHT, minNeeded + extra);
    });
    const tops: number[] = new Array(heights.length + 1).fill(0);
    for (let i = 1; i < tops.length; i++)
      tops[i] = tops[i - 1] + heights[i - 1];
    return {
      rowHeights: heights,
      rowTops: tops,
      totalPixelHeight: tops[tops.length - 1],
    };
  }, [
    song.notes,
    numRows,
    TIME_INTERVAL,
    NUM_TRACKS,
    CELL_HEIGHT,
    NOTE_DIAMETER,
  ]);
  const totalPixelWidth = NUM_TRACKS * trackWidth;

  // Generate grid lines
  const timeMarkers = useMemo(() => {
    return Array.from({ length: numRows + 1 }, (_, i) => i * TIME_INTERVAL);
  }, [numRows, TIME_INTERVAL]);

  // Group notes by track for efficient rendering
  const notesByTrack = useMemo(() => {
    const grouped: { [key: number]: MidiNote[] } = {};
    for (let i = 1; i <= NUM_TRACKS; i++) {
      grouped[i] = song.notes.filter((note) => note.track === i);
    }
    return grouped;
  }, [song.notes]);

  return (
    <div className="w-full h-full overflow-y-auto overflow-x-hidden bg-linear-to-br from-gray-50 via-white to-gray-50 border border-gray-200/50 rounded-lg shadow-inner">
      <div ref={containerRef} className="relative w-full">
        <div className="sticky top-0 z-40 bg-linear-to-r from-white via-gray-50 to-white border-b border-gray-200/70 shadow-sm flex overflow-visible backdrop-blur-sm">
          <div
            className="flex items-center justify-center border-r border-gray-200/70 bg-linear-to-b from-gray-100 to-gray-50 font-bold text-xs text-gray-700 uppercase tracking-wider"
            style={{ width: `${TIME_COL_WIDTH}px` }}
          >
            Time
          </div>
          {Array.from({ length: NUM_TRACKS }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-center border-r border-gray-200/70 bg-linear-to-b from-white to-gray-50/50 font-semibold text-xs text-gray-700 hover:bg-linear-to-b hover:from-indigo-50 hover:to-purple-50/30 transition-all duration-300 overflow-hidden px-2 group"
              style={{ width: `${trackWidth}px`, height: "44px" }}
              title={song.trackLabels[i]}
            >
              <span className="truncate w-full text-center group-hover:text-indigo-700 transition-colors">
                {song.trackLabels[i]}
              </span>
            </div>
          ))}
        </div>

        <div className="flex">
          <div
            className="bg-linear-to-b from-gray-100/80 to-gray-50/50 border-r border-gray-200/70 backdrop-blur-sm"
            style={{ width: `${TIME_COL_WIDTH}px` }}
          >
            {timeMarkers.slice(0, -1).map((time, idx) => (
              <div
                key={time}
                className="border-b flex items-center justify-center border-gray-200/50 text-xs text-gray-600 font-mono pl-2 font-semibold"
                style={{ height: `${rowHeights[idx]}px`, paddingTop: "2px" }}
              >
                {formatTime(time)}
              </div>
            ))}
          </div>

          <div
            className="relative overflow-visible flex-1"
            style={{ width: `${totalPixelWidth}px` }}
          >
            <svg
              className="absolute inset-0"
              width={totalPixelWidth}
              height={totalPixelHeight}
              style={{ pointerEvents: "none" }}
            >
              {Array.from({ length: NUM_TRACKS + 1 }).map((_, i) => (
                <line
                  key={`v-${i}`}
                  x1={i * trackWidth}
                  y1={0}
                  x2={i * trackWidth}
                  y2={totalPixelHeight}
                  stroke={i === 0 || i === NUM_TRACKS ? "#cbd5e1" : "#e2e8f0"}
                  strokeWidth={i === 0 || i === NUM_TRACKS ? "1.5" : "1"}
                  opacity={i === 0 || i === NUM_TRACKS ? "0.8" : "0.5"}
                />
              ))}

              {rowTops.map((y, i) => {
                // Major markers every 10 seconds (every 2 rows), minor markers every 5 seconds
                const isMajorMarker = i % 2 === 0; // 0s, 10s, 20s, 30s...
                return (
                  <line
                    key={`h-${i}`}
                    x1={0}
                    y1={y}
                    x2={totalPixelWidth}
                    y2={y}
                    stroke={isMajorMarker ? "#cbd5e1" : "#e2e8f0"}
                    strokeWidth={isMajorMarker ? "2" : "1"}
                    opacity={isMajorMarker ? "0.6" : "0.3"}
                  />
                );
              })}
            </svg>

            <div
              className="relative overflow-visible"
              style={{ width: totalPixelWidth, height: totalPixelHeight }}
            >
              {Array.from({ length: NUM_TRACKS }).map((_, trackIdx) => (
                <div
                  key={`track-${trackIdx + 1}`}
                  className="absolute hover:bg-linear-to-b hover:from-indigo-50/40 hover:to-purple-50/20 transition-all duration-300 cursor-pointer group"
                  style={{
                    left: `${trackIdx * trackWidth}px`,
                    top: 0,
                    width: `${trackWidth}px`,
                    height: `${totalPixelHeight}px`,
                  }}
                  onClick={(e) => {
                    if (e.target === e.currentTarget && onTrackClick) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const relativeY =
                        e.clientY -
                        rect.top +
                        e.currentTarget.parentElement!.parentElement!.scrollTop;

                      // Find row by rowTops
                      let rowIndex = 0;
                      for (let i = 0; i < rowHeights.length; i++) {
                        if (relativeY < rowTops[i + 1]) {
                          rowIndex = i;
                          break;
                        }
                        if (i === rowHeights.length - 1) rowIndex = i;
                      }
                      const rowStart = rowTops[rowIndex];
                      const usable = Math.max(
                        1,
                        rowHeights[rowIndex] - 2 * NOTE_RADIUS
                      );
                      const within = Math.max(
                        0,
                        Math.min(relativeY - rowStart - NOTE_RADIUS, usable)
                      );
                      const frac = within / usable;
                      const timeFloat =
                        rowIndex * TIME_INTERVAL + frac * TIME_INTERVAL;
                      const time = Math.max(
                        0,
                        Math.min(timeFloat, song.totalDuration)
                      );
                      onTrackClick(trackIdx + 1, time);
                    }
                  }}
                />
              ))}

              {Array.from({ length: NUM_TRACKS }).map((_, trackIdx) => {
                const notes = (notesByTrack[trackIdx + 1] || [])
                  .slice()
                  .sort((a, b) => a.time - b.time);

                // Group notes into clusters based on vertical proximity
                // Calculate actual Y positions for clustering
                const clusters: MidiNote[][] = [];
                let currentCluster: MidiNote[] = [];
                let lastY = -Infinity;
                const threshold = NOTE_DIAMETER + 4; // pixels

                notes.forEach((note) => {
                  const y = calculateNoteY(note.time, rowTops, rowHeights);

                  if (y - lastY <= threshold && currentCluster.length > 0) {
                    currentCluster.push(note);
                  } else {
                    if (currentCluster.length > 0) {
                      clusters.push(currentCluster);
                    }
                    currentCluster = [note];
                  }
                  lastY = y;
                });
                if (currentCluster.length > 0) {
                  clusters.push(currentCluster);
                }

                return (
                  <div
                    key={`notes-${trackIdx + 1}`}
                    className="absolute overflow-visible"
                    style={{
                      left: `${trackIdx * trackWidth}px`,
                      top: 0,
                      width: `${trackWidth}px`,
                      height: `${totalPixelHeight}px`,
                    }}
                  >
                    {clusters.map((cluster, clusterIdx) =>
                      cluster.map((note, noteIdxInCluster) => {
                        const y = calculateNoteY(
                          note.time,
                          rowTops,
                          rowHeights
                        );

                        const centerX = trackWidth / 2;
                        const offsetStep = Math.min(
                          14,
                          Math.max(10, Math.floor(trackWidth / 8))
                        );
                        const offsetPattern =
                          cluster.length === 1
                            ? [0]
                            : cluster.length === 2
                            ? [-0.5, 0.5]
                            : cluster.length === 3
                            ? [-1, 0, 1]
                            : [-1.5, -0.5, 0.5, 1.5, -2, 2, -2.5];
                        const offset = offsetPattern[noteIdxInCluster] || 0;
                        const x = centerX + offset * offsetStep;

                        return (
                          <div key={note.id}>
                            <div
                              className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group transition-all duration-300 hover:scale-125 hover:z-50 overflow-visible"
                              style={{
                                left: `${x}px`,
                                top: `${y}px`,
                                zIndex: 50,
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                onNoteClick?.(note);
                              }}
                            >
                              <div
                                className="w-5 h-5 rounded-full border-2 border-white/90 shadow-lg ring-2 ring-black/5 group-hover:ring-indigo-300/50 group-hover:shadow-xl group-hover:shadow-indigo-500/30 transition-all duration-300"
                                style={{
                                  backgroundColor: note.color,
                                  boxShadow:
                                    "0 4px 12px rgba(0,0,0,0.2), 0 0 0 2px rgba(255,255,255,0.9) inset, 0 2px 4px rgba(0,0,0,0.1)",
                                  backgroundImage:
                                    "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(255,255,255,0.0) 60%)",
                                }}
                              />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
