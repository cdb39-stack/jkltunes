# JKL Tunes

JKL Tunes is a personal music library prototype for organizing and playing music the user is authorized to use.

## Current homepage preview

Open `public/index.html` in a modern browser. The page includes the library, playlists, and an MP3 drag-and-drop/file picker. Click a playlist to see its cover and queue, drag or move tracks to reorder, shuffle while keeping the playing track in place, and play the queue. Play a playlist from its first track or start a specific playlist song; playback advances in playlist order and only one song plays at a time. Click a song title to view its details, add a cover image, and edit its album, artist, and year. Tracks, covers, and details stay in the current browser session; they are not yet uploaded to or saved by a server.

## Project status

This is a front-end prototype. The Express server, persistent music storage, and public deployment are not implemented yet. Vercel Functions have a 4.5 MB request/response payload cap, so a hosted version needs a direct-to-storage design for typical audio files.

- **Group members:** Christopher Bennett (confirm whether there are additional members)
- **Deployed URL:** Not deployed yet; the repository is prepared for a Vercel static deployment.

See [AGENTS.md](AGENTS.md) for project constraints and [devjournal.md](devjournal.md) for design decisions and open questions.
