/* =========================================
   UNIVERSE MOVIES
   Main Application Script
   Version 2.2.0
========================================= */

"use strict";

const UniverseMovies = {
  version: "2.2.0",
  storageKey: "universe_movies_watchlist",
  movies: [],
  catalogue: null,
  ready: null
};

window.UniverseMovies = UniverseMovies;

/* =========================================
   UTILITIES
========================================= */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function safeMediaURL(value) {
  if (!value) return "";

  try {
    const url = new URL(value, window.location.href);

    if (!["http:", "https:"].includes(url.protocol)) {
      return "";
    }

    return url.href;
  } catch {
    return "";
  }
}

function getDetailsPagePath() {
  const isPagesDirectory =
    window.location.pathname.includes("/pages/");

  return isPagesDirectory
    ? "details.html"
    : "pages/details.html";
}

/* =========================================
   CATALOGUE
========================================= */

async function loadMovieCatalogue() {
  const isPagesDirectory =
    window.location.pathname.includes("/pages/");

  const cataloguePath = isPagesDirectory
    ? "../data/demo-movies.json"
    : "data/demo-movies.json";

  try {
    const response = await fetch(cataloguePath, {
      cache: "no-cache"
    });

    if (!response.ok) {
      throw new Error(
        `Catalogue request failed: ${response.status}`
      );
    }

    const data = await response.json();

    if (!Array.isArray(data.movies)) {
      throw new Error("Invalid catalogue format.");
    }

    UniverseMovies.catalogue = data;
    UniverseMovies.movies = data.movies;

    document.dispatchEvent(
      new CustomEvent("universe:catalogue-loaded", {
        detail: {
          count: data.movies.length
        }
      })
    );

    return data.movies;

  } catch (error) {
    console.error("Universe Movies catalogue error:", error);

    UniverseMovies.catalogue = null;
    UniverseMovies.movies = [];

    showNotification("Unable to load the movie catalogue.");

    return [];
  }
}

/* =========================================
   WATCHLIST STORAGE
========================================= */

function getWatchlist() {
  try {
    const saved = localStorage.getItem(
      UniverseMovies.storageKey
    );

    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed)
      ? [...new Set(parsed.map(String))]
      : [];

  } catch (error) {
    console.error("Watchlist read error:", error);
    return [];
  }
}

function saveWatchlist(items) {
  try {
    const cleanItems = [
      ...new Set(items.map(String))
    ];

    localStorage.setItem(
      UniverseMovies.storageKey,
      JSON.stringify(cleanItems)
    );

    window.dispatchEvent(
      new CustomEvent("universe:watchlist-updated", {
        detail: {
          items: cleanItems
        }
      })
    );

    return true;

  } catch (error) {
    console.error("Watchlist save error:", error);

    showNotification("Unable to save your watchlist.");

    return false;
  }
}

function isInWatchlist(movieId) {
  return getWatchlist().includes(String(movieId));
}

function addToWatchlist(movieId) {
  const movie = UniverseMovies.movies.find(
    item => String(item.id) === String(movieId)
  );

  if (!movie) {
    showNotification("Movie not found.");
    return false;
  }

  if (isInWatchlist(movieId)) {
    return false;
  }

  const success = saveWatchlist([
    ...getWatchlist(),
    String(movieId)
  ]);

  if (success) {
    showNotification("Added to My List.");
  }

  return success;
}

function removeFromWatchlist(movieId) {
  const updated = getWatchlist().filter(
    id => id !== String(movieId)
  );

  const success = saveWatchlist(updated);

  if (success) {
    showNotification("Removed from My List.");
  }

  return success;
}

function toggleWatchlist(movieId) {
  if (isInWatchlist(movieId)) {
    removeFromWatchlist(movieId);
    return false;
  }

  return addToWatchlist(movieId);
}

/* =========================================
   NOTIFICATIONS
========================================= */

let notificationTimer;

function showNotification(message) {
  let notification = document.getElementById(
    "universeNotification"
  );

  if (!notification) {
    notification = document.createElement("div");

    notification.id = "universeNotification";
    notification.className = "universe-notification";

    notification.setAttribute("role", "status");
    notification.setAttribute("aria-live", "polite");

    document.body.appendChild(notification);
  }

  notification.textContent = message;
  notification.classList.add("show");

  clearTimeout(notificationTimer);

  notificationTimer = setTimeout(() => {
    notification.classList.remove("show");
  }, 2500);
}

/* =========================================
   SEARCH
========================================= */

function searchMovies(query) {
  const keyword = String(query || "")
    .trim()
    .toLowerCase();

  if (!keyword) {
    return [...UniverseMovies.movies];
  }

  return UniverseMovies.movies.filter(movie => {
    const searchable = [
      movie.title,
      movie.originalTitle,
      movie.description,
      movie.year,
      movie.language,
      movie.country,
      ...(movie.genres || []),
      ...(movie.featuredCast || [])
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchable.includes(keyword);
  });
}

/* =========================================
   MOVIE CARD
========================================= */

function createMovieCard(movie) {
  if (!movie) return "";

  const id = escapeHTML(movie.id);
  const title = escapeHTML(movie.title || "Untitled");
  const year = escapeHTML(movie.year || "");
  const rating = escapeHTML(movie.rating || "N/A");

  const poster = safeMediaURL(movie.poster);

  const type = escapeHTML(
    movie.type === "series" ? "Series" : "Movie"
  );

  const detailsPath = getDetailsPagePath();

  const detailsURL =
    `${detailsPath}?id=${encodeURIComponent(movie.id)}`;

  const saved = isInWatchlist(movie.id);

  const imageHTML = poster
    ? `
      <img
        class="movie-poster"
        src="${escapeHTML(poster)}"
        alt="${title} poster"
        loading="lazy"
        onerror="this.style.visibility='hidden'"
      >
    `
    : `
      <div class="movie-poster movie-poster-placeholder">
        <span>${title}</span>
      </div>
    `;

  return `
    <article class="movie-card" data-movie-id="${id}">

      <a
        href="${detailsURL}"
        class="movie-card-link"
        aria-label="View ${title}"
      >
        <div class="movie-poster-wrapper">

          ${imageHTML}

          <span class="movie-rating">
            ★ ${rating}
          </span>

          <span class="movie-type">
            ${type}
          </span>

        </div>

        <div class="movie-info">
          <h3 class="movie-title">${title}</h3>
          <p class="movie-meta">${year}</p>
        </div>
      </a>

      <button
        type="button"
        class="watchlist-toggle ${saved ? "active" : ""}"
        data-movie-id="${id}"
        aria-label="${saved ? "Remove from" : "Add to"} watchlist"
        aria-pressed="${saved}"
      >
        ${saved ? "♥" : "♡"}
      </button>

    </article>
  `;
}

/* =========================================
   WATCHLIST BUTTON EVENTS
========================================= */

function setupWatchlistButtons() {
  document.addEventListener("click", event => {
    const button = event.target.closest(
      ".watchlist-toggle"
    );

    if (!button) return;

    event.preventDefault();
    event.stopPropagation();

    const movieId = button.dataset.movieId;

    if (!movieId) return;

    const saved = toggleWatchlist(movieId);

    const isSaved = isInWatchlist(movieId);

    button.classList.toggle("active", isSaved);

    button.textContent = isSaved ? "♥" : "♡";

    button.setAttribute(
      "aria-pressed",
      String(isSaved)
    );

    button.setAttribute(
      "aria-label",
      `${isSaved ? "Remove from" : "Add to"} watchlist`
    );
  });
}

/* =========================================
   IMAGE FALLBACK
========================================= */

function setupImageFallback() {
  document.addEventListener("error", event => {
    const image = event.target;

    if (
      image instanceof HTMLImageElement &&
      image.classList.contains("movie-poster")
    ) {
      image.style.visibility = "hidden";
    }
  }, true);
}

/* =========================================
   MOBILE NAVIGATION
========================================= */

function setupMobileNavigation() {
  const currentPath = window.location.pathname;

  document.querySelectorAll(".mobile-nav a").forEach(link => {
    const linkURL = new URL(
      link.href,
      window.location.href
    );

    if (linkURL.pathname === currentPath) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });
}

/* =========================================
   FOOTER YEAR
========================================= */

function updateCurrentYear() {
  document.querySelectorAll("#currentYear").forEach(element => {
    element.textContent = new Date().getFullYear();
  });
}

/* =========================================
   APPLICATION INITIALIZATION
========================================= */

function initializeUniverseMovies() {
  setupWatchlistButtons();
  setupImageFallback();
  setupMobileNavigation();
  updateCurrentYear();
}

/* =========================================
   GLOBAL FUNCTIONS
========================================= */

Object.assign(window, {
  getWatchlist,
  saveWatchlist,
  isInWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  toggleWatchlist,
  searchMovies,
  createMovieCard,
  showNotification,
  escapeHTML,
  safeMediaURL
});

/* =========================================
   START APPLICATION
========================================= */

UniverseMovies.ready = loadMovieCatalogue();

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeUniverseMovies,
    { once: true }
  );
} else {
  initializeUniverseMovies();
}
