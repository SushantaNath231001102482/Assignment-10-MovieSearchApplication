
import { useEffect, useState } from "react";
import {
  Search,
  Heart,
  Star,
  X,
  ChevronLeft,
  ChevronRight,
  Film,
  Clapperboard,
  LoaderCircle,
} from "lucide-react";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const API_URL = "https://www.omdbapi.com/";

function App() {
  const [searchText, setSearchText] = useState("");
  const [query, setQuery] = useState("");

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("movieFavorites")) || [];
    } catch {
      return [];
    }
  });

  const [showFavorites, setShowFavorites] = useState(false);

  // Save favorites in localStorage
  useEffect(() => {
    localStorage.setItem("movieFavorites", JSON.stringify(favorites));
  }, [favorites]);

  // Automatic movie search with 500ms debounce
  useEffect(() => {
    if (!API_KEY) {
      setMovies([]);
      setTotalResults(0);
      setError("API Key missing. Please add your key in the .env file.");
      setLoading(false);
      return;
    }

    if (!query.trim()) {
      setMovies([]);
      setTotalResults(0);
      setError("");
      setLoading(false);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(() => {
      fetchMovies(query, page, () => cancelled);
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, page]);

  // Fetch movies from OMDb API
  const fetchMovies = async (search, currentPage, isCancelled) => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        apikey: API_KEY,
        s: search,
        page: String(currentPage),
        type: "movie",
      });

      const response = await fetch(`${API_URL}?${params.toString()}`);
      const data = await response.json();

      if (isCancelled()) return;

      if (data.Response === "True") {
        setMovies(data.Search || []);
        setTotalResults(Number(data.totalResults) || 0);
      } else {
        setMovies([]);
        setTotalResults(0);
        setError(data.Error || "No movies found.");
      }
    } catch {
      if (isCancelled()) return;

      setMovies([]);
      setTotalResults(0);
      setError("Unable to connect. Please check your internet connection.");
    } finally {
      if (!isCancelled()) {
        setLoading(false);
      }
    }
  };

  // Handle search input
  const handleSearchChange = (e) => {
    const value = e.target.value;

    setSearchText(value);
    setPage(1);
    setShowFavorites(false);
    setQuery(value);

    if (!value.trim()) {
      setMovies([]);
      setTotalResults(0);
      setError("");
      setLoading(false);
    }
  };

  // Get full movie details
  const showDetails = async (id) => {
    setDetailsLoading(true);
    setSelectedMovie(null);

    try {
      const params = new URLSearchParams({
        apikey: API_KEY,
        i: id,
        plot: "full",
      });

      const response = await fetch(`${API_URL}?${params.toString()}`);
      const data = await response.json();

      if (data.Response === "True") {
        setSelectedMovie(data);
      } else {
        alert(data.Error || "Unable to load movie details.");
      }
    } catch {
      alert("Unable to load movie details. Please check your internet.");
    } finally {
      setDetailsLoading(false);
    }
  };

  // Add or remove favorite
  const toggleFavorite = (movie) => {
    setFavorites((previous) => {
      const exists = previous.some(
        (item) => item.imdbID === movie.imdbID
      );

      if (exists) {
        return previous.filter(
          (item) => item.imdbID !== movie.imdbID
        );
      }

      return [...previous, movie];
    });
  };

  // Check if movie is favorite
  const isFavorite = (id) => {
    return favorites.some((movie) => movie.imdbID === id);
  };

  const displayedMovies = showFavorites ? favorites : movies;
  const totalPages = Math.ceil(totalResults / 10);

  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          <Film size={30} />
          <span>
            Movie<span className="logo-highlight">Hub</span>
          </span>
        </div>

        <div className="nav-actions">
          <button
            className={!showFavorites ? "nav-btn active" : "nav-btn"}
            onClick={() => {
              setShowFavorites(false);
              setSearchText("");
              setQuery("");
              setPage(1);
            }}
          >
            <Clapperboard size={17} />
            Discover
          </button>

          <button
            className={showFavorites ? "nav-btn active" : "nav-btn"}
            onClick={() => setShowFavorites(true)}
          >
            <Heart size={17} />
            Favorites ({favorites.length})
          </button>
        </div>
      </nav>

      <main>

        {/* Hero Section */}
        <section className="hero">
          <p className="eyebrow">YOUR CINEMA EXPERIENCE</p>

          <h1>
            Discover Your Next <span>Favorite Movie.</span>
          </h1>

          <p className="hero-description">
            Explore movies, discover stories, and save your favorites.
          </p>

          <div className="search-box">
            <Search size={22} />

            <input
              type="text"
              placeholder="Search for movies..."
              value={searchText}
              onChange={handleSearchChange}
            />

            {searchText && (
              <button
                className="clear-search"
                onClick={() => {
                  setSearchText("");
                  setQuery("");
                  setPage(1);
                  setMovies([]);
                  setTotalResults(0);
                  setError("");
                }}
                aria-label="Clear search"
              >
                <X size={19} />
              </button>
            )}
          </div>
        </section>

        {/* Movie Results */}
        <section className="results-section">

          <div className="section-heading">
            <div>
              <p className="eyebrow">MOVIE COLLECTION</p>

              <h2>
                {showFavorites ? "Your Favorites" : "Explore Movies"}
              </h2>
            </div>

            {!showFavorites && (
              <span className="result-count">
                {totalResults} movies found
              </span>
            )}
          </div>

          {loading && !showFavorites ? (
            <div className="message">
              <LoaderCircle className="spinner" size={40} />
              <p>Finding amazing movies...</p>
            </div>
          ) : error && !showFavorites ? (
            <div className="message error-message">
              {error}
            </div>
          ) : displayedMovies.length === 0 ? (
            <div className="message">
              <Film size={42} />

              <p>
                {showFavorites
                  ? "You have not added any favorites yet."
                  : searchText.trim()
                    ? "No movies found. Try another search."
                    : "Start typing a movie name to discover movies."}
              </p>
            </div>
          ) : (
            <div className="movie-grid">
              {displayedMovies.map((movie) => (
                <article className="movie-card" key={movie.imdbID}>

                  <div
                    className="poster-container"
                    onClick={() => showDetails(movie.imdbID)}
                  >
                    <img
                      className="poster"
                      src={
                        movie.Poster && movie.Poster !== "N/A"
                          ? movie.Poster
                          : "https://placehold.co/300x450/151515/ffffff?text=No+Poster"
                      }
                      alt={movie.Title}
                    />

                    <div className="poster-overlay">
                      <span>View Details</span>
                    </div>
                  </div>

                  <button
                    className={`favorite-btn ${
                      isFavorite(movie.imdbID) ? "favorited" : ""
                    }`}
                    onClick={() => toggleFavorite(movie)}
                    aria-label="Toggle favorite"
                  >
                    <Heart
                      size={19}
                      fill={
                        isFavorite(movie.imdbID)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </button>

                  <div className="movie-info">
                    <h3>{movie.Title}</h3>

                    <div className="movie-meta">
                      <span>{movie.Year}</span>
                      <span>{movie.Type}</span>
                    </div>

                    <button
                      className="details-btn"
                      onClick={() => showDetails(movie.imdbID)}
                    >
                      View Details
                    </button>
                  </div>

                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!showFavorites &&
            !loading &&
            movies.length > 0 &&
            totalPages > 1 && (
              <div className="pagination">

                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft size={18} />
                  Previous
                </button>

                <span>
                  Page {page} of {totalPages}
                </span>

                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight size={18} />
                </button>

              </div>
            )}

        </section>
      </main>

      {/* Footer */}
      <footer>
        <p>© 2026 MovieHub. Discover the world of cinema.</p>
        <p>Powered by OMDb API</p>
      </footer>

      {/* Movie Details Modal */}
      {(selectedMovie || detailsLoading) && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setSelectedMovie(null);
            setDetailsLoading(false);
          }}
        >
          <div
            className="details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="close-btn"
              onClick={() => {
                setSelectedMovie(null);
                setDetailsLoading(false);
              }}
            >
              <X size={22} />
            </button>

            {detailsLoading ? (
              <div className="message">
                <LoaderCircle className="spinner" size={40} />
                <p>Loading movie details...</p>
              </div>
            ) : selectedMovie && (
              <div className="details-content">

                <img
                  src={
                    selectedMovie.Poster &&
                    selectedMovie.Poster !== "N/A"
                      ? selectedMovie.Poster
                      : "https://placehold.co/300x450/151515/ffffff?text=No+Poster"
                  }
                  alt={selectedMovie.Title}
                />

                <div className="details-info">

                  <p className="eyebrow">MOVIE DETAILS</p>

                  <h2>{selectedMovie.Title}</h2>

                  <div className="detail-meta">
                    <span>{selectedMovie.Year}</span>
                    <span>{selectedMovie.Runtime}</span>
                    <span>{selectedMovie.Rated}</span>
                  </div>

                  <div className="rating">
                    <Star size={20} fill="currentColor" />
                    <strong>{selectedMovie.imdbRating}</strong>
                    <span>/ 10 IMDb</span>
                  </div>

                  <p>
                    <strong>Genre:</strong> {selectedMovie.Genre}
                  </p>

                  <p>
                    <strong>Director:</strong> {selectedMovie.Director}
                  </p>

                  <p>
                    <strong>Actors:</strong> {selectedMovie.Actors}
                  </p>

                  <p>
                    <strong>Released:</strong> {selectedMovie.Released}
                  </p>

                  <p>
                    <strong>Language:</strong> {selectedMovie.Language}
                  </p>

                  <p>
                    <strong>Plot:</strong> {selectedMovie.Plot}
                  </p>

                  <button
                    className="modal-favorite"
                    onClick={() => toggleFavorite(selectedMovie)}
                  >
                    <Heart
                      size={18}
                      fill={
                        isFavorite(selectedMovie.imdbID)
                          ? "currentColor"
                          : "none"
                      }
                    />

                    {isFavorite(selectedMovie.imdbID)
                      ? "Remove from Favorites"
                      : "Add to Favorites"}
                  </button>

                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

export default App;
