const analyzeQuery = require("./utils/queryAnalyzer");

const tests = [
  "Action movies after 2020",
  "Comedy under 2 hours",
  "Sci-fi movies above 8",
  "Drama before 2010",
  "Action thriller after 2018 under 150 minutes",
  "Movies directed by Christopher Nolan",
];

for (const query of tests) {
  console.log("\n====================");
  console.log(query);
  console.log(analyzeQuery(query));
}