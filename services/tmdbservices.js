const axios = require('axios');
const fallback = require('../utils/fallback');

const instance = axios.create({
  baseURL: 'https://api.themoviedb.org/3',
  headers: { Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}` }
});

exports.discoverMovies = async () => {
  try {
    const res = await instance.get('/discover/movie', { params: { page: 1 } });
    return res.data.results.slice(0, 500);
  } catch (e) {
    console.log('Using fallback discover data');
    return fallback.discover.results;
  }
};

exports.getMovieDetails = async (id) => {
  try {
    const res = await instance.get(`/movie/${id}`);
    return res.data;
  } catch (e) { return null; }
};

exports.getCredits = async (id) => {
  try {
    const res = await instance.get(`/movie/${id}/credits`);
    return res.data.cast;
  } catch (e) { return []; }
};
