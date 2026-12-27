"use strict";

/* =========================================
   UNIVERSE MOVIES
   Central Frontend Application
   Version 2.0.0
========================================= */

const UniverseMovies = {
  version: "2.0.0",
  storageKey: "universe_movies_watchlist",
  movies: [],
  catalogue: null,
  ready: null
};

window.UniverseMovies = UniverseMovies;

/* =========================================
   1. LOAD MOVIE CATALOGUE
========================================= */

async function loadMovieCatalogue() {
  const isPagesDirectory =
    window.location.pathname.includes("/pages/");

  const cataloguePath = isPagesDirectory
    ? "../data/demo-movies.json"
    : "data/demo-movies.json";

  try {
    const response = await fetch(cataloguePath);

    if (!response.ok) {
      throw new Error("Unable to load movie catalogue.");
    }

    const data = await response.json();

    if (!Array.isArray(data.movies)) {
      throw new Error("Invalid movie catalogue format.");
    }

    UniverseMovies.catalogue = data;
    UniverseMovies.movies = data.movies;

    console.info(
      `Universe Movies: ${data.movies.length} titles loaded.`
    );

    return data.movies;

  } catch (error) {
    console.error("Catalogue error:", error);

    UniverseMovies.catalogue = null;
    UniverseMovies.movies = [];

    return [];
  }
}

/* =========================================
   2. WATCHLIST STORAGE
========================================= */

function getWatchlist() {
  try {
    const saved = localStorage.getItem(
      UniverseMovies.storageKey
    );

    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];

  } catch (error) {
    console.error("Watchlist read error:", error);
    return [];
  }
}

function saveWatchlist(items) {
  try {
    localStorage.setItem(
      UniverseMovies.storageKey,
      JSON.stringify(items)
    );

    window.dispatchEvent(
      new CustomEvent("universe:watchlist-updated")
    );

    return true;

  } catch (error) {
    console.error("Watchlist save error:", error);
    showNotification("Unable to save your watchlist.");
    return false;
  }
}

function isInWatchlist(movieId) {
  return getWatchlist().some(
    item => String(item) === String(movieId)
  );
}

function addToWatchlist(movieId) {
  if (isInWatchlist(movieId)) {
    return false;
  }

  const items = getWatchlist();
  items.push(String(movieId));

  const saved = saveWatchlist(items);

  if (saved) {
    showNotification("Added to My List ♥");
  }

  return saved;
}

function removeFromWatchlist(movieId) {
  const items = getWatchlist().filter(
    item => String(item) !== String(movieId)
  );

  const saved = saveWatchlist(items);

  if (saved) {
    showNotification("Removed from My List");
  }

  return saved;
}

function toggleWatchlist(movieId) {
  if (isInWatchlist(movieId)) {
    removeFromWatchlist(movieId);
    return false;
  }

  addToWatchlist(movieId);
  return true;
}

/* =========================================
   3. NOTIFICATIONS
========================================= */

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

  clearTimeout(notification.hideTimer);

  notification.hideTimer = setTimeout(() => {
    notification.classList.remove("show");
  }, 2500);
}

/* =========================================
   4. MOVIE SEARCH
========================================= */

function searchMovies(query) {
  const keyword = String(query || "")
    .trim()
    .toLowerCase();

  if (!keyword) {
    return [];
  }

  return UniverseMovies.movies.filter(movie => {
    const searchableText = [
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

    return searchableText.includes(keyword);
  });
}

/* =========================================
   5. SAFE HTML HELPERS
========================================= */

function escapeHTML(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]
  );
}

function safeMediaURL(value) {
  try {
    const url = new URL(value, window.location.href);

    if (
      url.protocol === "https:" ||
      url.protocol === "http:"
    ) {
      return url.href;
    }

  } catch (error) {}

  return "https://placehold.co/400x600/111111/d8b875?text=Universe+Movies";
}

/* =========================================
   6. MOVIE CARD COMPONENT
========================================= */

function createMovieCard(movie) {
  if (!movie || !movie.id) {
    return "";
  }

  const id = escapeHTML(movie.id);
  const title = escapeHTML(movie.title);
  const year = escapeHTML(movie.year || "");
  const rating = escapeHTML(movie.rating || "N/A");
  const poster = escapeHTML(safeMediaURL(movie.poster));

  const saved = isInWatchlist(movie.id);

  const type = movie.type === "series"
    ? "TV SERIES"
    : "MOVIE";

  return `
    <article class="movie-card">

      <a
        href="details.html?id=${encodeURIComponent(id)}"
        class="movie-card-link"
        aria-label="View ${title}"
      >
        <div class="movie-poster">
          <img
            src="${poster}"
            alt="${title} poster"
            loading="lazy"
            onerror="this.onerror=null;this.src='https://placehold.co/400x600/111111/d8b875?text=Universe+Movies';"
          >

          <span class="movie-rating">★ ${rating}</span>

          <span class="movie-type">${type}</span>
        </div>

        <div class="movie-info">
          <h3 class="movie-title">${title}</h3>
          <p class="movie-meta">${year}</p>
        </div>
      </a>

      <button
        type="button"
        class="watchlist-toggle"
        data-movie-id="${id}"
        aria-label="${saved ? "Remove from" : "Add to"} My List"
        aria-pressed="${saved}"
      >
        ${saved ? "♥" : "♡"}
      </button>

    </article>
  `;
}

/* =========================================
   7. WATCHLIST BUTTON EVENTS
========================================= */

function setupWatchlistButtons() {
  document.addEventListener("click", event => {
    const button = event.target.closest(
      ".watchlist-toggle"
    );

    if (!button) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const movieId = button.dataset.movieId;

    if (!movieId) {
      return;
    }

    const saved = toggleWatchlist(movieId);

    button.textContent = saved ? "♥" : "♡";

    button.setAttribute(
      "aria-pressed",
      String(saved)
    );

    button.setAttribute(
      "aria-label",
      saved ? "Remove from My List" : "Add to My List"
    );
  });
}

/* =========================================
   8. FOOTER YEAR
========================================= */

function updateCurrentYear() {
  const year = document.getElementById("currentYear");

  if (year) {
    year.textContent = new Date().getFullYear();
  }
}

/* =========================================
   9. MOBILE NAVIGATION
========================================= */

function setupMobileNavigation() {
  const currentPath = window.location.pathname;

  document.querySelectorAll(
    ".mobile-bottom-nav a, .desktop-nav a"
  ).forEach(link => {
    const linkPath = new URL(
      link.href,
      window.location.href
    ).pathname;

    if (linkPath === currentPath) {
      link.classList.add("active");
    }
  });
}

/* =========================================
   10. IMAGE FALLBACK
========================================= */

function setupImageFallback() {
  document.addEventListener("error", event => {
    if (event.target.tagName !== "IMG") {
      return;
    }

    if (event.target.dataset.fallbackApplied) {
      return;
    }

    event.target.dataset.fallbackApplied = "true";

    event.target.src =
      "https://placehold.co/400x600/111111/d8b875?text=Universe+Movies";

  }, true);
}

/* =========================================
   11. INITIALISE APPLICATION
========================================= */

function initializeUniverseMovies() {
  setupWatchlistButtons();
  updateCurrentYear();
  setupMobileNavigation();
  setupImageFallback();

  window.addEventListener(
    "universe:watchlist-updated",
    () => {
      document.dispatchEvent(
        new CustomEvent("universe:watchlist-refresh")
      );
    }
  );
}

UniverseMovies.ready = loadMovieCatalogue();

document.addEventListener(
  "DOMContentLoaded",
  initializeUniverseMovies
);

/* =========================================
   GLOBAL FUNCTIONS
   Used by other HTML pages
========================================= */

window.getWatchlist = getWatchlist;
window.saveWatchlist = saveWatchlist;
window.isInWatchlist = isInWatchlist;
window.addToWatchlist = addToWatchlist;
window.removeFromWatchlist = removeFromWatchlist;
window.toggleWatchlist = toggleWatchlist;

window.searchMovies = searchMovies;
window.createMovieCard = createMovieCard;
window.showNotification = showNotification;
window.escapeHTML = escapeHTML;
