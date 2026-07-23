require("dotenv").config();

const connectDB = require("./config/db");
const analyzeQuery = require("./utils/queryAnalyzer");
const filterMovies = require("./services/filterService");

async function main() {

  await connectDB();

  const query = "Action movies after 2020";

  const filters = analyzeQuery(query);

  console.log("Filters:");
  console.log(filters);

  const movies = await filterMovies(filters);

  console.log("\nMovies Found:", movies.length);

  movies.slice(0,10).forEach(movie => {
    console.log(
      `${movie.title} (${movie.year}) ⭐ ${movie.rating}`
    );
  });

  process.exit();
}

main();