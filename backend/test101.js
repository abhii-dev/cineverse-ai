require("dotenv").config();

const tmdbService = require("./services/tmdbService");

async function test() {
  try {
    const result = await tmdbService.getPopularMovies(101);

    console.log("Total Pages:", result.total_pages);
    console.log("Movies:", result.results.length);
    console.log("First Movie:", result.results[0].title);
  } catch (err) {
    console.error(err.response?.data || err.message);
  }
}

test();