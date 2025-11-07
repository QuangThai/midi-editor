# Senior Fullstack Developer Technical AssessmentSenior Fullstack Developer Technical Assessment

## Position: Senior Fullstack Developer (ReactJS, NodeJS)Position: Senior Fullstack Developer (ReactJS, NodeJS)

Time allocation:Time allocation: 5 days Evaluation focus:Evaluation focus: Code quality, architecture, best practices, problem-solving approach

## Project OverviewProject Overview

Build a MIDI EditorMIDI Editor - a web application similar to a piano roll MIDI editor where users can create, visualize, and manage musical notes placed at specific time points
across multiple tracks (similar to FL Studio, Ableton Live, or GarageBand's piano roll view).

## Application ConceptApplication Concept

## MIDI Editor StructureMIDI Editor Structure

Similar to a piano roll MIDI editorpiano roll MIDI editor - time flows vertically from top (0s) to bottom (max duration, up to 300 seconds).

```
X-axis (Tracks):X-axis (Tracks): 8 horizontal tracks (columns) numbered 1-8. Each track represents a separate instrument/channel (e.g., "Drums", "Bass", "Guitar", "Piano").
Y-axis (Time):Y-axis (Time): Vertical timeline showing duration in seconds (0s at top, increasing downward).
```
Visual Example (Piano Roll Style):Visual Example (Piano Roll Style):

```
Tracks: 1 2 3 4 5 6 7 8
│ │ │ │ │ │ │ │
0s ────────────────────────────────────────────────────────
│ │ │ │ │ │ │ │
5s │ ● │ │ │ │ │ │ ← Note on Track 2, Time 5s
│ │ │ │ │ │ │ │
10s ● │ │ │ │ │ │ │ ← Note on Track 1, Time 10s
│ │ │ │ │ │ │ │
15s │ │ │ ● │ │ │ │ ← Note on Track 4, Time 15s
│ │ │ │ │ │ │ │
```
Key Points:Key Points:

```
 Tracks are COLUMNS (horizontal, X-axis) - like MIDI tracks
 Time is ROWS (vertical downward, Y-axis) - like piano roll timeline
 Notes are POINTS (dots/circles), not blocks or ranges
 Each note positioned at: (track, time) = (X, Y) - like MIDI events
```
## Data StructureData Structure

MIDI Note Properties:MIDI Note Properties:

```
Track:Track: Which track (1-8) - user input (like MIDI channel)
Time:Time: Exact time in seconds (0 to song duration) - user input (like MIDI tick position)
Title:Title: Note name/label (required) - e.g., "C4", "Kick", "Snare"
Description:Description: Optional detailed description (e.g., "Kick drum at verse start")
Color:Color: Visual color (hex color picker or preset colors) - for track identification
Icon:Icon: Optional icon/emoji (e.g.,  for drums,  for guitar)
```
Song/Sequence Properties:Song/Sequence Properties:

```
Song name:Song name: Name of the MIDI sequence
Description:Description: What this song/sequence is about
Total duration:Total duration: Maximum song length in seconds (user defined, max 300s)
Track labels:Track labels: Optional custom labels for each track (e.g., Track 1 = "Drums", Track 2 = "Bass", Track 3 = "Guitar")
Tags:Tags: Searchable keywords
Created/Updated timestampsCreated/Updated timestamps
```
## RequirementsRequirements

## MUST HAVE: Frontend (ReactJS)MUST HAVE: Frontend (ReactJS)

This is the core requirementcore requirement of the assessment. You must implement:


#### 1. Song/Sequence Management1. Song/Sequence Management

```
Create, edit, delete, and list MIDI songs/sequences
Store data in localStoragelocalStorage or IndexedDBIndexedDB
Edit: song name, description, duration, track labels
```
#### 2. MIDI Note Management2. MIDI Note Management

```
Add notes via form (track, time, title, description, color)
Edit and delete existing notes
List all notes in a song
```
#### 3. Piano Roll / MIDI Editor Visualization Component3. Piano Roll / MIDI Editor Visualization Component

Build a custom piano roll MIDI editor component displaying:

```
Vertical timelineVertical timeline showing time from top (0s) to bottom (like piano roll view)
8 horizontal tracks8 horizontal tracks (columns) numbered 1-8 (like MIDI channels)
Grid structureGrid structure with clear visual separation (like DAW piano roll)
Note pointsNote points as colored circular dots (16-24px) at correct (track, time) positions
Time rulerTime ruler on the left showing second markers (0s, 10s, 20s...) - like MIDI timeline
Track headersTrack headers at the top showing track numbers or custom labels (e.g., "Drums", "Bass")
Grid styling:Grid styling: Light gray lines for intervals, darker lines at major intervals (every 10-20 seconds) - piano roll style
Cell sizing:Cell sizing: Track width 80-120px (responsive), time interval height 40-60px per 5 seconds
```
#### 4. Data Persistence4. Data Persistence

```
Use localStoragelocalStorage or IndexedDBIndexedDB to save/load songs and MIDI notes
Data persists after page refresh
Import/Export functionalityImport/Export functionality (JSON format) - like exporting MIDI sequence
```
#### Technology Stack (Frontend)Technology Stack (Frontend)

```
React 18+React 18+ with hooks (required)
State Management:State Management: Your choice (Context API, Redux, Zustand, Jotai, etc.)
Styling:Styling: Any approach (CSS Modules, Styled Components, Tailwind CSS, Material-UI, etc.)
Form Management:Form Management: React Hook Form, Formik, or native React
Data Storage:Data Storage: localStorage or IndexedDB
Routing:Routing: React Router (if multi-page app)
TypeScript:TypeScript: Strongly recommended but optional
No restrictions on librariesNo restrictions on libraries - use what you're comfortable with
```
#### Backend Features (if implemented):Backend Features (if implemented):

Implementing a backend is completely optionalcompletely optional but will significantly boost your evaluation if done well (+15-20% bonus).

```
RESTful API endpoints for CRUD operations
```
## Sample Data for TestingSample Data for Testing

### Example Song 1: Rock BeatExample Song 1: Rock Beat


##### {

```
"name": "Rock Beat 120 BPM",
"description": "Simple rock drum pattern",
"totalDuration": 30,
"trackLabels": ["Kick", "Snare", "Hi-Hat", "Crash", "Ride", "Tom 1", "Tom 2", "Tambourine"],
"notes": [
{
"track": 1,
"time": 0,
"title": "Kick",
"description": "Main kick drum hit",
"color": "#EF4444"
},
{
"track": 2,
"time": 1,
"title": "Snare",
"description": "Backbeat snare",
"color": "#3B82F6"
},
{
"track": 1,
"time": 2,
"title": "Kick",
"description": "Follow-up kick",
"color": "#EF4444"
},
{
"track": 3,
"time": 0.5,
"title": "Hi-Hat",
"description": "Closed hi-hat",
"color": "#10B981"
}
]
}
```
### Example Song 2: Electronic SequenceExample Song 2: Electronic Sequence


##### {

```
"name": "Electronic Groove",
"description": "Synth bassline with drums",
"totalDuration": 180,
"trackLabels": ["Lead Synth", "Bass", "Kick", "Snare", "Hi-Hat", "Pad", "Arp", "FX"],
"notes": [
{
"track": 3,
"time": 0,
"title": "Kick",
"color": "#EF4444"
},
{
"track": 2,
"time": 0.5,
"title": "Bass C",
"description": "Root note",
"color": "#8B5CF6"
},
{
"track": 1,
"time": 2,
"title": "Lead",
"description": "Melody line",
"color": "#06B6D4"
}
]
}
```
## DeliverablesDeliverables

### Source Code (Required)Source Code (Required)

```
Public GitHub repositoryPublic GitHub repository (or GitLab/Bitbucket)
Clean, readable code
.env.example file (if using environment variables)
```
## Frequently Asked QuestionsFrequently Asked Questions

Q: Is backend implementation required?Q: Is backend implementation required? A:A: No, backend is completely optional. A solid frontend-only solution using localStorage can score very well. Backend is
bonus points only.

Q: Can I use UI libraries like Material-UI or Tailwind?Q: Can I use UI libraries like Material-UI or Tailwind? A:A: Yes! Use any libraries or frameworks you're comfortable with. We care about functionality and code quality, not
building everything from scratch.

Q: Should I use TypeScript?Q: Should I use TypeScript? A:A: TypeScript is strongly recommended and will boost your evaluation, but it's not mandatory.

Q: How complex should the piano roll / MIDI editor component be?Q: How complex should the piano roll / MIDI editor component be? A:A: Start with a functional MVP: a clean grid with correctly positioned note dots (like a basic piano
roll view). That's sufficient. Drag-and-drop and zoom are nice bonuses but not required.

Q: Can multiple notes exist at the same position (same track + time)?Q: Can multiple notes exist at the same position (same track + time)? A:A: No. Validate and prevent duplicate positions. Show a clear error message if the user tries to
create a duplicate.

Q: Can I use create-react-app or Vite?Q: Can I use create-react-app or Vite? A:A: Yes! Use any React setup tool. Vite is recommended for faster development experience.

Q: How should I handle mobile devices?Q: How should I handle mobile devices? A:A: No need, but showing responsive skill expertise is a bonus.

Q: What if I run out of time?Q: What if I run out of time? A:A: Submit what you have! A working MVP with clean code and good documentation is better than an incomplete feature-rich application.

## What We're EvaluatingWhat We're Evaluating

Primary Focus (Frontend - Required):Primary Focus (Frontend - Required):

```
React component architecture and code organization
Piano roll / MIDI editor visualization accuracy and user experience
```

```
State management implementation
Data persistence approach
Form validation and error handling
UI/UX design and responsiveness
Problem-solving approach and code quality
```
Secondary Focus (Backend - Optional Bonus):Secondary Focus (Backend - Optional Bonus):

```
API design and implementation quality
Full-stack integration
```

