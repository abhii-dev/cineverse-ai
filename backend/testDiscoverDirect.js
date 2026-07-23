require("dotenv").config();
const axios = require("axios");

async function test() {
  try {
    const response = await axios.get(
      "https://api.themoviedb.org/3/discover/movie",
      {
        headers: {
          Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
          Accept: "application/json",
        },
        params: {
          page: 1,
          language: "en-US",
        },
        timeout: 30000,
      }
    );

    console.log("SUCCESS");
    console.log(response.data.total_pages);
    console.log(response.data.results[0].title);
  } catch (err) {
    console.log("Message:", err.message);
    console.log("Code:", err.code);
    console.log("Status:", err.response?.status);
    console.log("Data:", err.response?.data);
  }
}

test();