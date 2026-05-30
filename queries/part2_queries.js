const db = db.getSiblingDB("spotify");

print("=== ЧАСТИНА 2: ЗАПИТИ ДО ДАНИХ ===\n");

print("--- Завдання 1. Треки для вечірки ---");
const partyTracks = db.tracks.find({
  "audio_features.danceability": { $gt: 0.7 },
  "audio_features.energy": { $gt: 0.7 },
  duration_ms: { $gte: 180000, $lte: 300000 }
}).limit(5).toArray();
printjson(partyTracks);


print("\n--- Завдання 2. Виконавці, у яких усі треки популярні ---");
const popularArtists = db.tracks.aggregate([
  { $unwind: "$artists" },
  {
    $group: {
      _id: "$artists",
      total_tracks: { $sum: 1 },
      min_popularity: { $min: "$popularity" },
      avg_popularity: { $avg: "$popularity" }
    }
  },
  {
    $match: {
      total_tracks: { $gte: 3 },
      min_popularity: { $gte: 60 }
    }
  },
  {
    $sort: { avg_popularity: -1 }
  },
  { $limit: 20 },
  {
    $project: {
      _id: 0,
      artist: "$_id",
      total_tracks: 1,
      min_popularity: 1,
      avg_popularity: { $round: ["$avg_popularity", 1] }
    }
  }
]).toArray();
printjson(popularArtists);


print("\n--- Завдання 3. Нетипові треки за темпом ---");
const outlierTracks = db.tracks.aggregate([
  {
    $group: {
      _id: "$track_genre",
      avg_tempo: { $avg: "$audio_features.tempo" },
      std_dev: { $stdDevPop: "$audio_features.tempo" },
      tracks: { $push: "$$ROOT" }
    }
  },
  {
    $project: {
      genre: "$_id",
      avg_tempo: { $round: ["$avg_tempo", 1] },
      outlier_threshold: { $add: ["$avg_tempo", { $multiply: [2, "$std_dev"] }] },
      tracks: 1
    }
  },
  { $unwind: "$tracks" },
  {
    $match: {
      $expr: { $gt: ["$tracks.audio_features.tempo", "$outlier_threshold"] }
    }
  },
  {
    $group: {
      _id: "$genre",
      genre: { $first: "$genre" },
      avg_tempo: { $first: "$avg_tempo" },
      outlier_threshold: { $first: "$outlier_threshold" },
      outlier_tracks: {
        $push: {
          _id: "$tracks._id",
          track_name: "$tracks.track_name",
          popularity: "$tracks.popularity",
          artists: "$tracks.artists",
          audio_features: { tempo: "$tracks.audio_features.tempo" }
        }
      }
    }
  },
  {
    $project: {
      _id: 0,
      genre: 1,
      avg_tempo: 1,
      outlier_threshold: { $round: ["$outlier_threshold", 1] },
      outlier_tracks: 1
    }
  },
  { $limit: 3 }
]).toArray();
printjson(outlierTracks);


print("\n--- Завдання 4. Треки для фонової роботи ---");
const backgroundTracks = db.tracks.find({
  "audio_features.loudness": { $lt: -10 },
  "audio_features.speechiness": { $lt: 0.1 },
  "audio_features.instrumentalness": { $gt: 0.5 },
  explicit: false
}).limit(5).toArray();
printjson(backgroundTracks);