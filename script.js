
/* =========================================
   UNIVERSE MOVIES
   Main JavaScript
   ========================================= */

"use strict";

/* =========================================
   1. CONFIGURATION
   ========================================= */

const UniverseMovies = {
  name: "Universe Movies",
  version: "1.0.0",
  storageKey: "universe_movies_watchlist"
};


/* =========================================
   2. DEMO MOVIE DATABASE
   ========================================= */

const movies = [
  {
    id: "movie-001",
    title: "Dune: Part Two",
    year: 2024,
    rating: 8.5,
    genre: "Sci-Fi",
    type: "Movie",
    category: "Trending",
    poster: "https://image.tmdb.org/t/p/w500/8b8R8l88Qje9dn9OE8PY05Nxl1X.jpg"
  },
  {
    id: "movie-002",
    title: "Deadpool & Wolverine",
    year: 2024,
    rating: 7.6,
    genre: "Action",
    type: "Movie",
    category: "Trending",
    poster: "https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg"
  },
  {
    id: "movie-003",
    title: "Oppenheimer",
    year: 2023,
    rating: 8.3,
    genre: "Drama",
    type: "Movie",
    category: "Trending",
    poster: "https://image.tmdb.org/t/p/w500/ptpr0kGAckfQkJeJIt8st5dglvd.jpg"
  },
  {
    id: "movie-004",
    title: "Poor Things",
    year: 2023,
    rating: 7.8,
    genre: "Drama",
    type: "Movie",
    category: "Trending",
    poster: "https://image.tmdb.org/t/p/w500/kCGlIMHnOm8JPXq3rXM6c5wMxcT.jpg"
  },
  {
    id: "movie-005",
    title: "The Batman",
    year: 2022,
    rating: 7.8,
    genre: "Action",
    type: "Movie",
    category: "Popular",
    poster: "https://image.tmdb.org/t/p/w500/ptpr0kGAckfQkJeJIt8st5dglvd.jpg"
  },
  {
    id: "movie-006",
    title: "Spider-Man: Across the Spider-Verse",
    year: 2023,
    rating: 8.6,
    genre: "Animation",
    type: "Movie",
    category: "Popular",
    poster: "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg"
  },
  {
    id: "movie-007",
    title: "John Wick: Chapter 4",
    year: 2023,
    rating: 7.6,
    genre: "Action",
    type: "Movie",
    category: "Popular",
    poster: "https://image.tmdb.org/t/p/w500/kQs6keheMwCxJxrzV83VUwFtHkB.jpg"
  },
  {
    id: "movie-008",
    title: "The Super Mario Bros. Movie",
    year: 2023,
    rating: 7.0,
    genre: "Animation",
    type: "Movie",
    category: "Popular",
    poster: "https://image.tmdb.org/t/p/w500/qNBAXBIQlnOThrVvA6mA2B5ggV6.jpg"
  }
];


/* =========================================
   3. WATCHLIST STORAGE
   ========================================= */

function getWatchlist() {
  try {
    const saved = localStorage.getItem(
      UniverseMovies.storageKey
    );

    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Unable to read watchlist:", error);
    return [];
  }
}

function saveWatchlist(list) {
  try {
    localStorage.setItem(
      UniverseMovies.storageKey,
      JSON.stringify(list)
    );
  } catch (error) {
    console.error("Unable to save watchlist:", error);
  }
}

function addToWatchlist(movieId) {
  const movie = movies.find(item => item.id === movieId);

  if (!movie) return;

  const list = getWatchlist();

  if (list.includes(movieId)) {
    showNotification("Already in your collection.");
    return;
  }

  list.push(movieId);
  saveWatchlist(list);

  showNotification("Added to My List ✦");
}

function removeFromWatchlist(movieId) {
  const updated = getWatchlist().filter(
    id => id !== movieId
  );

  saveWatchlist(updated);

  showNotification("Removed from My List");
}

function isInWatchlist(movieId) {
  return getWatchlist().includes(movieId);
}


/* =========================================
   4. NOTIFICATION SYSTEM
   ========================================= */

function showNotification(message) {
  let notification = document.querySelector(
    ".universe-notification"
  );

  if (!notification) {
    notification = document.createElement("div");

    notification.className = "universe-notification";

    notification.style.cssText = `
      position: fixed;
      z-index: 9999;
      bottom: 90px;
      left: 50%;
      transform: translate(-50%, 20px);
      padding: 13px 22px;
      border: 1px solid rgba(216,184,117,.4);
      border-radius: 30px;
      background: #191713;
      color: #f2dfb1;
      font-size: 12px;
      font-weight: 600;
      box-shadow: 0 10px 35px rgba(0,0,0,.5);
      opacity: 0;
      transition: all .3s ease;
      white-space: nowrap;
      pointer-events: none;
    `;

    document.body.appendChild(notification);
  }

  notification.textContent = message;

  notification.style.opacity = "1";
  notification.style.transform =
    "translate(-50%, 0)";

  clearTimeout(notification.hideTimer);

  notification.hideTimer = setTimeout(() => {
    notification.style.opacity = "0";
    notification.style.transform =
      "translate(-50%, 20px)";
  }, 2400);
}


/* =========================================
   5. SEARCH ENGINE
   ========================================= */

function searchMovies(query) {
  const keyword = query.trim().toLowerCase();

  if (!keyword) return [];

  return movies.filter(movie =>
    movie.title.toLowerCase().includes(keyword) ||
    movie.genre.toLowerCase().includes(keyword) ||
    String(movie.year).includes(keyword)
  );
}


/* =========================================
   6. DYNAMIC MOVIE CARDS
   ========================================= */

function createMovieCard(movie) {
  const saved = isInWatchlist(movie.id);

  return `
    <article class="movie-card">

      <a
        href="pages/details.html?id=${encodeURIComponent(movie.id)}"
        class="movie-poster"
        aria-label="View ${movie.title}"
      >
        <img
          src="${movie.poster}"
          alt="${movie.title}"
          loading="lazy"
        >

        ${movie.category === "Trending"
          ? '<span class="movie-badge">TRENDING</span>'
          : ""
        }

        <span class="poster-overlay">↗</span>
      </a>

      <div class="movie-info">
        <h3>${escapeHTML(movie.title)}</h3>

        <div class="movie-meta">
          <span>${movie.year}</span>
          <span class="rating">★ ${movie.rating}</span>
        </div>

        <button
          type="button"
          class="watchlist-toggle"
          data-movie-id="${movie.id}"
          aria-label="${saved ? "Remove from" : "Add to"} My List"
        >
          ${saved ? "♥ In My List" : "♡ Add to My List"}
        </button>
      </div>

    </article>
  `;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}


/* =========================================
   7. WATCHLIST BUTTON INTERACTIONS
   ========================================= */

document.addEventListener("click", event => {
  const button = event.target.closest(
    ".watchlist-toggle"
  );

  if (!button) return;

  const movieId = button.dataset.movieId;

  if (isInWatchlist(movieId)) {
    removeFromWatchlist(movieId);
  } else {
    addToWatchlist(movieId);
  }

  button.textContent = isInWatchlist(movieId)
    ? "♥ In My List"
    : "♡ Add to My List";

  button.setAttribute(
    "aria-label",
    isInWatchlist(movieId)
      ? "Remove from My List"
      : "Add to My List"
  );
});


/* =========================================
   8. SEARCH PAGE INTEGRATION
   ========================================= */

function setupSearch() {
  const searchInput = document.querySelector(
    "#movieSearch"
  );

  const resultsContainer = document.querySelector(
    "#searchResults"
  );

  if (!searchInput || !resultsContainer) return;

  searchInput.addEventListener("input", event => {
    const results = searchMovies(event.target.value);

    if (!event.target.value.trim()) {
      resultsContainer.innerHTML = "";
      return;
    }

    if (!results.length) {
      resultsContainer.innerHTML = `
        <div class="empty-state">
          <h3>No movies found</h3>
          <p>Try another title, genre or year.</p>
        </div>
      `;

      return;
    }

    resultsContainer.innerHTML = results
      .map(createMovieCard)
      .join("");
  });
}


/* =========================================
   9. CURRENT YEAR
   ========================================= */

function updateCurrentYear() {
  const yearElement = document.querySelector(
    "#currentYear"
  );

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
}


/* =========================================
   10. MOBILE NAVIGATION
   ========================================= */

function setupMobileNavigation() {
  const currentPath = window.location.pathname;

  document.querySelectorAll(".mobile-nav-item").forEach(item => {
    const link = item.getAttribute("href");

    if (!link) return;

    const targetPath = new URL(
      link,
      window.location.href
    ).pathname;

    item.classList.toggle(
      "active",
      targetPath === currentPath
    );
  });
}


/* =========================================
   11. IMAGE ERROR HANDLING
   ========================================= */

function setupImageFallback() {
  document.addEventListener("error", event => {
    if (event.target.tagName !== "IMG") return;

    event.target.style.opacity = "0.25";
    event.target.alt = "Image unavailable";
  }, true);
}


/* =========================================
   12. INITIALIZE APPLICATION
   ========================================= */

document.addEventListener("DOMContentLoaded", () => {

  updateCurrentYear();

  setupSearch();

  setupMobileNavigation();

  setupImageFallback();

  console.log(
    `${UniverseMovies.name} v${UniverseMovies.version} initialized.`
  );

});
