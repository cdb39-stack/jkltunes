# JKL Tunes

JKL Tunes is a personal music library prototype for organizing and playing music the user is authorized to use.

## Current homepage preview

Run the static site locally with `python -m http.server 8000 --directory public`, then open `http://localhost:8000` in a modern browser. The page includes the library, playlists, and an MP3 drag-and-drop/file picker. Click a playlist to see its cover and queue, drag or move tracks to reorder, shuffle the full queue including the playing song's position, and play the queue. Use Play on a playlist card to start its first song, or start a specific song from its position in the playlist or song details queue; playback continues in that queue's order. Click a song title to view its details, add a cover image, and edit its album, artist, and year.

The app saves songs, cover images, metadata, playlists, and queue order in IndexedDB on the user's device. The saved library is available after closing and reopening the site in the same browser profile at the same origin (for example, the same deployed Vercel address). It is local to that browser and device; it does not sync across browsers or devices, and clearing site data removes it. Audio is not uploaded to a server. The song details dialog displays the controls: J/L seek 10 seconds, K toggles pause/resume, and the left/right arrows seek 5 seconds. Keyboard shortcuts are ignored while typing in form fields.

## Project status

This is a front-end prototype. The Express server and cross-device hosted music storage are not implemented yet. Vercel Functions have a 4.5 MB request/response payload cap, so a hosted library shared across devices would need a direct-to-storage design for typical audio files.

- **Group members:** Christopher Bennett (confirm whether there are additional members)
- **Deployed URL:** Not deployed yet; the repository is prepared for a Vercel static deployment.

See [AGENTS.md](AGENTS.md) for project constraints and [devjournal.md](devjournal.md) for design decisions and open questions.
