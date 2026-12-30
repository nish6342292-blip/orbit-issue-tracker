# Orbit · Sprint board

[Launch the demo](https://nish6342292-blip.github.io/orbit-issue-tracker/) · [72-hour replication plan](PLAN.md) · [Tests](test.cjs)

Orbit is a keyboard-first issue tracker. The board and list share one set of issues, so a change in one view immediately appears in the other. The demo opens with nine fictional issues and needs no sign-in.

## A 60-second walkthrough

| Time | Try this | What to check |
| --- | --- | --- |
| 0–10s | Open **Commands** and search for **104**. Press Enter. | The editor opens on the command palette issue. |
| 10–20s | Set status to Done. Save with Ctrl or ⌘ + Enter. | The completion count rises from two to three on a fresh board. |
| 20–30s | Expand the tasks on ORB-104 and tick the last one. | The checklist reads 3 / 3. |
| 30–40s | Undo twice, then redo twice. | Checklist and status reverse independently. |
| 40–50s | Switch to List, filter by High and search for palette. | Only the matching issue remains. The progress bar still measures the entire sprint. |
| 50–60s | Reload, then search for ORB-104. | Status, checklist and view persist. Temporary filters reset. |

## Controls

| Shortcut | Action |
| --- | --- |
| C · / · ? | Create an issue, search, or show shortcuts |
| Ctrl or ⌘ + K | Open commands and issue search |
| ↑ / ↓ and Enter | Navigate and select a command |
| Alt + ← / → | Move a focused card between stages |
| Ctrl or ⌘ + Z | Undo a board change. Add Shift to redo |
| Esc | Close the active dialog or clear search |

On a touch screen, open an issue and use its Status selector to move it. Enter one checklist item per line. Unchanged lines keep their completion state when you edit the issue.

## Run and test

Serve this folder with `python3 -m http.server 8000` and open http://localhost:8000. No build step, API credentials or package install is needed. Run `node test.cjs` with Node 18+ from the same directory.

The tests exercise the actual event handlers with a small in-memory DOM and storage substitute. Browser layout and drag gestures require separate checks.

## Engineering decisions

- **State.** Every issue has a numeric ID. Both views derive their counts and cards from one array. User text is rendered with textContent.
- **History.** Up to 30 JSON snapshots support undo and redo in the current tab. A new edit clears the redo stack. Snapshots are simple for a sprint-sized board but would cost too much memory for a large backlog.
- **Persistence.** The browser stores issues under orbit.v1 and keeps theme and view separately. Invalid saved records trigger a session-only board to protect the existing data. A failed write displays a warning.
- **Scope.** Data stays in this browser on this origin. No shared backend, accounts or concurrent editing. Multiple tabs can overwrite each other. Clearing site data resets the board. Use sample data only.

## Provenance and AI disclosure

This is an original practice project for the Clone Hackathon. It extends an earlier Orbit prototype. OpenAI ChatGPT (Codex) designed the UI, wrote and revised the HTML, CSS, JavaScript, tests and documentation, ran the Node tests and configured GitHub Pages. The project uses no copied target CSS, JavaScript or assets.
