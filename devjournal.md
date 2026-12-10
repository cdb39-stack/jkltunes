# Development journal

This journal records the reasoning behind the project as it takes shape. Entries should capture decisions, alternatives considered (including approaches not selected), reasons and tradeoffs, implementation context, and questions that remain open. Add dated entries as decisions are made; do not rewrite history silently.

## 2026-11-19 — Project setup

### Context

The repository is named `jkltunes`, contains only a minimal `README.md`, and is connected to the GitHub remote `cdb39-stack/jkltunes`. The supplied assignment brief requires a plain HTML/CSS/JavaScript front end, an Express server rooted at `server.js`, public Vercel deployment, input validation, responsive behavior, and project documentation.

### Decisions

- Use the assignment’s required architecture and constraints as project-level instructions in `AGENTS.md` so future contributors and coding agents have one shared reference.
- Keep the product proposal fields explicitly pending. The brief describes the assignment but does not say what jkltunes does, who its users are, or who is in the group; guessing would create false project requirements.
- Create this journal before implementation and continue recording choices as they are made, including alternatives that are considered and rejected.
- Commit and push coherent work after each task or milestone, as required by the assignment and the project request. This keeps the remote repository and Vercel’s push-triggered deployment current without making a push for every tiny edit.
- Follow the prescribed delivery order: deployment, server route, core features, then advanced features. Verify each stage on the deployed site before advancing.

### Alternatives considered

- **Invent a product proposal from the repository name:** not selected because `jkltunes` alone does not establish an approved idea, intended users, features, or group responsibilities.
- **Wait to create project guidance until the application is selected:** not selected because the assignment already supplies important architecture, security, deployment, and documentation rules that should guide the first implementation work.
- **Push after every individual file edit:** not selected; instead, push each coherent task or milestone to keep history reviewable while still syncing frequently.

### Open questions

- What is the approved application idea and one-sentence description?
- Who are the group members, and which advanced feature belongs to each person?
- What are the planned user flow, routes, screen sketch, and main technical risk/fallback?
- What is the Vercel deployment URL?

## 2026-12-03 — Homepage and browser-session music preview

### Context

The requested first screen centers the JKL Tunes title above three areas: downloaded songs on the left, playlists in the middle, and an MP3 drag-and-drop/file picker on the right.

### Decisions

- Implement a three-column dark music-library dashboard with a centered masthead, distinct section headings, starter playlist cards, and a responsive single-column layout on phones.
- Make the MP3 selector functional in the browser: files selected or dropped appear in the library, can be played with native audio controls, and are assigned to the selected playlist. Include playlist creation and track removal so the central playlist area works beyond static decoration.
- Keep this as a browser-session preview. Audio uses temporary object URLs; the tracks disappear when the page closes. State this next to the upload control and in the README so users do not mistake local preview for server persistence.
- Do not make a fake server upload route as part of a homepage-only milestone. Persistent storage still needs the hosted-storage design discussed above.
- Add the visual design using local HTML, CSS, and JavaScript without a front-end framework. External Google Fonts are a progressive visual enhancement; system sans-serif fallbacks remain in place.

### Alternatives considered

- **Show static placeholder songs:** not selected because it could imply a library exists and would not demonstrate the requested upload area.
- **Upload files directly to an unimplemented endpoint:** not selected because it would fail in this repository state and incorrectly suggest persistence.
- **Use local browser object URLs for the preview:** selected because they support a real file picker, drag and drop, and audio playback without claiming server storage.

### Tradeoffs / consequences

- The page demonstrates the intended layout and basic add/play/organize loop, but browser-session tracks are neither uploaded nor persisted.
- Only MP3 files are accepted in this iteration to match the requested interaction and keep format validation clear.
- The layout uses three columns at wide screen sizes, two columns on medium screens, and one column on phones.

### Open questions

- Should user-created playlists be saved in browser storage, a database, or another persistence layer?
- Which free storage path should support real uploads on Vercel, given function payload limits and ephemeral local disk?
- Should title and artist metadata be parsed from audio tags in a later feature?

## 2026-12-03 — Preparing public static deployment

### Context

Christopher asked for the homepage to be live. The repository has a GitHub remote but no Vercel project files, Vercel CLI, or Vercel deployment credentials available in this environment. The app is currently a static browser-only preview.

### Decisions

- Configure Vercel's static output directory as `public` so the homepage files are served from the site root when the repository is imported into Vercel.
- Do not claim the site is deployed yet. Creating the live Vercel deployment requires connecting the GitHub repository to a Vercel account, which is not available from this workspace session.

### Alternatives considered

- **Use an unrelated host to get a URL immediately:** not selected because the assignment specifies Vercel and this repository should follow that deployment target.
- **Claim a predicted Vercel URL is live:** not selected because there is no Vercel project or deployment to verify.

### Tradeoffs / consequences

- The repository is ready for a static Vercel import, but no public URL exists until the account connection and first deployment are completed.
- The homepage itself uses a browser-only temporary music preview; the deployed static page will not persist uploaded files.

### Open questions

- Can the repository owner connect `cdb39-stack/jkltunes` to their Vercel account, or provide an authenticated Vercel CLI session/token through the approved setup?
- After connection, what public URL did Vercel assign and does the first deployment succeed?

## 2026-12-06 — Playlist inspection, ordering, and shuffle

### Context

Christopher requested that playlist cards open to show their songs, allow changing song order, and include shuffle without losing the original order established when the playlist was made.

### Decisions

- Make each playlist card a keyboard-accessible button. Selecting one reveals its songs inside the playlist panel.
- Add up/down controls for explicit track reordering, plus Shuffle and Original order actions.
- Store each playlist's original add order separately from its active display order. Manual moves and shuffle update only the active order; adding tracks appends to both. Shuffle starts from the preserved original sequence, and Original order copies that sequence back to the active order.
- Keep the implementation in browser memory, consistent with the current preview. Refreshing or closing the page still clears the temporary library and playlist state.

### Alternatives considered

- **Replace the saved order with a shuffled list:** not selected because it would destroy the playlist's original sequence.
- **Use drag-only reordering:** not selected because up/down buttons are easier to discover and operate with a keyboard or touch input.

### Tradeoffs / consequences

- Users can explicitly restore the order tracks were added after moving or shuffling them.
- Shuffle changes only the visible order for the current page session; permanent playlist persistence is still out of scope until storage is implemented.

### Open questions

- Should playlist order persist across reloads once local storage or a server database is added?
- Should track movement also support drag and drop in addition to the accessible up/down controls?

## 2026-12-06 — Playlist inspection, ordering, and shuffle

### Context

Christopher requested that playlist cards open to show their songs, allow changing song order, and include shuffle without losing the original order established when the playlist was made.

### Decisions

- Make each playlist card a keyboard-accessible button. Selecting one reveals its songs inside the playlist panel.
- Add up/down controls for explicit track reordering, plus Shuffle and Original order actions.
- Store each playlist's original add order separately from its active display order. Manual moves and shuffle update only the active order; adding tracks appends to both. Shuffle starts from the preserved original sequence, and Original order copies that sequence back to the active order.
- Keep the implementation in browser memory, consistent with the current preview. Refreshing or closing the page still clears the temporary library and playlist state.

### Alternatives considered

- **Replace the saved order with a shuffled list:** not selected because it would destroy the playlist's original sequence.
- **Use drag-only reordering:** not selected because up/down buttons are easier to discover and operate with a keyboard or touch input.

### Tradeoffs / consequences

- Users can explicitly restore the order tracks were added after moving or shuffling them.
- Shuffle changes only the visible order for the current page session; permanent playlist persistence is still out of scope until storage is implemented.

### Open questions

- Should playlist order persist across reloads once local storage or a server database is added?
- Should track movement also support drag and drop in addition to the accessible up/down controls?

## 2026-12-06 — Spacing for song and playlist labels

### Context

Christopher noticed that a song title and its playlist label, and a playlist name and its track count, were appearing too close together.

### Decision

- Render song title and song metadata as separate block lines, and render playlist name and track count as separate block lines. Add a little vertical separation so the relationships read clearly at desktop and phone sizes.

### Alternatives considered

- Insert literal spaces into text content: not selected because the labels are separate elements and CSS layout is the right place to control their spacing.

### Consequence

- The labels remain independently styled and truncated, with visible breathing room between the name and its associated playlist/count.

## 2026-12-07 — Assign playlists from each song

### Context

Christopher requested that uploads remain unassigned by default and that each song provide its own playlist picker.

### Decisions

- Remove the playlist selector from the upload panel. New MP3s now enter the library with no playlist membership.
- Add an “Add to playlist” control on each song. Its dropdown lists available playlists; choosing one assigns or moves the song, and an assigned song can be removed from its playlist from the same menu.
- Keep the one-playlist-per-song behavior from the previous model. Moving a song removes it from the prior playlist and appends it to the destination playlist's original and current order.
- Show “Not in a playlist” for unassigned songs and explain the per-song flow in the upload status and playlist helper text.

### Alternatives considered

- **Keep the upload-level playlist selector:** not selected because it makes every song inherit a playlist choice made before upload.
- **Allow a song to belong to multiple playlists:** not selected for this change; the existing application model assigns one playlist per song, and multi-membership would require a broader data model change.

### Tradeoffs / consequences

- Users choose membership after upload and can organize songs independently.
- Moving a song changes its playlist membership and starts it at the end of the new playlist's original add order.

### Open questions

- Should a song be allowed to belong to multiple playlists later?
- Should per-song playlist assignments persist after the page is refreshed?

## 2026-12-07 — Refresh song menus when playlists are created

### Context

Christopher noticed that a newly created playlist appeared in the playlist panel but not in existing songs' playlist menus until a song was added.

### Decision

- Re-render the song list after creating a playlist so each existing song's per-song menu receives the updated playlist options immediately.

### Consequence

- Playlist creation now updates both the playlist panel and all existing song menus in the same interaction; this does not change song assignments or ordering.

## 2026-12-07 — Allow songs in multiple playlists

### Context

Christopher asked to keep a song in multiple playlists. The previous per-song picker treated playlist choice as a move, removing a song from its prior playlist when another was selected.

### Decisions

- Replace each song's single `playlistId` with a `playlistIds` membership list.
- Make each playlist in the song dropdown an independent toggle. A checked choice adds membership; unchecking it removes the song only from that playlist.
- Keep playlist order and original add order independent for each playlist. When a song is added to another playlist, append it to that playlist without disturbing memberships or ordering elsewhere.
- Keep the dropdown open after a selection so a user can add a song to several playlists in one pass. Display every assigned playlist in the song's metadata line.

### Alternatives considered

- **Keep a single playlist assignment and treat selection as moving:** replaced because it did not match the requested multi-playlist behavior.
- **Close the picker after every selection:** not selected because it makes assigning several playlists unnecessarily repetitive.

### Tradeoffs / consequences

- A track can appear independently in multiple playlist views and can have a different order in each.
- Removing membership from one playlist leaves all other memberships intact; removing the track from the library still removes it from every playlist.

### Open questions

- Should a playlist membership and its order persist across page reloads when storage is added?

## 2026-12-07 — Light and dark theme switch

### Context

Christopher requested a slider to switch the homepage between light and dark modes.

### Decisions

- Add an accessible checkbox-based switch labeled Light and Dark in the masthead. Dark remains the default to preserve the existing appearance.
- Define a light theme by overriding shared color variables and adjusting components with hard-coded dark colors, including playlist menus and uploaded-song cards.
- Save the selected theme in local storage so the user's choice remains after a page refresh; if browser storage is unavailable, the switch still changes the current page.
- Update the mobile browser theme-color metadata when the mode changes.

### Alternatives considered

- **Use a plain text link to toggle the theme:** not selected because the requested control is a slider and a switch communicates its two states clearly.
- **Use only color-variable overrides:** not selected because several existing component text and menu colors were hard-coded for dark surfaces and need light-mode overrides for contrast.

### Tradeoffs / consequences

- Theme preference persists locally on the current browser/device only. It is not synced across devices or stored with an account.

### Open questions

- Should the initial theme follow the operating-system preference for first-time visitors?

## 2026-12-07 — Animate theme transitions

### Context

Christopher asked that switching between light and dark mode feel less abrupt, with the background gradients shifting subtly.

### Decisions

- Crossfade separate dark and light gradient layers over the themed page background instead of trying to interpolate a gradient image directly.
- Add a gradual transition for theme-sensitive text, panel surfaces, borders, and controls so the gradient shift and color changes feel coordinated.
- Preserve the existing reduced-motion rule so visitors who request reduced motion do not receive the longer animation.

### Alternatives considered

- **Change the gradient immediately with no transition:** not selected because background-image replacement is abrupt.
- **Use a large animated transition everywhere:** not selected; the crossfade is limited to a short, subtle opacity and color change.

### Tradeoffs / consequences

- Theme switching takes about 0.7 seconds to complete; reduced-motion preferences shorten transitions.

## 2026-12-07 — Song details, cover art, and queue

### Context

Christopher requested a detail view opened by clicking a song, showing its cover art, a queue, and editable album, artist, and year information. The user should be able to select or drag in a cover image and keep it associated with that song until changing it.

### Decisions

- Make song titles in both the downloaded-songs list and playlist view open a native modal dialog with song details and a queue.
- Use the current playlist's order for the queue when the song is opened from a playlist (or belongs to the currently selected playlist); otherwise use the library's upload order. Queue entries can be selected to inspect another song without closing the dialog.
- Add editable Album, Artist, and Year made fields that update the in-memory song object as the user types.
- Let the cover area open the file picker or accept drag and drop. Accept PNG, JPEG, WebP, and GIF images up to 8 MB. Store a temporary object URL on that song, revoke the prior cover when it is changed, and show the cover in the song's library art tile.
- State clearly that metadata and cover images are kept only for the browser session. This static preview does not upload them to persistent server storage.

### Alternatives considered

- **Open details in a separate page:** not selected because a dialog keeps the user in the library and can show the queue alongside the selected song.
- **Persist image and metadata to the server:** deferred because the current application has no server or persistent storage implementation.
- **Accept SVG covers:** not selected; raster formats are sufficient for album artwork and simpler to validate for the preview.

### Tradeoffs / consequences

- The dialog supports editing details and images, but the values disappear when the page session ends.
- The queue is a snapshot of the selected playlist order or library order when the dialog opens.
- Image file size is limited to 8 MB in the browser preview to bound local memory use.

### Open questions

- Should track details and cover artwork persist in a database or object store when server storage is implemented?
- Should users edit the song title and artist fields from the main library row as well?
- Should queue order track later playlist changes while the dialog remains open?

## 2026-12-07 — Playlist and exclusive song playback

### Context

Christopher requested controls to play a playlist from its first song, play an individual song in a playlist, and stop prior playlist audio when starting a different playlist or song.

### Decisions

- Add a Play playlist action to an open playlist and a play control beside each song in its playlist view.
- Starting a playlist uses its current order (including manual reorder or shuffle), begins at the first track, and automatically continues to following tracks when each track ends.
- Starting an individual playlist track begins at that track and continues through the remainder of that playlist order.
- Starting a track from the main library audio control plays it as a standalone item. Any other active song is paused, so only one audio track plays at a time.
- Keep the existing per-song native audio controls as the actual playback elements, and coordinate them through one active playback state that owns the current queue.
- Report unsupported playback through the playlist panel's live status message.

### Alternatives considered

- **Create a second hidden audio player for playlist playback:** not selected because reusing each song's existing audio element avoids duplicate players and keeps its native controls synchronized.
- **Stop after the first song:** not selected because a playlist play action should proceed through the playlist in order.
- **Let separate library audio controls play concurrently:** not selected because starting any new song should stop the previous one.

### Tradeoffs / consequences

- Playlist playback follows a snapshot of the playlist's order when playback starts. Starting playback again picks up any later order changes.
- Direct playback from the library is standalone; playlist continuation is available through the playlist's play controls.

### Open questions

- Should the player provide a persistent global play/pause bar independent of the library cards?
- Should playlist playback remember its position after a page refresh once persistence is implemented?

## 2026-12-07 — Delete playlists

### Context

Christopher requested the ability to delete a playlist.

### Decisions

- Add a Delete playlist action to the selected playlist's controls and confirm before removal.
- Delete only the playlist and its membership references. Keep all tracks in the downloaded library, even if they are no longer in any playlist.
- If playback is currently following the playlist being deleted, pause and reset its active audio and report that playback stopped. Standalone playback and playback from other playlists continue.
- Refresh the song labels and playlist panel immediately after deletion.

### Alternatives considered

- **Delete tracks along with the playlist:** not selected because playlist membership is organizational; deleting a playlist should not delete the user's audio.
- **Delete immediately without a confirmation prompt:** not selected because this removes the playlist's custom order and contents.

### Tradeoffs / consequences

- Deleting a playlist removes its saved order and memberships, but tracks remain available in the library.
- Playlist deletion and membership changes are temporary in the current browser-session data model.

### Open questions

- Should deleted playlists be recoverable once playlist persistence is implemented?

## 2026-12-07 — Playlist dialog, cover, and queue editing

### Context

Christopher requested that clicking a playlist open its cover and complete queue, support queue shuffling that leaves the playing track unchanged, allow drag reordering, and associate uploaded artwork with that playlist until it is changed or the playlist is deleted.

### Decisions

- Make playlist cards open a dedicated dialog containing playlist cover art and all queue tracks in active order.
- Store `coverUrl` on the playlist object. The dialog accepts PNG, JPEG, WebP, or GIF by picker or drag and drop, with an 8 MB limit. Replacing artwork revokes the old temporary object URL; deleting a playlist revokes its cover URL.
- Shuffle the active queue order while keeping any currently active track in its existing queue position. Never mutate the original add order; the Original order control restores it.
- Support native drag-and-drop queue sorting and keep up/down buttons as a keyboard and touch friendly alternative.
- Keep a queue row's Play button connected to playlist playback and sync queue edits to the remaining active playlist playback order.
- Retain the existing inline playlist controls when the dialog is closed. The dialog adds a focused cover-and-queue view without removing those controls.
- Keep playlist cover data in browser memory for this prototype. It remains associated with the playlist while the page session exists and is released if changed or the playlist is deleted.

### Alternatives considered

- **Make the playlist dialog the only place for all playlist controls:** not selected because the existing inline panel already supports play, delete, and order actions; the dialog specializes in cover and queue management.
- **Shuffle the whole queue including the playing song:** not selected because the user asked for the playing song to stay fixed.
- **Use drag-only queue editing:** not selected because keyboard and touch users need explicit reorder controls too.

### Tradeoffs / consequences

- Drag-and-drop updates the active playlist order and future playback queue; the original add order remains available to restore.
- Playlist cover art, like songs and metadata, is temporary in this static browser-session prototype and is not persisted across a refresh.

### Open questions

- Should playlist covers and queue edits persist once storage is implemented?
- Should the cover be available as an editable image in the playlist cards while using persistent storage?

## Journal entry template

### YYYY-MM-DD — Short decision title

**Context:** What prompted the decision?

**Decision:** What was chosen, and why?

**Alternatives considered:** What else was considered and why was it not selected?

**Tradeoffs / consequences:** What does the choice enable or make harder?

**Open questions:** What still needs an answer?

## 2026-12-07 — Persist the library on the user's device

### Context

Christopher asked for songs and playlists to remain available after the browser session ends. The current preview used in-memory arrays and temporary object URLs, so tracks and cover images disappeared on reload. The app is currently static and has no server-side storage or user accounts.

### Decisions

- Store the library snapshot in IndexedDB in the browser. Store audio and image `Blob`/`File` objects alongside song details, playlist membership, active and original queue order, and playlist metadata. Recreate object URLs from saved blobs each time the app loads; object URLs themselves are temporary and must never be persisted.
- Save changes after adding/removing songs, editing song details or covers, changing playlist membership, editing queue order, and creating/deleting playlists. Request persistent browser storage where the browser supports it, while handling denial or quota errors in the UI.
- Make the local-only boundary explicit: data is tied to the same browser profile and site origin, is not available on other devices, and can be removed when the user clears site data. Do not upload the user's music to a server.
- Serve the local static app over HTTP during development so it uses a stable origin and IndexedDB behaves consistently.

### Alternatives considered

- **Save serialized metadata to `localStorage`:** not selected because it cannot store full audio files efficiently and has small quotas.
- **Upload files to Vercel or write them from a Function:** not selected because the current deployment is static, Vercel Function payloads are limited, and function disk writes are not persistent.
- **Use cloud object storage:** deferred because it needs a backend or direct-upload setup, introduces account/access and quota questions, and the project instructions require confirming a free plan with no credit card first.

### Tradeoffs / consequences

- The library now persists across browser restarts on one device without a backend or subscription. The browser controls available capacity; a large library can hit quota, and the app reports save failures rather than claiming data was saved.
- Data is not a cloud backup. A browser profile reset, site-data deletion, or storage eviction can remove it. The browser's persistent-storage request may be denied.
- A future cross-device library still needs an approved hosted persistence design and likely authentication. Vercel static hosting alone cannot provide this.

### Open questions

- Should a future iteration provide export/import backup files for moving the local library?
- If cross-device sync becomes necessary, which free storage option and access-control model meet the project's no-credit-card constraint?

## 2026-12-07 — Keyboard playback shortcuts

### Context

Christopher asked for keyboard controls to seek and pause a selected song.

### Decisions

- Add J and L to seek backward and forward by 10 seconds, K to pause, and left/right arrows to seek by 5 seconds.
- Apply shortcuts to the song shown in the song-details dialog, a focused library or playlist queue row, or the currently playing song in that order. Clamp seeking at the start and known end of the audio.
- Ignore these keys while the user is typing into an input, textarea, select, or editable region, and when a modifier key is held. Show a short in-page hint.

### Alternatives considered

- **Make K toggle play/pause:** not selected because the request says K pauses; resuming remains available from the native audio controls.
- **Apply keyboard commands to a fixed global player:** not selected because the app uses each track's native audio element and the user may have a different song selected in the details view.

### Tradeoffs / consequences

- Seeking can fail until browser audio metadata is loaded; in that case the app reports that the user should wait for the audio to load.
- The shortcuts do not change the active playlist or start another song.

### Open questions

- None for this change.

### Follow-up — K toggles pause and resume

Christopher clarified that K should also resume the selected song. K now pauses active playback or calls `play()` for a paused selected song; a rejected playback request reports an error in the playback status. The page hint and README describe this as toggle pause/resume. This keeps the single K shortcut useful for both states while preserving the J/L and arrow seek behavior.

### Follow-up — Show shortcuts in the top-right header

Christopher asked to move the keyboard hint out of the playlist section. Place it at the top-right of the masthead and keep it hidden until a song is selected or playing. Update visibility when song details open, a song row receives focus, playback starts or ends, or the library rerenders after deletion. This makes the controls easy to find without tying them to playlists.

### Follow-up — Improve shortcut hint readability

Christopher asked to make the hint easier to read. Increase its font from 9px to 12px, use the normal muted text color instead of the faintest text color, and allow a wider header area so the larger labels wrap less often.

### Follow-up — Place the hint inside track details

Christopher asked to move the keybinds from the upper-right corner into track details. The hint is now rendered in the song details editor and is shown only while that dialog is open for a song still in the library. It remains visible while the selected song is paused so K can be used to resume it. The keyboard behavior itself is unchanged.

## 2026-12-10 — Shuffle the currently playing song's position

### Context

Christopher asked for playlist shuffle to randomize the currently playing song's queue position too. The previous shuffle kept that track pinned in its slot, which made the displayed queue only partly shuffled.

### Decisions

- Shuffle every track in the playlist, including the track currently playing from that playlist. If randomness leaves the current track in the same position, swap it with the next position to ensure it moves.
- Do not stop or restart the current audio. When the active playback belongs to the shuffled playlist, reset its remaining playback sequence to the shuffled order starting at the playing track's new position.
- Preserve the original add order for the Restore original order action.

### Alternatives considered

- **Keep the current track pinned:** not selected after Christopher requested that its position be shuffled too.
- **Restart playback at the first shuffled track:** not selected because the request was to move the playing song in the queue while it plays.
- **Retain already-played tracks before the current track in the active playback sequence:** not selected because this could replay tracks after the queue is shuffled; playback instead continues forward from the current track's new position.

### Tradeoffs / consequences

- Tracks that shuffle ahead of the current song are earlier in the displayed queue but are skipped for the current playback run. They can be played manually or on a later run.

### Open questions

- None for this change.

## 2026-12-10 — Play playlists directly from playlist cards

### Context

Christopher asked for a playlist play button that starts playback from the playlist's first song. The existing playlist detail view and playlist dialog already had Play playlist controls, but the playlist card itself only opened the playlist.

### Decisions

- Add a visible Play button to each playlist card so playback can start without opening the playlist view.
- Reuse `playPlaylist`, which starts the first song in the playlist's current queue order and continues through that order. Select that playlist in the interface when its Play button is used.
- Convert the card wrapper from a button into a labeled group containing separate select/open and Play buttons, avoiding invalid nested buttons and keeping each action independently keyboard accessible.

### Alternatives considered

- **Make clicking anywhere on a playlist card start playback:** not selected because the established card action opens the playlist cover and queue. A dedicated Play button preserves that behavior.
- **Add another playlist playback implementation:** not selected because the existing `playPlaylist` function already implements first-track playback and queue continuation.

### Tradeoffs / consequences

- The card now has two clear actions. Empty playlists still show a Play button, which reports that songs must be added before playback.

### Open questions

- None for this change.

## 2026-12-08 — Start playback from a queue position

### Context

Christopher asked to play a chosen song from the queue and continue from that song's queue position. The playlist queue already had a per-track play control, while the song details queue only selected a track for editing.

### Decisions

- Add an explicit play button to every track in the song details queue, preserving the existing track-selection button for editing.
- Start the clicked track and pass the remainder of the current queue, beginning at that index, as the playback sequence. Keep the originating playlist ID when the details queue came from a playlist so playback order changes remain associated with that playlist.
- Keep the playlist dialog's existing per-song play behavior, which already starts from the clicked track and follows the playlist's current order.

### Alternatives considered

- **Make clicking a queue title both select and play:** not selected because title clicks currently select a track for viewing/editing details. A dedicated play button keeps those actions distinct.
- **Always restart the entire queue at its first track:** not selected because the requested action should begin at the chosen track's queue position.

### Tradeoffs / consequences

- Playing from a song details queue advances through the remaining tracks in that queue; tracks before the selected position are skipped for that playback run.

### Open questions

- None for this change.

## 2026-11-19 — JKL Tunes proposal and content boundaries

### Context

Christopher Bennett proposed JKL Tunes as a personal music library: view tracks and playlists, add music, play tracks, and edit track details such as title, cover art, and playlist membership. Proposed additional features are importing a playlist from a streaming service and automatically identifying track metadata and cover art. The stated technical risk is playback incompatibility. The proposal also mentions using `yt-dlp` to populate the library from YouTube.

### Decisions

- Record JKL Tunes as the application name and Christopher Bennett as a group member; the group size still needs confirmation.
- Frame the intended use as organizing and playing music the user is authorized to use. This makes the project about a personal library rather than a way to bypass ads or payment for third-party recordings.
- Do not plan a YouTube audio downloader. `yt-dlp` could retrieve recordings without rights or in ways restricted by the source service. The project should not retrieve copyrighted audio absent explicit authorization and should respect service terms. Metadata lookup or links to authorized sources are safer possible directions for the advanced feature.
- Do not implement audio or image upload routes as currently described until the assignment conflict is resolved: its supplied requirements explicitly say “No file uploads.” The current route idea would receive files, so the proposal needs an instructor-approved adjustment or a design that uses permitted inputs.
- Use image URLs for cover art if the assignment's no-upload rule remains in force.
- Address playback failure by validating format and showing a clear error, then letting the user choose another authorized file. Searching the internet for a replacement copy is not an appropriate fallback without rights to retrieve it.

### Alternatives considered

- **Use `yt-dlp` to populate tracks from YouTube:** not selected because the idea does not establish authorization to download those recordings or compliance with YouTube's terms. This is also outside the assignment's stated no-file-upload model if downloaded files are uploaded to the app.
- **Keep the proposed file-receiving routes unchanged:** deferred because they conflict directly with the assignment's no-file-uploads constraint.
- **Replace a failed track with a copy found online:** not selected because availability online does not establish permission to download or redistribute it.

### Tradeoffs / consequences

- The intended private-library experience remains, but persistent server-side audio storage and upload-based import are not implementation decisions yet.
- The required Express route can be designed around validated metadata or another instructor-approved interaction, preserving the server requirement without prematurely violating the upload restriction.
- Playlist import should be scoped to permitted playlist metadata and authorized sources unless the instructor approves a different approach.

### Open questions

- Is Christopher the only group member? Which advanced feature(s) are assigned?
- Does the instructor allow user-selected audio to be played locally in the browser, even though server uploads are prohibited?
- What server interaction will satisfy the Express-route requirement while respecting the no-upload rule?
- Which streaming services and metadata sources, if any, are allowed for playlist import and cover lookup?
- What should the main screen sketch and exact minimum scope be?

## 2026-11-19 — Professor approval and hosting feasibility

### Context

Christopher clarified that the professor allows YouTube downloading and file uploads for this project, provided Vercel allows the implementation; localhost is an acceptable fallback. This resolves the course assignment's blanket no-upload restriction for this project, but hosting limits and the source platform's terms remain separate constraints.

### Decisions

- Treat professor approval as permission under the course rules to explore uploads; it does not grant rights to third-party recordings or override YouTube's terms.
- Do not use `yt-dlp` to download arbitrary YouTube music. YouTube's Terms restrict downloading content except when the service authorizes it or the relevant permissions exist. Restrict any downloader experiment to content for which both platform terms and rights-holder authorization permit downloading.
- Do not route normal audio uploads through a Vercel Function. Vercel currently documents a 4.5 MB maximum request and response payload. For larger uploads, use direct client uploads to Blob or another storage service, after verifying free-tier quotas and payment requirements.
- Do not use a Vercel Function's local filesystem as the music library: it is not persistent. Hosted persistence requires a storage product. If the project must avoid external storage, localhost is the practical option for full-size uploads and persistent local files, but it will not by itself satisfy the assignment's public deployment requirement.
- Keep the deployment decision open until a small Vercel upload proof of concept confirms actual size, persistence, free-tier, and deployment behavior. Consider a public Vercel demo with a clear size cap only if it still demonstrates the required core use case; otherwise retain a compliant public demo alongside localhost development.

### Alternatives considered

- **Upload audio through the Express Function body:** not selected for normal music files because requests and responses are capped at 4.5 MB.
- **Write uploaded files to the Vercel Function's local disk:** not selected because writes are temporary and do not provide a persistent library.
- **Run the entire app only on localhost:** retained as a fallback for file handling, but insufficient by itself as the assignment's final deliverable because it requires a public URL.
- **Use `yt-dlp` for all YouTube URLs:** not selected because professor approval does not settle YouTube terms or rights-holder authorization.

### Tradeoffs / consequences

- Hosted uploads are possible with a direct-to-object-storage design, but introduce storage setup, access control, quota, and possible cost concerns.
- Localhost simplifies audio storage and experimentation but reduces access to the app and does not meet the public deployment requirement alone.
- The downloader feature needs a rights/terms-compliant source scope, which may substantially narrow its inputs.

### Open questions

- Can Vercel Blob or another storage service meet the project's size needs within a free plan without a credit card?
- What maximum audio file size and allowed formats should the app support?
- Will downloads be limited to the user's own content or other content with explicit authorization?
- Can Vercel-hosted metadata and playback links to locally stored audio demonstrate the required public app use case, or is another public storage approach needed?
