
import React, { useEffect, useState } from "react";
import "./App.css";

// Replace this with your own OMDb API key
const API_KEY = "1171beb3"; // <-- Add your OMDb API key here

const API_URL = "https://www.omdbapi.com/";

function App() {
  const [search, setSearch] = useState("");
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("movieFavorites")) || [];
    } catch {
      return [];
    }
  });

  const [activeTab, setActiveTab] = useState("search");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Save favorites in localStorage
  useEffect(() => {
    localStorage.setItem("movieFavorites", JSON.stringify(favorites));
  }, [favorites]);

  // Debounced movie search
  useEffect(() => {
    if (activeTab !== "search") return;

    if (!search.trim()) {
      setMovies([]);
      setTotalResults(0);
      setError("");
      setLoading(false);
      return;
    }

    const timer = setTimeout(() => {
      searchMovies(search, page);
    }, 500);

    return () => clearTimeout(timer);
  }, [search, page, activeTab]);

  const searchMovies = async (query, currentPage) => {
    if (API_KEY === "YOUR_OMDB_API_KEY") {
      setError("Please add your OMDb API key in App.jsx.");
      setMovies([]);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}&page=${currentPage}&type=movie`
      );

      const data = await response.json();

      if (data.Response === "True") {
        setMovies(data.Search || []);
        setTotalResults(Number(data.totalResults) || 0);
      } else {
        setMovies([]);
        setTotalResults(0);
        setError(data.Error || "No movies found.");
      }
    } catch {
      setMovies([]);
      setError("Unable to connect to OMDb. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  // Add or remove favorite
  const toggleFavorite = (movie) => {
    const exists = favorites.some(item => item.imdbID === movie.imdbID);

    if (exists) {
      setFavorites(prev =>
        prev.filter(item => item.imdbID !== movie.imdbID)
      );
    } else {
      setFavorites(prev => [...prev, movie]);
    }
  };

  const isFavorite = (id) =>
    favorites.some(movie => movie.imdbID === id);

  // Get full movie details
  const showDetails = async (id) => {
    setDetailsLoading(true);
    setSelectedMovie(null);

    try {
      const response = await fetch(
        `${API_URL}?apikey=${API_KEY}&i=${id}&plot=full`
      );

      const data = await response.json();

      if (data.Response === "True") {
        setSelectedMovie(data);
      } else {
        alert(data.Error || "Unable to load movie details.");
      }
    } catch {
      alert("Unable to load movie details. Check your internet connection.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const totalPages = Math.ceil(totalResults / 10);

  const changePage = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openSearch = () => {
    setActiveTab("search");
    setSelectedMovie(null);
  };

  const openFavorites = () => {
    setActiveTab("favorites");
    setSelectedMovie(null);
  };

  const renderMovie = (movie) => (
    <article className="movie-card" key={movie.imdbID}>
      <div
        className="poster-container"
        onClick={() => showDetails(movie.imdbID)}
      >
        {movie.Poster && movie.Poster !== "N/A" ? (
          <img src={movie.Poster} alt={movie.Title} className="poster" />
        ) : (
          <div className="no-poster">🎬<br />No Poster</div>
        )}

        <div className="poster-overlay">
          <span>View Details</span>
        </div>
      </div>

      <div className="movie-info">
        <h3>{movie.Title}</h3>
        <p>{movie.Year} • {movie.Type}</p>

        <div className="movie-actions">
          <button
            className="details-btn"
            onClick={() => showDetails(movie.imdbID)}
          >
            Details
          </button>

          <button
            className={`favorite-btn ${isFavorite(movie.imdbID) ? "saved" : ""}`}
            onClick={() => toggleFavorite(movie)}
            aria-label="Toggle favorite"
          >
            {isFavorite(movie.imdbID) ? "❤️" : "🤍"}
          </button>
        </div>
      </div>
    </article>
  );

  return (
    <div className="app">
      <header className="navbar">
        <div className="logo" onClick={openSearch}>
          🎬 MovieHub
        </div>

        <nav>
          <button
            className={activeTab === "search" ? "nav-active" : ""}
            onClick={openSearch}
          >
            Search Movies
          </button>

          <button
            className={activeTab === "favorites" ? "nav-active" : ""}
            onClick={openFavorites}
          >
            ❤️ Favorites ({favorites.length})
          </button>
        </nav>
      </header>

      <main className="container">
        <section className="hero">
          <p className="hero-label">YOUR CINEMA COLLECTION</p>
          <h1>Discover Your Next <span>Favorite Movie</span></h1>
          <p>Search movies, explore details and save your favorites.</p>
        </section>

        {activeTab === "search" ? (
          <>
            <section className="search-section">
              <div className="search-box">
                <span>🔍</span>
                <input
                  type="search"
                  placeholder="Search movies by title..."
                  value={search}
                  onChange={e => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />

                {search && (
                  <button
                    className="clear-btn"
                    onClick={() => {
                      setSearch("");
                      setPage(1);
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>
            </section>

            <div className="section-heading">
              <h2>{search ? "Search Results" : "Find Movies"}</h2>
              {totalResults > 0 && (
                <span>{totalResults} movies found</span>
              )}
            </div>

            {loading && (
              <div className="loading">
                <div className="spinner"></div>
                <p>Searching movies...</p>
              </div>
            )}

            {!loading && error && (
              <div className="message">
                <h3>⚠️ {error}</h3>
                {API_KEY === "YOUR_OMDB_API_KEY" && (
                  <p>Open App.jsx and replace YOUR_OMDB_API_KEY with your key.</p>
                )}
              </div>
            )}

            {!loading && !error && !search.trim() && (
              <div className="message">
                <div className="empty-icon">🍿</div>
                <h3>What movie are you looking for?</h3>
                <p>Enter a movie name above to get started.</p>
              </div>
            )}

            {!loading && !error && movies.length > 0 && (
              <>
                <section className="movie-grid">
                  {movies.map(renderMovie)}
                </section>

                <div className="pagination">
                  <button
                    onClick={() => changePage(page - 1)}
                    disabled={page === 1}
                  >
                    ← Previous
                  </button>

                  <span>Page {page} of {totalPages}</span>

                  <button
                    onClick={() => changePage(page + 1)}
                    disabled={page >= totalPages}
                  >
                    Next →
                  </button>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <div className="section-heading">
              <h2>❤️ My Favorite Movies</h2>
              <span>{favorites.length} saved</span>
            </div>

            {favorites.length === 0 ? (
              <div className="message">
                <div className="empty-icon">💔</div>
                <h3>No favorite movies yet</h3>
                <p>Search for movies and tap the heart to save them.</p>
                <button className="primary-btn" onClick={openSearch}>
                  Explore Movies
                </button>
              </div>
            ) : (
              <section className="movie-grid">
                {favorites.map(renderMovie)}
              </section>
            )}
          </>
        )}
      </main>

      {detailsLoading && (
        <div className="loading details-loading">
          <div className="spinner"></div>
          <p>Loading movie details...</p>
        </div>
      )}

      {selectedMovie && (
        <div className="modal-backdrop" onClick={() => setSelectedMovie(null)}>
          <div className="details-modal" onClick={e => e.stopPropagation()}>
            <button
              className="close-modal"
              onClick={() => setSelectedMovie(null)}
            >
              ✕
            </button>

            <div className="details-layout">
              <div className="details-poster">
                {selectedMovie.Poster !== "N/A" ? (
                  <img src={selectedMovie.Poster} alt={selectedMovie.Title} />
                ) : (
                  <div className="no-poster">🎬 No Poster</div>
                )}
              </div>

              <div className="details-content">
                <span className="hero-label">MOVIE DETAILS</span>
                <h2>{selectedMovie.Title}</h2>

                <p className="details-meta">
                  {selectedMovie.Year} • {selectedMovie.Runtime} • {selectedMovie.Rated}
                </p>

                <div className="rating">
                  ⭐ IMDb Rating: {selectedMovie.imdbRating}/10
                </div>

                <p><strong>Genre:</strong> {selectedMovie.Genre}</p>
                <p><strong>Director:</strong> {selectedMovie.Director}</p>
                <p><strong>Actors:</strong> {selectedMovie.Actors}</p>
                <p><strong>Language:</strong> {selectedMovie.Language}</p>
                <p><strong>Released:</strong> {selectedMovie.Released}</p>

                <h3>Storyline</h3>
                <p className="plot">{selectedMovie.Plot}</p>

                <button
                  className="primary-btn"
                  onClick={() => toggleFavorite(selectedMovie)}
                >
                  {isFavorite(selectedMovie.imdbID)
                    ? "❤️ Remove from Favorites"
                    : "🤍 Add to Favorites"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer>
        <p>MovieHub © {new Date().getFullYear()} | Powered by OMDb API</p>
      </footer>
    </div>
  );
}

export default App;
