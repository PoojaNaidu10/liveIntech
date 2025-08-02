var express = require('express'),
    router = express.Router(),
    Movie = require("../models/movie"),
    Genre = require("../models/genre"),
    Cast = require("../models/cast"),
    tmdbService = require("../services/tmdbservices"),
    apiResponse = require("../utils/apiResponse"),
    apiError = require("../utils/apiErrors"),
    mongoose = require('mongoose'),
    ObjectId = mongoose.Types.ObjectId


const importMovies = async function(req, res) {
    try {
        const movies = await tmdbService.discoverMovies();
        console.log("----movies-----",movies)
        for (const m of movies) {
            const details = await tmdbService.getMovieDetails(m.id);
            if (!details) continue;

            for (const g of details.genres) {
                await Genre.updateOne({ id: g.id }, { name: g.name }, { upsert: true });
            }

            const castList = await tmdbService.getCredits(m.id);
            const savedCastIds = [];
            for (const c of castList.slice(0, 5)) {
                await Cast.updateOne({ id: c.id }, {
                    name: c.name,
                    character: c.character,
                    profile_path: c.profile_path
                }, { upsert: true });
                savedCastIds.push(c.id);
            }

            await Movie.updateOne({ id: m.id }, {
                title: m.title,
                overview: m.overview,
                release_date: m.release_date,
                popularity: m.popularity,
                vote_average: m.vote_average,
                vote_count: m.vote_count,
                revenue: details.revenue || 0,
                genres: details.genres.map(g => g.id),
                cast: savedCastIds
            }, { upsert: true });
        }
        return apiResponse.sendResponse({ message: "Imported 500 movies successfully" }, 200, res);
    } catch (err) {
        console.error("-------err-------", err);
        return apiResponse.sendError(apiError.APPLICATION.INTERNAL_ERROR, null, 500, res);
    }
}


// const getAllMovies = async function(req, res) {
//     try {
//         let { page=1, limit=10, year, genres, without_genres, sort, search } = req.query;
//         page = parseInt(page);
//         limit = parseInt(limit);

//         let query = {};

//         if (year) query.release_date = { $regex: `^${year}` };

//         if (genres) query.genres = { $in: genres.split(',').map(Number) };

//         if (without_genres) query.genres = { $nin: without_genres.split(',').map(Number) };

//         if (search) {
//             const castIds = await Cast.find({ name: { $regex: search, $options: 'i' } }, { id: 1 }).lean();
//             const castIdList = castIds.map(c => c.id);
//             query.$or = [
//                 { title: { $regex: search, $options: 'i' } },
//                 { cast: { $in: castIdList } }
//             ];
//         }

//         let sortObj = {};
//         if (sort) sortObj[sort.replace('-', '')] = sort.startsWith('-') ? -1 : 1;

//         const totalDocs = await Movie.countDocuments(query);
//         const movieList = await Movie.find(query)
//             .sort(sortObj)
//             .skip((page-1)*limit)
//             .limit(limit)
//             .populate('genres')
//             .populate('cast');

//         return apiResponse.sendResponse({ total: totalDocs, movieList: movieList }, 200, res);
//     } catch (err) {
//         console.error("-------err-------", err);
//         return apiResponse.sendError(apiError.APPLICATION.INTERNAL_ERROR, null, 500, res);
//     }
// }

const getAllMovies = async function(req, res) {
    try {
        let { page=1, limit=10, year, genres, without_genres, sort, search } = req.query;
        page = parseInt(page);
        limit = parseInt(limit);

        let query = {};

        // Filter by year
        if (year) {
            query.release_date = { $regex: `^${year}` };
        }

        // Filter by genres
        if (genres) {
            query.genres = { $in: genres.split(',').map(Number) };
        }

        // Filter by without_genres
        if (without_genres) {
            query.genres = { $nin: without_genres.split(',').map(Number) };
        }

        // Search in title & cast
        if (search) {
            const castIds = await Cast.find({ name: { $regex: search, $options: 'i' } }, { id: 1 }).lean();
            const castIdList = castIds.map(c => c.id);
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { cast: { $in: castIdList } }
            ];
        }

        // Sort
        let sortObj = {};
        if (sort) {
            const field = sort.replace('-', '');
            const dir = sort.startsWith('-') ? -1 : 1;
            sortObj[field] = dir;
        }

        // Total count before pagination
        const totalDocs = await Movie.countDocuments(query);

        // Fetch with pagination + populate
        const movieList = await Movie.find(query)
            .sort(sortObj)
            .skip((page - 1) * limit)
            .limit(limit)
            .populate('genres')
            .populate('cast');

        return apiResponse.sendResponse({ total: totalDocs, movieList }, 200, res);
    } catch (err) {
        console.error("-------err-------", err);
        return apiResponse.sendError(apiError.APPLICATION.INTERNAL_ERROR, null, 500, res);
    }
}

router.get('/movie/importMovies', importMovies)
router.get('/movie/getAllMovies', getAllMovies)


module.exports = router;
