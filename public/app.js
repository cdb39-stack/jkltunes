const input = document.querySelector("#audio-file");
const dropZone = document.querySelector("#drop-zone");
const songList = document.querySelector("#song-list");
const songEmpty = document.querySelector("#song-empty");
const songCount = document.querySelector("#song-count");
const uploadStatus = document.querySelector("#upload-status");
const playlistList = document.querySelector("#playlist-list");
const playlistSelect = document.querySelector("#playlist-select");
const playlistDetail = document.querySelector("#playlist-detail");
const selectedPlaylistName = document.querySelector("#selected-playlist-name");
const playlistStatus = document.querySelector("#playlist-status");
const playlistTrackList = document.querySelector("#playlist-track-list");
const shuffleButton = document.querySelector("#shuffle-playlist");
const restoreButton = document.querySelector("#restore-order");
const addPlaylistButton = document.querySelector("#add-playlist");

const playlists = [
  { id: "favorites", name: "Favorites", icon: "♥", tone: "rose", originalOrder: [], order: [] },
  { id: "late-night", name: "Late Night", icon: "☾", tone: "violet", originalOrder: [], order: [] },
  { id: "good-energy", name: "Good Energy", icon: "✳", tone: "teal", originalOrder: [], order: [] },
];
const songs = [];
let selectedPlaylistId = null;

function setStatus(message, isError = false) {
  uploadStatus.textContent = message;
  uploadStatus.classList.toggle("error", isError);
}

function renderPlaylists() {
  playlistList.replaceChildren();
  playlistSelect.replaceChildren();

  playlists.forEach((playlist) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "playlist-card";
    card.setAttribute("aria-pressed", String(playlist.id === selectedPlaylistId));
    card.innerHTML = `<span class="playlist-art ${playlist.tone}" aria-hidden="true">${playlist.icon}</span>
      <span><span class="playlist-name"></span><span class="playlist-count"></span></span>
      <span class="playlist-total" aria-hidden="true">♫</span>`;
    card.querySelector(".playlist-name").textContent = playlist.name;
    const count = playlist.order.length;
    card.querySelector(".playlist-count").textContent = `${count} ${count === 1 ? "track" : "tracks"}`;
    card.addEventListener("click", () => {
      selectedPlaylistId = playlist.id;
      playlistStatus.textContent = "Original order follows when tracks were added.";
      renderPlaylists();
    });
    playlistList.append(card);

    const option = document.createElement("option");
    option.value = playlist.id;
    option.textContent = playlist.name;
    playlistSelect.append(option);
  });

  if (selectedPlaylistId) playlistSelect.value = selectedPlaylistId;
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
    empty.textContent = "No songs in this playlist yet. Add an MP3 and choose this playlist.";
    playlistTrackList.append(empty);
    return;
  }

  playlist.order.forEach((songId, index) => {
    const song = songs.find((item) => item.id === songId);
    if (!song) return;
    const row = document.createElement("li");
    row.className = "playlist-track";

    const name = document.createElement("span");
    name.className = "playlist-track-name";
    name.textContent = song.name;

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

    row.append(name, up, down);
    playlistTrackList.append(row);
  });
}

function moveTrack(playlist, index, offset) {
  const nextIndex = index + offset;
  if (nextIndex < 0 || nextIndex >= playlist.order.length) return;
  [playlist.order[index], playlist.order[nextIndex]] = [playlist.order[nextIndex], playlist.order[index]];
  playlistStatus.textContent = "Playlist order updated. Original add order is saved.";
  renderPlaylistDetail();
}

function shufflePlaylist() {
  const playlist = playlists.find((item) => item.id === selectedPlaylistId);
  if (!playlist || playlist.originalOrder.length < 2) {
    playlistStatus.textContent = "Add at least two songs to shuffle this playlist.";
    return;
  }

  const shuffled = [...playlist.originalOrder];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  if (shuffled.every((id, index) => id === playlist.order[index])) {
    shuffled.push(shuffled.shift());
  }
  playlist.order = shuffled;
  playlistStatus.textContent = "Shuffled for this view. Original add order is saved.";
  renderPlaylistDetail();
}

function restoreOriginalOrder() {
  const playlist = playlists.find((item) => item.id === selectedPlaylistId);
  if (!playlist) return;
  playlist.order = [...playlist.originalOrder];
  playlistStatus.textContent = "Restored the original add order.";
  renderPlaylistDetail();
}

function formatSize(bytes) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function renderSongs() {
  songList.replaceChildren();
  songEmpty.hidden = songs.length > 0;
  if (songs.length === 0) songList.append(songEmpty);

  songs.forEach((song) => {
    const playlist = playlists.find((item) => item.id === song.playlistId);
    const item = document.createElement("article");
    item.className = "song-item";
    item.innerHTML = `<span class="song-art" aria-hidden="true">♫</span>
      <span class="song-copy"><span class="song-name"></span><span class="song-meta"></span></span>
      <button class="song-remove" type="button" aria-label="Remove song">×</button>
      <audio class="song-audio" controls preload="metadata"></audio>`;
    item.querySelector(".song-name").textContent = song.name;
    item.querySelector(".song-meta").textContent = `${playlist?.name ?? "Unsorted"} · ${formatSize(song.file.size)}`;
    item.querySelector("audio").src = song.url;
    item.querySelector(".song-remove").addEventListener("click", () => {
      URL.revokeObjectURL(song.url);
      songs.splice(songs.indexOf(song), 1);
      playlists.forEach((item) => {
        item.order = item.order.filter((id) => id !== song.id);
        item.originalOrder = item.originalOrder.filter((id) => id !== song.id);
      });
      renderSongs();
      renderPlaylists();
      setStatus("Removed from this browser session.");
    });
    songList.append(item);
  });

  songCount.textContent = `${songs.length} ${songs.length === 1 ? "track" : "tracks"}`;
}

function addFiles(fileList) {
  const files = Array.from(fileList);
  if (files.length === 0) return;

  const invalid = files.filter((file) => !file.name.toLowerCase().endsWith(".mp3")
    && file.type !== "audio/mpeg" && file.type !== "audio/mp3");
  if (invalid.length > 0) {
    setStatus("Please choose MP3 audio files only. No files were added.", true);
    return;
  }

  const playlist = playlists.find((item) => item.id === playlistSelect.value) ?? playlists[0];
  files.forEach((file) => {
    const id = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
    const song = {
      id,
      file,
      name: file.name.replace(/[.]mp3$/i, "") || "Untitled track",
      playlistId: playlist.id,
      url: URL.createObjectURL(file),
    };
    songs.push(song);
    playlist.originalOrder.push(id);
    playlist.order.push(id);
  });

  selectedPlaylistId = playlist.id;
  playlistStatus.textContent = "Original order follows when tracks were added.";
  renderSongs();
  renderPlaylists();
  setStatus(`${files.length} ${files.length === 1 ? "MP3 added" : "MP3s added"}. Available until this page is closed.`);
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
  playlistSelect.value = id;
  setStatus(`Playlist “${name.trim()}” created. Choose it when adding songs.`);
});

shuffleButton.addEventListener("click", shufflePlaylist);
restoreButton.addEventListener("click", restoreOriginalOrder);
renderPlaylists();
renderSongs();
