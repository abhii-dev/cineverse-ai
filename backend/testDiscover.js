require("dotenv").config();

const tmdbService = require("./services/tmdbService");

async function test() {
  try {
    console.log("Testing TMDB Discover API...\n");

    const result = await tmdbService.discoverMovies(1);

    console.log("✅ SUCCESS");
    console.log("Total Pages:", result.total_pages);
    console.log("Total Results:", result.total_results);
    console.log("Movies on this page:", result.results.length);

    if (result.results.length > 0) {
      console.log("\nFirst Movie:");
      console.log(result.results[0]);
    }
  } catch (error) {
    console.log("\n❌ REQUEST FAILED");
    console.log("Message :", error.message);
    console.log("Code    :", error.code);
    console.log("Status  :", error.response?.status);
    console.log("Response:", error.response?.data);

    if (error.config) {
      console.log("\nRequest URL:");
      console.log(
        `${error.config.baseURL}${error.config.url}`
      );

      console.log("\nRequest Params:");
      console.log(error.config.params);
    }

    console.log("\nFull Error:");
    console.dir(error, { depth: 3 });
  }
}

test();