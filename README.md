# BUNK! — Minami Coastal College

A 3D browser stealth-campus game set at Minami Coastal College. Everything—code, 3D models, and textures—is packed into a single self-contained [`BUNK.html`](BUNK.html) file (~59 MB) with optional local Google Gemini AI support for dynamic teacher reactions.

> **No API key is included in this repository.** Play completely offline out of the box, or supply your own `GEMINI_API_KEY` locally when using Gemini mode.

## Quick Start

### Offline Mode (Recommended)
1. Clone or download this repository.
2. Open `BUNK.html` in a modern browser with **WebGL 2** enabled.
3. Progress saves automatically after each completed period in browser storage. Use the circular arrow button to restart or enter **Honours** mode.

### Optional Gemini Mode
Keep `BUNK.html`, `teacher.cjs`, and `Play with Gemini.cmd` in the same folder, with **Node.js 22+** installed.

**Windows (PowerShell/Explorer launcher):**
- Double-click `Play with Gemini.cmd`.
- If `GEMINI_API_KEY` is not already set in your environment, it prompts you for your key (hidden input) and launches the local server.

**Any OS (Terminal):**
```powershell
# PowerShell
$env:GEMINI_API_KEY = "your-api-key"
node teacher.cjs
```
```bash
# macOS / Linux
GEMINI_API_KEY="your-api-key" node teacher.cjs
```

- Opens on `http://127.0.0.1:37845` (bound strictly to localhost).
- Close the terminal window to stop the server.
- Note: Gemini mode uses a separate browser save from opening `BUNK.html` directly, and API calls using your key may incur usage charges.

## Controls

| Input | Action |
| --- | --- |
| `W` `A` `S` `D` / Arrow keys | Move |
| Mouse drag | Orbit camera |
| `Q` / `R` | Turn camera |
| `Shift` | Run |
| `Space` | Jump (run + jump before low courtyard walls to clear them) |
| `C` | Sneak |
| `E` | Interact (doors, windows, stairs, talk/invite students, hall pass) |
| `G` | Walk to this period's desk / sit down |
| `T` | Open timetable |
| `M` | Open campus routes (37 destinations) |
| `P` | Use phone (press while reading to hide it behind your book) |
| `F` | Read book / quickly stow phone |
| `V` | Live conversation with a nearby student |
| `Esc` | Cancel route / close menu |
| Click / tap ground | Set a local waypoint (double-tap to run) |

## Gameplay

### Semester Goal
- Survive a **4-week campaign** across **20 weekdays** and **80 playable lectures**.
- Start with `14/20` marks; earn `61` more to finish at `75/100` or higher while keeping grades at `50+`. Below `75%` results in detention.
- Each new semester generates a fresh timetable with breaks, tests (memory sequences), hackathons in the AI lab, and campus events.
- One game minute takes roughly one second. Menus and challenges pause the clock.

### Campus & Movement
- Explore 12 numbered classrooms, labs, library, rooftop, office, canteen, court, and gate.
- Route following (`M`) navigates the walking grid, climbs stair flights automatically, and opens doors on approach. Steering or pressing `Esc` cancels navigation (stair crossings finish first).
- Opening a window slides its sash (windows are not exits). Full-height walls and roof railings block movement.
- Your position carries over between periods—be seated at your assigned desk by the final bell.
- Press `F` to read for six minutes and gain `+2` grades once per lecture.

### Stealth, Faculty & Classmates
- Five instructors teach in **RM101** (Prof. Rao), **RM201** (Mr. Sen), **Physics 301** (Dr. Nair), **AI 305** (Prof. Das), and **RM208** (Ms. Iyer).
- Sightline cones turn **amber** during lectures and **red** when suspicious activity is visible.
- Break line of sight for `3.1`–`4.8` seconds to escape pursuit. Caught players lose energy and grades and face a supervised return.
- Exposed phones can be confiscated until the bell. Holding a book slows frontal detection at a distance.
- Teachers patrol the aisles and throw chalk—sidestep to avoid losing energy and slowing down.
- Talk to 30 classmates (`V`) to ask for notes, arrange chai, share a sandwich, help with homework, tell a joke, or request a distraction/lookout. Outside class, press `E` near a student to invite them to a club jam, pickup basketball, or library study session.

### Scoring
```text
Score = 5 × grades + 3 × friends + energy + 100 × hackathon wins + 60 × social events attended − 30 × busts
```
Honours mode multiplies the total score by `1.4`.

## How Gemini Mode Works

[`teacher.cjs`](teacher.cjs) runs a lightweight localhost-only HTTP server (`127.0.0.1:37845`) that:
- Reads `GEMINI_API_KEY` from the environment at startup and removes it from `process.env`.
- Enforces `Host` and `Origin` checks plus a 4-second rate limit (`POST /teacher`).
- Sends only gameplay event data (instructor name, observed action, minutes left, prior catches, observed incident count) to **`gemini-3.1-flash-lite`**.
- Returns a strategy (`warn`, `watch`, or `intercept`) and a short dialogue line (max 10 words).
- Falls back automatically to local decisions if offline or unavailable. Check the radar HUD for connection status.

All sightlines, movement, deadlines, and physical capture always run locally in the browser.

## Repository Contents

- `BUNK.html` — Complete standalone game (HTML, JS, Three.js, models, and textures embedded).
- `teacher.cjs` — Optional local Node.js server bridging `BUNK.html` to the Gemini API.
- `Play with Gemini.cmd` — Windows launcher that securely prompts for `GEMINI_API_KEY` if unset.
- `README.md` — Project documentation.

## Notes & Credits

- Built with embedded **Three.js** (MIT License).
- Features the **AFTERYOU_WORLD College_Campus** model paired with interactive panels and movable props.
- Hero and Mira use skinned GLB models animated at runtime; some background student models are shared.
- Collision uses a hand-matched walking grid restricted to the exported campus grounds; minor overlap may occur with small props, furniture, or characters.
