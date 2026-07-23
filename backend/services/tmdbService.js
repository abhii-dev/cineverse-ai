const axios = require("axios");

class TMDBService {
  constructor() {
    this.client = axios.create({
      baseURL: process.env.TMDB_BASE_URL,
      timeout: 30000,
      headers: {
        Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
        Accept: "application/json",
      },
    });
  }

  async request(endpoint, params = {}) {
    const MAX_RETRIES = 3;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await this.client.get(endpoint, { params });
        return response.data;
      } catch (error) {
        console.log(`⚠️ TMDB request failed (${attempt}/${MAX_RETRIES})`);

        if (attempt === MAX_RETRIES) {
          console.error(`TMDB Error: ${endpoint}`);

          if (error.response) {
            console.error(error.response.data);
          } else {
            console.error(error.message);
          }

          throw error;
        }

        // Wait 2 seconds before retrying
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
  }

  // ===========================================================================
  // MOVIES
  // ===========================================================================

  // Popular Movies
  async getPopularMovies(page = 1) {
    return this.request("/movie/popular", {
      page,
      language: "en-US",
    });
  }

  // Complete Movie Details (Details + Credits + Keywords)
  async getCompleteMovie(movieId) {
    return this.request(`/movie/${movieId}`, {
      language: "en-US",
      append_to_response: "credits,keywords",
    });
  }

  // Search Movies
  async searchMovies(query, page = 1) {
    return this.request("/search/movie", {
      query,
      page,
      include_adult: false,
      language: "en-US",
    });
  }

  // Discover Movies
  async discoverMovies(page = 1) {
    return this.request("/discover/movie", {
      page,
      language: "en-US",
    });
  }

  // ===========================================================================
  // TV SHOWS
  // ===========================================================================

  // Popular TV Shows
  async getPopularTVShows(page = 1) {
    return this.request("/tv/popular", {
      page,
      language: "en-US",
    });
  }

  // Complete TV Show Details (Details + Credits + Keywords)
  async getCompleteTVShow(tvId) {
    return this.request(`/tv/${tvId}`, {
      language: "en-US",
      append_to_response: "credits,keywords",
    });
  }

  // Search TV Shows
  async searchTVShows(query, page = 1) {
    return this.request("/search/tv", {
      query,
      page,
      include_adult: false,
      language: "en-US",
    });
  }

  // Discover TV Shows
  async discoverTVShows(page = 1) {
    return this.request("/discover/tv", {
      page,
      language: "en-US",
    });
  }
}

module.exports = new TMDBService();