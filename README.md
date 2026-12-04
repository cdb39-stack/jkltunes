# JKL Tunes

JKL Tunes is a personal music library prototype for organizing and playing music the user is authorized to use.

## Current homepage preview

Open `public/index.html` in a modern browser. The page includes the library, starter playlists, and an MP3 drag-and-drop/file picker. Added tracks can be played and organized during the current browser session; they are not yet uploaded to or saved by a server.

## Project status

This is a front-end prototype. The Express server, persistent music storage, and public deployment are not implemented yet. Vercel Functions have a 4.5 MB request/response payload cap, so a hosted version needs a direct-to-storage design for typical audio files.

- **Group members:** Christopher Bennett (confirm whether there are additional members)
- **Deployed URL:** Not deployed yet; the repository is prepared for a Vercel static deployment.

See [AGENTS.md](AGENTS.md) for project constraints and [devjournal.md](devjournal.md) for design decisions and open questions.
