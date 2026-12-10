const input = document.querySelector("#audio-file");
const dropZone = document.querySelector("#drop-zone");
const songList = document.querySelector("#song-list");
const songEmpty = document.querySelector("#song-empty");
const songCount = document.querySelector("#song-count");
const uploadStatus = document.querySelector("#upload-status");
const playlistList = document.querySelector("#playlist-list");
const playlistDetail = document.querySelector("#playlist-detail");
const selectedPlaylistName = document.querySelector("#selected-playlist-name");
const playlistStatus = document.querySelector("#playlist-status");
const playlistTrackList = document.querySelector("#playlist-track-list");
const shuffleButton = document.querySelector("#shuffle-playlist");
const restoreButton = document.querySelector("#restore-order");
const playPlaylistButton = document.querySelector("#play-playlist");
const deletePlaylistButton = document.querySelector("#delete-playlist");
const playlistDialog = document.querySelector("#playlist-dialog");
const playlistDialogTitle = document.querySelector("#playlist-dialog-title");
const closePlaylistDialogButton = document.querySelector("#close-playlist-dialog");
const playlistCoverDrop = document.querySelector("#playlist-cover-drop");
const playlistCoverInput = document.querySelector("#playlist-cover-file");
const playlistCoverImage = document.querySelector("#playlist-cover-image");
const playlistCoverPlaceholder = document.querySelector("#playlist-cover-placeholder");
const playlistQueueList = document.querySelector("#playlist-queue-list");
const playlistQueueCount = document.querySelector("#playlist-queue-count");
const playlistQueueStatus = document.querySelector("#playlist-queue-status");
const playlistDialogPlayButton = document.querySelector("#playlist-dialog-play");
const playlistDialogShuffleButton = document.querySelector("#playlist-dialog-shuffle");
const playlistDialogRestoreButton = document.querySelector("#playlist-dialog-restore");
const playlistDialogDeleteButton = document.querySelector("#playlist-dialog-delete");
const playbackStatus = document.querySelector("#playback-status");
const keyboardShortcuts = document.querySelector("#keyboard-shortcuts");
const addPlaylistButton = document.querySelector("#add-playlist");
const themeToggle = document.querySelector("#theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');
const songDialog = document.querySelector("#song-dialog");
const dialogSongTitle = document.querySelector("#dialog-song-title");
const closeSongDialog = document.querySelector("#close-song-dialog");
const coverDrop = document.querySelector("#cover-drop");
const coverFileInput = document.querySelector("#cover-file");
const coverImage = document.querySelector("#cover-image");
const coverPlaceholder = document.querySelector("#cover-placeholder");
const songAlbumInput = document.querySelector("#song-album");
const songArtistInput = document.querySelector("#song-artist");
const songYearInput = document.querySelector("#song-year");
const detailFeedback = document.querySelector("#detail-feedback");
const queueList = document.querySelector("#queue-list");
const queueCount = document.querySelector("#queue-count");
let activeDetailSongId = null;
let activeQueueSongIds = [];
let activeQueuePlaylistId = null;

function applyTheme(theme, save = true) {
  document.documentElement.dataset.theme = theme;
  themeToggle.checked = theme === "dark";
  themeColor.content = theme === "dark" ? "#10121b" : "#f3f4f8";
  if (save) {
    try {
      localStorage.setItem("jkltunes-theme", theme);
    } catch {
      // The visual theme still works if browser storage is unavailable.
    }
  }
}

try {
  const savedTheme = localStorage.getItem("jkltunes-theme");
  if (savedTheme === "light" || savedTheme === "dark") applyTheme(savedTheme, false);
} catch {
  // Keep the default dark theme if browser storage is unavailable.
}

themeToggle.addEventListener("change", () => applyTheme(themeToggle.checked ? "dark" : "light"));

const defaultPlaylists = [
  { id: "favorites", name: "Favorites", icon: "♥", tone: "rose", originalOrder: [], order: [] },
  { id: "late-night", name: "Late Night", icon: "☾", tone: "violet", originalOrder: [], order: [] },
  { id: "good-energy", name: "Good Energy", icon: "✳", tone: "teal", originalOrder: [], order: [] },
];
let playlists = [];
let songs = [];
let selectedPlaylistId = null;
let activePlayback = null;
let draggedPlaylistSongId = null;

const libraryDatabase = new Promise((resolve, reject) => {
  if (!("indexedDB" in window)) {
    reject(new Error("This browser does not support local music storage."));
    return;
  }
  const request = indexedDB.open("jkl-tunes-library", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("library");
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error || new Error("Could not open local music storage."));
});
let saveChain = Promise.resolve();

async function loadLibraryState() {
  const database = await libraryDatabase;
  const state = await new Promise((resolve, reject) => {
    const transaction = database.transaction("library", "readonly");
    const request = transaction.objectStore("library").get("state");
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error || new Error("Could not read the saved library."));
  });
  if (!state) {
    playlists = defaultPlaylists.map((playlist) => ({ ...playlist }));
    songs = [];
    return;
  }
  playlists = state.playlists.map((playlist) => ({
    ...playlist,
    coverUrl: playlist.coverBlob ? URL.createObjectURL(playlist.coverBlob) : null,
  }));
  songs = state.songs.map((song) => ({
    ...song,
    url: URL.createObjectURL(song.file),
    coverUrl: song.coverBlob ? URL.createObjectURL(song.coverBlob) : null,
  }));
}

function saveLibraryState() {
  const snapshot = {
    playlists: playlists.map(({ coverUrl, ...playlist }) => ({ ...playlist, coverBlob: playlist.coverBlob || null })),
    songs: songs.map(({ url, coverUrl, ...song }) => ({ ...song, coverBlob: song.coverBlob || null })),
  };
  saveChain = saveChain.then(async () => {
    const database = await libraryDatabase;
    await new Promise((resolve, reject) => {
      const transaction = database.transaction("library", "readwrite");
      transaction.objectStore("library").put(snapshot, "state");
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error("Could not save the library."));
      transaction.onabort = () => reject(transaction.error || new Error("Saving the library was interrupted."));
    });
  }).catch((error) => {
    setStatus(`Could not save changes on this device: ${error.message}`, true);
  });
  return saveChain;
}

function setStatus(message, isError = false) {
  uploadStatus.textContent = message;
  uploadStatus.classList.toggle("error", isError);
}

function renderPlaylists() {
  playlistList.replaceChildren();

  playlists.forEach((playlist) => {
    const card = document.createElement("article");
    card.className = "playlist-card";
    card.setAttribute("role", "group");
    card.classList.toggle("is-selected", playlist.id === selectedPlaylistId);
    card.setAttribute("aria-label", `${playlist.name} playlist`);
    const select = document.createElement("button");
    select.type = "button";
    select.className = "playlist-card-select";
    select.setAttribute("aria-pressed", String(playlist.id === selectedPlaylistId));
    select.innerHTML = `<span class="playlist-art ${playlist.tone}" aria-hidden="true"></span>
      <span><span class="playlist-name"></span><span class="playlist-count"></span></span>
      <span class="playlist-total" aria-hidden="true">♫</span>`;
    const art = select.querySelector(".playlist-art");
    if (playlist.coverUrl) {
      const cover = document.createElement("img");
      cover.src = playlist.coverUrl;
      cover.alt = "";
      art.append(cover);
    } else {
      art.textContent = playlist.icon;
    }
    select.querySelector(".playlist-name").textContent = playlist.name;
    const count = playlist.order.length;
    select.querySelector(".playlist-count").textContent = `${count} ${count === 1 ? "track" : "tracks"}`;
    select.addEventListener("click", () => {
      selectedPlaylistId = playlist.id;
      playlistStatus.textContent = "Original order follows when tracks were added.";
      playlistQueueStatus.textContent = "Drag a song to rearrange the queue.";
      renderPlaylists();
      renderPlaylistDialog();
      if (!playlistDialog.open) playlistDialog.showModal();
    });
    const play = document.createElement("button");
    play.type = "button";
    play.className = "playlist-card-play playlist-track-play";
    play.textContent = "▶ Play";
    play.title = `Play ${playlist.name} from the first song`;
    play.setAttribute("aria-label", `Play ${playlist.name} from the first song`);
    play.addEventListener("click", () => {
      selectedPlaylistId = playlist.id;
      renderPlaylists();
      playPlaylist(playlist.id);
    });
    card.append(select, play);
    playlistList.append(card);
  });

  if (selectedPlaylistId) renderPlaylistDetail();
}

function renderPlaylistDetail() {
  const playlist = playlists.find((item) => item.id === selectedPlaylistId);
  playlistDetail.hidden = !playlist;
  if (!playlist) return;

  selectedPlaylistName.textContent = playlist.name;
  playlistTrackList.replaceChildren();
  if (playlist.order.length === 0) {
    const empty = document.createElement("li");
    empty.className = "playlist-empty";
    empty.textContent = "No songs here yet. Add an MP3, then choose this playlist from its song menu.";
    playlistTrackList.append(empty);
    return;
  }

  playlist.order.forEach((songId, index) => {
    const song = songs.find((item) => item.id === songId);
    if (!song) return;
    const row = document.createElement("li");
    row.className = "playlist-track";

    const name = document.createElement("button");
    name.type = "button";
    name.className = "playlist-track-name";
    name.textContent = song.name;
    name.addEventListener("click", () => openSongDetails(song, playlist.id));

    const playButton = document.createElement("button");
    playButton.type = "button";
    playButton.className = "playlist-track-play";
    playButton.textContent = "▶";
    playButton.setAttribute("aria-label", `Play ${song.name}`);
    playButton.addEventListener("click", () => startPlayback(song.id, playlist.id));

    const up = document.createElement("button");
    up.type = "button";
    up.className = "track-move";
    up.textContent = "↑";
    up.disabled = index === 0;
    up.setAttribute("aria-label", `Move ${song.name} up`);
    up.addEventListener("click", () => moveTrack(playlist, index, -1));

    const down = document.createElement("button");
    down.type = "button";
    down.className = "track-move";
    down.textContent = "↓";
    down.disabled = index === playlist.order.length - 1;
    down.setAttribute("aria-label", `Move ${song.name} down`);
    down.addEventListener("click", () => moveTrack(playlist, index, 1));

    row.append(name, playButton, up, down);
    playlistTrackList.append(row);
  });
}

function moveTrack(playlist, index, offset) {
  const nextIndex = index + offset;
  if (nextIndex < 0 || nextIndex >= playlist.order.length) return;
  [playlist.order[index], playlist.order[nextIndex]] = [playlist.order[nextIndex], playlist.order[index]];
  syncPlaybackQueue(playlist);
  playlistStatus.textContent = "Playlist order updated. Original add order is saved.";
  renderPlaylistDetail();
  renderPlaylistDialog();
  saveLibraryState();
}

function shufflePlaylist() {
  const playlist = playlists.find((item) => item.id === selectedPlaylistId);
  if (!playlist || playlist.order.length < 2) {
    playlistStatus.textContent = "Add at least two songs to shuffle this playlist.";
    playlistQueueStatus.textContent = playlistStatus.textContent;
    return;
  }

  const currentSongId = activePlayback?.playlistId === playlist.id && playlist.order.includes(activePlayback.songId)
    ? activePlayback.songId : null;
  const currentIndex = currentSongId ? playlist.order.indexOf(currentSongId) : -1;
  const shuffled = [...playlist.order];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  if (shuffled.every((id, index) => id === playlist.order[index])) {
    shuffled.push(shuffled.shift());
  }
  if (currentSongId && shuffled.indexOf(currentSongId) === currentIndex) {
    const nextIndex = (currentIndex + 1) % shuffled.length;
    [shuffled[currentIndex], shuffled[nextIndex]] = [shuffled[nextIndex], shuffled[currentIndex]];
  }
  playlist.order = shuffled;
  if (activePlayback?.playlistId === playlist.id && currentSongId) {
    activePlayback.queueIds = shuffled.slice(shuffled.indexOf(currentSongId));
  }
  playlistStatus.textContent = currentSongId
    ? "Shuffled the queue. The playing song moved to a new position and will continue from there."
    : "Shuffled the queue. Original add order is saved.";
  playlistQueueStatus.textContent = playlistStatus.textContent;
  renderPlaylistDetail();
  renderPlaylistDialog();
  saveLibraryState();
}

function restoreOriginalOrder() {
  const playlist = playlists.find((item) => item.id === selectedPlaylistId);
  if (!playlist) return;
  playlist.order = [...playlist.originalOrder];
  syncPlaybackQueue(playlist);
  playlistStatus.textContent = "Restored the original add order.";
  playlistQueueStatus.textContent = playlistStatus.textContent;
  renderPlaylistDetail();
  renderPlaylistDialog();
  saveLibraryState();
}

function syncPlaybackQueue(playlist) {
  if (!activePlayback || activePlayback.playlistId !== playlist.id) return;
  const currentQueueIndex = activePlayback.queueIds.indexOf(activePlayback.songId);
  const alreadyPlayed = currentQueueIndex >= 0 ? activePlayback.queueIds.slice(0, currentQueueIndex) : [];
  const playlistIndex = playlist.order.indexOf(activePlayback.songId);
  const upcoming = playlistIndex >= 0 ? playlist.order.slice(playlistIndex) : [];
  activePlayback.queueIds = [...alreadyPlayed, ...upcoming];
}

function updatePlaylistQueuePlaying(songId) {
  playlistQueueList.querySelectorAll(".playlist-queue-item").forEach((row) => {
    row.setAttribute("aria-current", String(row.dataset.songId === songId));
  });
}

function savePlaylistQueueOrder(playlist, order) {
  if (order.length !== playlist.order.length || new Set(order).size !== playlist.order.length) return;
  playlist.order = order;
  syncPlaybackQueue(playlist);
  playlistStatus.textContent = "Queue order updated. Original add order is saved.";
  playlistQueueStatus.textContent = playlistStatus.textContent;
  renderPlaylistDetail();
  renderPlaylistDialog();
  saveLibraryState();
}

function renderPlaylistDialog() {
  const playlist = playlists.find((item) => item.id === selectedPlaylistId);
  if (!playlist) return;
  playlistDialogTitle.textContent = playlist.name;
  playlistCoverImage.hidden = !playlist.coverUrl;
  playlistCoverPlaceholder.hidden = Boolean(playlist.coverUrl);
  if (playlist.coverUrl) {
    playlistCoverImage.src = playlist.coverUrl;
    playlistCoverImage.alt = `Cover art for ${playlist.name}`;
  } else {
    playlistCoverImage.removeAttribute("src");
    playlistCoverImage.alt = "";
  }

  playlistQueueList.replaceChildren();
  playlistQueueCount.textContent = `${playlist.order.length} ${playlist.order.length === 1 ? "song" : "songs"}`;
  if (playlist.order.length === 0) {
    const empty = document.createElement("li");
    empty.className = "playlist-queue-empty";
    empty.textContent = "This playlist has no songs yet.";
    playlistQueueList.append(empty);
    return;
  }

  playlist.order.forEach((songId, index) => {
    const song = songs.find((item) => item.id === songId);
    if (!song) return;
    const row = document.createElement("li");
    row.className = "playlist-queue-item";
    row.dataset.songId = song.id;
    row.draggable = true;
    row.setAttribute("aria-current", String(activePlayback?.songId === song.id));

    const grip = document.createElement("span");
    grip.className = "queue-drag-grip";
    grip.textContent = "⠿";
    grip.setAttribute("aria-hidden", "true");

    const title = document.createElement("span");
    title.className = "playlist-queue-title";
    title.textContent = song.name;

    const play = document.createElement("button");
    play.type = "button";
    play.className = "playlist-track-play";
    play.textContent = "▶";
    play.setAttribute("aria-label", `Play ${song.name}`);
    play.addEventListener("click", () => startPlayback(song.id, playlist.id));

    const up = document.createElement("button");
    up.type = "button";
    up.className = "track-move";
    up.textContent = "↑";
    up.disabled = index === 0;
    up.setAttribute("aria-label", `Move ${song.name} up`);
    up.addEventListener("click", () => movePlaylistQueueItem(playlist, song.id, -1));

    const down = document.createElement("button");
    down.type = "button";
    down.className = "track-move";
    down.textContent = "↓";
    down.disabled = index === playlist.order.length - 1;
    down.setAttribute("aria-label", `Move ${song.name} down`);
    down.addEventListener("click", () => movePlaylistQueueItem(playlist, song.id, 1));

    row.append(grip, title, play, up, down);
    row.addEventListener("dragstart", (event) => {
      draggedPlaylistSongId = song.id;
      row.classList.add("is-dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", song.id);
    });
    row.addEventListener("dragend", () => {
      row.classList.remove("is-dragging");
      if (draggedPlaylistSongId) {
        draggedPlaylistSongId = null;
        renderPlaylistDialog();
      }
    });
    playlistQueueList.append(row);
  });
}

function movePlaylistQueueItem(playlist, songId, offset) {
  const index = playlist.order.indexOf(songId);
  const nextIndex = index + offset;
  if (index < 0 || nextIndex < 0 || nextIndex >= playlist.order.length) return;
  const order = [...playlist.order];
  [order[index], order[nextIndex]] = [order[nextIndex], order[index]];
  savePlaylistQueueOrder(playlist, order);
}

function setPlaylistCover(file) {
  if (!file) return;
  const supportedType = ["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type);
  const supportedName = /\.(png|jpe?g|webp|gif)$/i.test(file.name);
  if (!supportedType && !supportedName) {
    playlistQueueStatus.textContent = "Choose a PNG, JPG, WebP, or GIF image for the playlist cover.";
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    playlistQueueStatus.textContent = "Choose a playlist cover smaller than 8 MB.";
    return;
  }
  const playlist = playlists.find((item) => item.id === selectedPlaylistId);
  if (!playlist) return;
  if (playlist.coverUrl) URL.revokeObjectURL(playlist.coverUrl);
  playlist.coverUrl = URL.createObjectURL(file);
  playlist.coverBlob = file;
  playlistQueueStatus.textContent = "Playlist cover saved on this device.";
  renderPlaylists();
  renderPlaylistDialog();
  saveLibraryState();
  playlistCoverInput.value = "";
}

function formatSize(bytes) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function playPlaylist(playlistId) {
  const playlist = playlists.find((item) => item.id === playlistId);
  if (!playlist || playlist.order.length === 0) {
    playbackStatus.textContent = "Add songs to this playlist before playing it.";
    return;
  }
  startPlayback(playlist.order[0], playlist.id);
}

function deletePlaylist(playlistId) {
  const playlistIndex = playlists.findIndex((item) => item.id === playlistId);
  if (playlistIndex < 0) return;
  const playlist = playlists[playlistIndex];
  const dialogWasOpen = playlistDialog.open;
  if (dialogWasOpen) playlistDialog.close();
  if (!window.confirm(`Delete the playlist “${playlist.name}”? The songs will stay in your library.`)) {
    if (dialogWasOpen) {
      renderPlaylistDialog();
      playlistDialog.showModal();
    }
    return;
  }

  if (activePlayback?.playlistId === playlist.id) {
    const activeAudio = Array.from(songList.querySelectorAll("audio.song-audio"))
      .find((audio) => audio.closest(".song-item")?.dataset.songId === activePlayback.songId);
    activeAudio?.pause();
    if (activeAudio?.readyState > 0) activeAudio.currentTime = 0;
    activePlayback = null;
    playbackStatus.textContent = `Stopped playback because ${playlist.name} was deleted.`;
    updatePlaylistQueuePlaying(null);
  }

  songs.forEach((song) => {
    song.playlistIds = song.playlistIds.filter((id) => id !== playlist.id);
  });
  if (playlist.coverUrl) URL.revokeObjectURL(playlist.coverUrl);
  playlists.splice(playlistIndex, 1);
  selectedPlaylistId = null;
  if (playlistDialog.open) playlistDialog.close();
  renderSongs();
  renderPlaylists();
  saveLibraryState();
}

async function startPlayback(songId, playlistId = null, queueIds = null) {
  const song = songs.find((item) => item.id === songId);
  const audio = Array.from(songList.querySelectorAll("audio.song-audio"))
    .find((item) => item.closest(".song-item")?.dataset.songId === songId);
  if (!song || !audio) return;

  const playlist = playlists.find((item) => item.id === playlistId && item.order.includes(songId));
  let playbackQueue = queueIds ? [...queueIds] : playlist
    ? playlist.order.slice(playlist.order.indexOf(songId))
    : [songId];
  if (playbackQueue.length === 0) playbackQueue = [songId];

  document.querySelectorAll("audio.song-audio").forEach((otherAudio) => {
    otherAudio.pause();
    if (otherAudio !== audio && otherAudio.readyState > 0) otherAudio.currentTime = 0;
  });
  audio.pause();
  if (audio.readyState > 0) audio.currentTime = 0;
  activePlayback = { songId, playlistId: playlist?.id ?? null, queueIds: playbackQueue };
  updateKeyboardShortcutVisibility();
  updatePlaylistQueuePlaying(songId);
  playbackStatus.textContent = `Playing ${song.name}.`;
  try {
    await audio.play();
  } catch {
    if (activePlayback?.songId === songId) activePlayback = null;
    playbackStatus.textContent = `Could not play ${song.name}. Check that the MP3 is supported and try again.`;
  }
}

function advancePlayback(songId) {
  if (!activePlayback || activePlayback.songId !== songId) return;
  const playback = activePlayback;
  let nextIndex = playback.queueIds.indexOf(songId) + 1;
  while (nextIndex < playback.queueIds.length && !songs.some((song) => song.id === playback.queueIds[nextIndex])) {
    nextIndex += 1;
  }
  const nextSongId = playback.queueIds[nextIndex];
  if (nextSongId) {
    startPlayback(nextSongId, playback.playlistId, playback.queueIds);
  } else {
    activePlayback = null;
    updateKeyboardShortcutVisibility();
    updatePlaylistQueuePlaying(null);
    playbackStatus.textContent = "Playback finished.";
  }
}

function getKeyboardTargetSongId() {
  if (songDialog.open && activeDetailSongId) return activeDetailSongId;
  const focusedQueueRow = document.activeElement?.closest?.(".song-item, .playlist-queue-item");
  if (focusedQueueRow?.dataset.songId) return focusedQueueRow.dataset.songId;
  return activePlayback?.songId ?? null;
}

function updateKeyboardShortcutVisibility() {
  keyboardShortcuts.hidden = !songDialog.open
    || !songs.some((song) => song.id === activeDetailSongId);
}

document.addEventListener("focusin", updateKeyboardShortcutVisibility);
document.addEventListener("focusout", () => queueMicrotask(updateKeyboardShortcutVisibility));

document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return;
  const target = event.target;
  if (target instanceof Element && (target.isContentEditable || target.closest("input, textarea, select"))) return;

  const key = event.key.toLowerCase();
  const seekByKey = { j: -10, l: 10, arrowleft: -5, arrowright: 5 };
  if (key !== "k" && !Object.hasOwn(seekByKey, key)) return;

  const songId = getKeyboardTargetSongId();
  const song = songs.find((item) => item.id === songId);
  const audio = song && Array.from(songList.querySelectorAll("audio.song-audio"))
    .find((item) => item.closest(".song-item")?.dataset.songId === song.id);
  if (!song || !audio) return;

  if (key === "k") {
    if (audio.paused) {
      audio.play().then(() => {
        playbackStatus.textContent = `Playing ${song.name}.`;
      }).catch(() => {
        playbackStatus.textContent = `Could not resume ${song.name}. Check that the audio is available.`;
      });
    } else {
      audio.pause();
      playbackStatus.textContent = `Paused ${song.name}.`;
    }
    event.preventDefault();
    return;
  }

  try {
    const seconds = seekByKey[key];
    const duration = Number.isFinite(audio.duration) ? audio.duration : Infinity;
    audio.currentTime = Math.max(0, Math.min(duration, audio.currentTime + seconds));
    const direction = seconds < 0 ? "Rewound" : "Fast forwarded";
    playbackStatus.textContent = `${direction} ${song.name} to ${Math.floor(audio.currentTime)} seconds.`;
    event.preventDefault();
  } catch {
    playbackStatus.textContent = `Could not seek ${song.name} yet. Wait for the audio to load.`;
  }
});

function renderSongs() {
  songList.replaceChildren();
  songEmpty.hidden = songs.length > 0;
  if (songs.length === 0) songList.append(songEmpty);

  songs.forEach((song) => {
    const songPlaylists = playlists.filter((item) => song.playlistIds.includes(item.id));
    const item = document.createElement("article");
    item.className = "song-item";
    item.dataset.songId = song.id;
    item.innerHTML = `<span class="song-art" aria-hidden="true">♫</span>
      <span class="song-copy"><button class="song-name song-title" type="button"></button><span class="song-meta"></span></span>
      <div class="song-actions"><button class="song-playlist-toggle" type="button" aria-expanded="false"></button>
      <button class="song-remove" type="button" aria-label="Remove song">×</button><div class="song-playlist-menu" hidden></div></div>
      <audio class="song-audio" controls preload="metadata"></audio>`;
    item.querySelector(".song-name").textContent = song.name;
    item.querySelector(".song-title").addEventListener("click", () => openSongDetails(song));
    if (song.coverUrl) {
      const cover = document.createElement("img");
      cover.src = song.coverUrl;
      cover.alt = "";
      item.querySelector(".song-art").replaceChildren(cover);
    }
    const playlistNames = songPlaylists.map((item) => item.name);
    item.querySelector(".song-meta").textContent = `${playlistNames.length ? playlistNames.join(", ") : "Not in a playlist"} · ${formatSize(song.file.size)}`;
    const audio = item.querySelector("audio");
    audio.src = song.url;
    audio.addEventListener("play", () => {
      document.querySelectorAll("audio.song-audio").forEach((otherAudio) => {
        if (otherAudio !== audio) otherAudio.pause();
      });
      if (!activePlayback || activePlayback.songId !== song.id) {
        activePlayback = { songId: song.id, playlistId: null, queueIds: [song.id] };
      }
      updateKeyboardShortcutVisibility();
      updatePlaylistQueuePlaying(song.id);
      playbackStatus.textContent = `Playing ${song.name}.`;
    });
    audio.addEventListener("ended", () => advancePlayback(song.id));
    audio.addEventListener("error", () => {
      if (activePlayback?.songId === song.id) {
        playbackStatus.textContent = `Could not play ${song.name}. Check that the MP3 is supported.`;
      }
    });

    const toggle = item.querySelector(".song-playlist-toggle");
    const menu = item.querySelector(".song-playlist-menu");
    menu.id = `playlist-menu-${song.id}`;
    menu.setAttribute("role", "group");
    menu.setAttribute("aria-label", `Choose playlists for ${song.name}`);
    toggle.setAttribute("aria-controls", menu.id);
    toggle.textContent = "Playlists ▾";
    toggle.setAttribute("aria-label", `Choose playlists for ${song.name}`);
    toggle.addEventListener("click", () => {
      const shouldOpen = menu.hidden;
      document.querySelectorAll(".song-playlist-menu").forEach((openMenu) => {
        openMenu.hidden = true;
        openMenu.parentElement.querySelector(".song-playlist-toggle").setAttribute("aria-expanded", "false");
      });
      if (!shouldOpen) return;
      menu.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
    });

    playlists.forEach((option) => {
      const choice = document.createElement("button");
      choice.type = "button";
      choice.dataset.playlistId = option.id;
      const isSelected = song.playlistIds.includes(option.id);
      choice.textContent = `${option.name}${isSelected ? " ✓" : ""}`;
      choice.setAttribute("aria-pressed", String(isSelected));
      choice.addEventListener("click", () => toggleSongPlaylist(song, option.id));
      menu.append(choice);
    });
    menu.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      menu.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    });

    item.querySelector(".song-remove").addEventListener("click", () => {
      if (activePlayback?.songId === song.id) {
        audio.pause();
        activePlayback = null;
        updatePlaylistQueuePlaying(null);
        playbackStatus.textContent = "The playing song was removed.";
      } else if (activePlayback) {
        activePlayback.queueIds = activePlayback.queueIds.filter((id) => id !== song.id);
      }
      URL.revokeObjectURL(song.url);
      if (song.coverUrl) URL.revokeObjectURL(song.coverUrl);
      songs.splice(songs.indexOf(song), 1);
      playlists.forEach((item) => {
        item.order = item.order.filter((id) => id !== song.id);
        item.originalOrder = item.originalOrder.filter((id) => id !== song.id);
      });
      renderSongs();
      renderPlaylists();
      saveLibraryState();
      setStatus("Removed from this device.");
    });
    songList.append(item);
  });

  songCount.textContent = `${songs.length} ${songs.length === 1 ? "track" : "tracks"}`;
  updateKeyboardShortcutVisibility();
}

function toggleSongPlaylist(song, playlistId) {
  const target = playlists.find((item) => item.id === playlistId);
  if (!target) return;

  const playlistIndex = song.playlistIds.indexOf(playlistId);
  if (playlistIndex >= 0) {
    song.playlistIds.splice(playlistIndex, 1);
    removeSongFromPlaylist(song, playlistId);
    setStatus(`Removed ${song.name} from ${target.name}.`);
  } else {
    song.playlistIds.push(playlistId);
    target.originalOrder.push(song.id);
    target.order.push(song.id);
    setStatus(`Added ${song.name} to ${target.name}.`);
  }

  renderSongs();
  renderPlaylists();
  saveLibraryState();
  const updatedItem = Array.from(songList.querySelectorAll(".song-item")).find((item) => item.dataset.songId === song.id);
  if (updatedItem) {
    const updatedMenu = updatedItem.querySelector(".song-playlist-menu");
    updatedMenu.hidden = false;
    updatedItem.querySelector(".song-playlist-toggle").setAttribute("aria-expanded", "true");
    updatedMenu.querySelector(`[data-playlist-id="${playlistId}"]`)?.focus();
  }
}

function removeSongFromPlaylist(song, playlistId) {
  const playlist = playlists.find((item) => item.id === playlistId);
  if (!playlist) return;
  playlist.order = playlist.order.filter((id) => id !== song.id);
  playlist.originalOrder = playlist.originalOrder.filter((id) => id !== song.id);
}

function openSongDetails(song, playlistId = null) {
  const queuePlaylistId = playlistId && song.playlistIds.includes(playlistId)
    ? playlistId
    : song.playlistIds.includes(selectedPlaylistId) ? selectedPlaylistId : song.playlistIds[0];
  const queuePlaylist = playlists.find((item) => item.id === queuePlaylistId);
  activeQueuePlaylistId = queuePlaylist?.id ?? null;
  activeQueueSongIds = queuePlaylist ? [...queuePlaylist.order] : songs.map((item) => item.id);
  if (!activeQueueSongIds.includes(song.id)) activeQueueSongIds.unshift(song.id);
  activeDetailSongId = song.id;
  detailFeedback.textContent = "Details are saved on this device as you type.";
  renderSongDetails();
  if (!songDialog.open) songDialog.showModal();
  updateKeyboardShortcutVisibility();
}

function renderSongDetails() {
  const song = songs.find((item) => item.id === activeDetailSongId);
  if (!song) return;

  dialogSongTitle.textContent = song.name;
  songAlbumInput.value = song.album ?? "";
  songArtistInput.value = song.artist ?? "";
  songYearInput.value = song.year ?? "";
  coverImage.hidden = !song.coverUrl;
  coverPlaceholder.hidden = Boolean(song.coverUrl);
  if (song.coverUrl) {
    coverImage.src = song.coverUrl;
    coverImage.alt = `Album cover for ${song.name}`;
  } else {
    coverImage.removeAttribute("src");
    coverImage.alt = "";
  }

  const queueSongs = activeQueueSongIds.map((id) => songs.find((item) => item.id === id)).filter(Boolean);
  queueList.replaceChildren();
  queueCount.textContent = `${queueSongs.length} ${queueSongs.length === 1 ? "song" : "songs"}`;
  queueSongs.forEach((queueSong) => {
    const row = document.createElement("li");
    row.className = "queue-row";
    const selectSong = document.createElement("button");
    selectSong.type = "button";
    selectSong.className = "queue-song";
    selectSong.setAttribute("aria-current", String(queueSong.id === activeDetailSongId));
    selectSong.textContent = queueSong.name;
    selectSong.addEventListener("click", () => {
      activeDetailSongId = queueSong.id;
      detailFeedback.textContent = "Details are saved on this device as you type.";
      renderSongDetails();
    });

    const playSong = document.createElement("button");
    playSong.type = "button";
    playSong.className = "queue-play playlist-track-play";
    playSong.textContent = "▶";
    playSong.setAttribute("aria-label", `Play ${queueSong.name} from this point in the queue`);
    playSong.addEventListener("click", () => {
      const queuePosition = activeQueueSongIds.indexOf(queueSong.id);
      if (queuePosition < 0) return;
      activeDetailSongId = queueSong.id;
      renderSongDetails();
      startPlayback(
        queueSong.id,
        activeQueuePlaylistId,
        activeQueueSongIds.slice(queuePosition),
      );
    });

    row.append(selectSong, playSong);
    queueList.append(row);
  });
}

function updateSongMetadata(field, value) {
  const song = songs.find((item) => item.id === activeDetailSongId);
  if (!song) return;
  song[field] = value;
  saveLibraryState();
}

function setSongCover(file) {
  if (!file) return;
  const supportedType = ["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type);
  const supportedName = /\.(png|jpe?g|webp|gif)$/i.test(file.name);
  if (!supportedType && !supportedName) {
    detailFeedback.textContent = "Choose a PNG, JPG, WebP, or GIF image for the album cover.";
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    detailFeedback.textContent = "Choose an image smaller than 8 MB.";
    return;
  }
  const song = songs.find((item) => item.id === activeDetailSongId);
  if (!song) return;
  if (song.coverUrl) URL.revokeObjectURL(song.coverUrl);
  song.coverUrl = URL.createObjectURL(file);
  song.coverBlob = file;
  detailFeedback.textContent = "Album cover saved on this device.";
  renderSongDetails();
  renderSongs();
  saveLibraryState();
  coverFileInput.value = "";
}

songAlbumInput.addEventListener("input", () => updateSongMetadata("album", songAlbumInput.value));
songArtistInput.addEventListener("input", () => updateSongMetadata("artist", songArtistInput.value));
songYearInput.addEventListener("input", () => updateSongMetadata("year", songYearInput.value));
coverFileInput.addEventListener("change", () => setSongCover(coverFileInput.files[0]));
coverDrop.addEventListener("dragover", (event) => {
  event.preventDefault();
  coverDrop.classList.add("is-dragging");
});
coverDrop.addEventListener("dragleave", (event) => {
  if (!coverDrop.contains(event.relatedTarget)) coverDrop.classList.remove("is-dragging");
});
coverDrop.addEventListener("drop", (event) => {
  event.preventDefault();
  coverDrop.classList.remove("is-dragging");
  setSongCover(event.dataTransfer.files[0]);
});
playlistCoverInput.addEventListener("change", () => setPlaylistCover(playlistCoverInput.files[0]));
playlistCoverDrop.addEventListener("dragover", (event) => {
  event.preventDefault();
  playlistCoverDrop.classList.add("is-dragging");
});
playlistCoverDrop.addEventListener("dragleave", (event) => {
  if (!playlistCoverDrop.contains(event.relatedTarget)) playlistCoverDrop.classList.remove("is-dragging");
});
playlistCoverDrop.addEventListener("drop", (event) => {
  event.preventDefault();
  playlistCoverDrop.classList.remove("is-dragging");
  setPlaylistCover(event.dataTransfer.files[0]);
});
playlistQueueList.addEventListener("dragover", (event) => {
  event.preventDefault();
  const target = event.target.closest(".playlist-queue-item");
  const dragged = Array.from(playlistQueueList.children)
    .find((row) => row.dataset.songId === draggedPlaylistSongId);
  if (!target || !dragged || target === dragged) return;
  const rect = target.getBoundingClientRect();
  playlistQueueList.insertBefore(dragged, event.clientY < rect.top + rect.height / 2 ? target : target.nextSibling);
});
playlistQueueList.addEventListener("drop", (event) => {
  event.preventDefault();
  const playlist = playlists.find((item) => item.id === selectedPlaylistId);
  if (!playlist) return;
  const order = Array.from(playlistQueueList.querySelectorAll(".playlist-queue-item"))
    .map((row) => row.dataset.songId);
  draggedPlaylistSongId = null;
  savePlaylistQueueOrder(playlist, order);
});
playlistQueueList.addEventListener("dragend", () => {
  if (!draggedPlaylistSongId) return;
  draggedPlaylistSongId = null;
  renderPlaylistDialog();
});
closePlaylistDialogButton.addEventListener("click", () => playlistDialog.close());
playlistDialog.addEventListener("click", (event) => {
  if (event.target === playlistDialog) playlistDialog.close();
});
playlistDialogPlayButton.addEventListener("click", () => playPlaylist(selectedPlaylistId));
playlistDialogShuffleButton.addEventListener("click", shufflePlaylist);
playlistDialogRestoreButton.addEventListener("click", restoreOriginalOrder);
playlistDialogDeleteButton.addEventListener("click", () => deletePlaylist(selectedPlaylistId));
closeSongDialog.addEventListener("click", () => songDialog.close());
songDialog.addEventListener("close", updateKeyboardShortcutVisibility);
songDialog.addEventListener("click", (event) => {
  if (event.target === songDialog) songDialog.close();
});

function addFiles(fileList) {
  const files = Array.from(fileList);
  if (files.length === 0) return;

  const invalid = files.filter((file) => !file.name.toLowerCase().endsWith(".mp3")
    && file.type !== "audio/mpeg" && file.type !== "audio/mp3");
  if (invalid.length > 0) {
    setStatus("Please choose MP3 audio files only. No files were added.", true);
    return;
  }

  files.forEach((file) => {
    const id = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
    const song = {
      id,
      file,
      name: file.name.replace(/[.]mp3$/i, "") || "Untitled track",
      playlistIds: [],
      url: URL.createObjectURL(file),
    };
    songs.push(song);
  });

  renderSongs();
  renderPlaylists();
  saveLibraryState();
  setStatus(`${files.length} ${files.length === 1 ? "MP3 added" : "MP3s added"}. Use Playlists on a song to organize it.`);
  input.value = "";
}

input.addEventListener("change", () => addFiles(input.files));
dropZone.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropZone.classList.add("is-dragging");
});
dropZone.addEventListener("dragleave", (event) => {
  if (!dropZone.contains(event.relatedTarget)) dropZone.classList.remove("is-dragging");
});
dropZone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropZone.classList.remove("is-dragging");
  addFiles(event.dataTransfer.files);
});

addPlaylistButton.addEventListener("click", () => {
  const name = window.prompt("What would you like to call your playlist?");
  if (!name || !name.trim()) return;
  const id = `playlist-${Date.now()}`;
  playlists.push({ id, name: name.trim(), icon: "♫", tone: ["violet", "teal", "rose"][playlists.length % 3], originalOrder: [], order: [] });
  selectedPlaylistId = id;
  renderPlaylists();
  renderSongs();
  saveLibraryState();
  setStatus(`Playlist “${name.trim()}” created. Use Playlists on a song to add it.`);
});

shuffleButton.addEventListener("click", shufflePlaylist);
restoreButton.addEventListener("click", restoreOriginalOrder);
playPlaylistButton.addEventListener("click", () => playPlaylist(selectedPlaylistId));
deletePlaylistButton.addEventListener("click", () => deletePlaylist(selectedPlaylistId));
(async () => {
  try {
    await loadLibraryState();
    if (navigator.storage?.persist) await navigator.storage.persist();
    renderPlaylists();
    renderSongs();
    setStatus(songs.length
      ? `Loaded ${songs.length} saved ${songs.length === 1 ? "song" : "songs"} from this device.`
      : "Your library is ready. Songs and playlists are saved on this device.");
  } catch (error) {
    playlists = defaultPlaylists.map((playlist) => ({ ...playlist }));
    songs = [];
    renderPlaylists();
    renderSongs();
    setStatus(`Local storage could not be opened: ${error.message}. Your changes may not persist.`, true);
  }
})();
