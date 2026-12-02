(() => {
  const photos = Array.isArray(window.AISYAH_PHOTOS) ? window.AISYAH_PHOTOS : [];
  const grid = document.querySelector("#photo-grid");
  const emptyState = document.querySelector("#empty-state");
  const lightbox = document.querySelector("#lightbox");
  const favoriteKey = "aisyah-gallery-favorites";
  let activeView = "gallery";
  let activeIndex = 0;
  let lastFocused = null;
  let favorites = readFavorites();

  function readFavorites() {
    try {
      const value = JSON.parse(localStorage.getItem(favoriteKey) || "[]");
      return new Set(Array.isArray(value) ? value : []);
    } catch { return new Set(); }
  }

  function saveFavorites() {
    try { localStorage.setItem(favoriteKey, JSON.stringify([...favorites])); }
    catch { /* Gallery remains usable if browser storage is unavailable. */ }
    updateCounts();
  }

  function updateCounts() {
    document.querySelector("#photo-count").textContent = String(photos.length).padStart(2, "0");
    document.querySelector("#favorite-count").textContent = String(favorites.size).padStart(2, "0");
  }

  function visiblePhotos() {
    return photos.map((photo, index) => ({ ...photo, originalIndex: index }))
      .filter(photo => activeView !== "favorites" || favorites.has(photo.src));
  }

  function render() {
    const items = visiblePhotos();
    grid.replaceChildren();
    items.forEach((photo, displayIndex) => {
      const card = document.createElement("article");
      card.className = `photo-card photo-card-${(displayIndex % 5) + 1}`;
      const open = document.createElement("button");
      open.className = "photo-open";
      open.type = "button";
      open.setAttribute("aria-label", `Open photo: ${photo.caption || photo.alt || "Aisyah"}`);
      if (photo.type === "video") {
        const video = document.createElement("video");
        video.src = photo.src;
        video.muted = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.setAttribute("aria-label", photo.alt || photo.caption || "Aisyah video");
        video.addEventListener("error", () => { card.classList.add("image-missing"); }, { once: true });
        const playMark = document.createElement("span");
        playMark.className = "video-play-mark";
        playMark.setAttribute("aria-hidden", "true");
        playMark.textContent = "▶";
        open.append(video, playMark);
        card.classList.add("is-video");
      } else {
        const image = document.createElement("img");
        image.src = photo.src;
        image.alt = photo.alt || photo.caption || "Aisyah";
        image.loading = "lazy";
        image.decoding = "async";
        image.addEventListener("error", () => { card.classList.add("image-missing"); }, { once: true });
        open.append(image);
      }
      open.addEventListener("click", () => openLightbox(photo.originalIndex, open));
      const favorite = document.createElement("button");
      favorite.className = `card-favorite${favorites.has(photo.src) ? " is-favorite" : ""}`;
      favorite.type = "button";
      favorite.textContent = favorites.has(photo.src) ? "♥" : "♡";
      favorite.setAttribute("aria-label", favorites.has(photo.src) ? "Remove from favorites" : "Add to favorites");
      favorite.setAttribute("aria-pressed", String(favorites.has(photo.src)));
      favorite.addEventListener("click", () => toggleFavorite(photo.src));
      const meta = document.createElement("div");
      meta.className = "photo-meta";
      const caption = document.createElement("p");
      caption.textContent = photo.caption || photo.alt || "A little moment";
      const date = document.createElement("time");
      date.textContent = photo.date || "";
      meta.append(caption, date);
      card.append(open, favorite, meta);
      grid.append(card);
    });
    const isEmpty = items.length === 0;
    grid.hidden = isEmpty;
    emptyState.hidden = !isEmpty;
    document.querySelector("#gallery-status").innerHTML = isEmpty
      ? "A little room for more <span>✳</span>"
      : activeView === "favorites" ? "Your most-loved moments <span>♡</span>" : "A few moments, kept close <span>✳</span>";
    document.querySelector("#empty-title").textContent = activeView === "favorites" ? "Your favorites are waiting" : "A little space for lovely things";
    document.querySelector("#empty-copy").innerHTML = activeView === "favorites"
      ? "Tap the heart on any photo to keep it here."
      : 'Add photos to <code>assets/aisyah</code>, then list them in <code>photos.js</code>.<br>Your gallery will be waiting right here.';
    updateCounts();
  }

  function toggleFavorite(src) {
    if (favorites.has(src)) favorites.delete(src); else favorites.add(src);
    saveFavorites();
    render();
    if (!lightbox.hidden) updateLightbox();
  }

  function openLightbox(index, trigger) {
    activeIndex = index;
    lastFocused = trigger || document.activeElement;
    lightbox.hidden = false;
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    updateLightbox();
    document.querySelector("#lightbox-close").focus();
  }

  function closeLightbox() {
    document.querySelector("#lightbox-video").pause();
    lightbox.hidden = true;
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocused && lastFocused.isConnected) lastFocused.focus();
  }

  function updateLightbox() {
    const photo = photos[activeIndex];
    if (!photo) return;
    const image = document.querySelector("#lightbox-image");
    const video = document.querySelector("#lightbox-video");
    const sourceChanged = video.getAttribute("src") !== photo.src;
    if (photo.type !== "video" || sourceChanged) video.pause();
    image.hidden = photo.type === "video";
    video.hidden = photo.type !== "video";
    if (photo.type === "video") {
      if (sourceChanged) {
        video.src = photo.src;
        video.load();
        video.currentTime = 0;
        video.play().catch(() => {});
      }
    } else {
      video.removeAttribute("src");
      video.load();
      image.src = photo.src;
    }
    image.alt = photo.alt || photo.caption || "Aisyah";
    document.querySelector("#lightbox-caption").textContent = photo.caption || photo.alt || "A little moment";
    document.querySelector("#lightbox-date").textContent = photo.date || "";
    document.querySelector("#lightbox-count").textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
    const button = document.querySelector("#lightbox-favorite");
    const isFavorite = favorites.has(photo.src);
    button.textContent = isFavorite ? "♥" : "♡";
    button.classList.toggle("is-favorite", isFavorite);
    button.setAttribute("aria-label", isFavorite ? "Remove from favorites" : "Add to favorites");
    document.querySelector("#lightbox-prev").disabled = photos.length < 2;
    document.querySelector("#lightbox-next").disabled = photos.length < 2;
  }

  function stepPhoto(direction) {
    activeIndex = (activeIndex + direction + photos.length) % photos.length;
    updateLightbox();
  }

  document.querySelectorAll("[data-view]").forEach(link => link.addEventListener("click", event => {
    const view = link.dataset.view;
    if (!view) return;
    event.preventDefault();
    activeView = view === "favorites" ? "favorites" : "gallery";
    document.querySelectorAll(".nav-link").forEach(nav => nav.classList.toggle("is-active", nav.dataset.view === view));
    render();
    document.querySelector(view === "home" ? "#home" : "#gallery").scrollIntoView({ behavior: "smooth" });
  }));
  document.querySelector("#lightbox-close").addEventListener("click", closeLightbox);
  document.querySelector("#lightbox-prev").addEventListener("click", () => stepPhoto(-1));
  document.querySelector("#lightbox-next").addEventListener("click", () => stepPhoto(1));
  document.querySelector("#lightbox-favorite").addEventListener("click", () => toggleFavorite(photos[activeIndex].src));
  lightbox.addEventListener("click", event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", event => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") stepPhoto(-1);
    if (event.key === "ArrowRight") stepPhoto(1);
  });
  render();
})();
