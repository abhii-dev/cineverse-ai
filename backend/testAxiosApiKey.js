require("dotenv").config();
const axios = require("axios");

async function test() {
  try {
    const response = await axios.get(
      "https://api.themoviedb.org/3/movie/popular",
      {
        params: {
          api_key: process.env.TMDB_API_KEY,
          page: 1,
        },
        timeout: 30000,
      }
    );

    console.log("✅ Success");
    console.log(response.data.results[0].title);
  } catch (err) {
    console.log("Message:", err.message);
    console.log("Code:", err.code);
    console.log("Status:", err.response?.status);
    console.log("Response:", err.response?.data);
  }
}

test();