const db = db.getSiblingDB("spotify");

print("=== ЧАСТИНА 3: АНАЛІТИКА ===\n");

print("--- Завдання 1. Топ-10 популярних виконавців ---");
const topArtists = db.tracks.aggregate([
  { $unwind: "$artists" },
  {
    $group: {
      _id: "$artists",
      track_count: { $sum: 1 },
      avg_popularity: { $avg: "$popularity" }
    }
  },
  { $match: { track_count: { $gte: 5 } } },
  { $sort: { avg_popularity: -1 } },
  { $limit: 10 },
  {
    $project: {
      _id: 0,
      artist: "$_id",
      avg_popularity: { $round: ["$avg_popularity", 1] }
    }
  }
]).toArray();
printjson(topArtists);


print("\n--- Завдання 2. Розподіл треків за настроєм ---");
const moodDistribution = db.tracks.aggregate([
  {
    $project: {
      mood: {
        $cond: {
          if: { $gte: ["$audio_features.valence", 0.5] },
          then: { $cond: { if: { $gte: ["$audio_features.energy", 0.5] }, then: "happy", else: "calm" } },
          else: { $cond: { if: { $gte: ["$audio_features.energy", 0.5] }, then: "angry", else: "sad" } }
        }
      }
    }
  },
  {
    $group: {
      _id: "$mood",
      count: { $sum: 1 }
    }
  },
  {
    $project: {
      _id: 0,
      mood: "$_id",
      count: 1
    }
  }
]).toArray();
printjson(moodDistribution);


print("\n--- Завдання 3. Найбільш танцювальний жанр ---");
const danceableGenres = db.tracks.aggregate([
  {
    $group: {
      _id: "$track_genre",
      count: { $sum: 1 },
      avg_danceability: { $avg: "$audio_features.danceability" },
      avg_energy: { $avg: "$audio_features.energy" },
      avg_valence: { $avg: "$audio_features.valence" }
    }
  },
  { $match: { count: { $gte: 100 } } },
  { $sort: { avg_danceability: -1 } },
  { $limit: 5 },
  {
    $project: {
      _id: 0,
      genre: "$_id",
      avg_danceability: { $round: ["$avg_danceability", 3] },
      avg_energy: { $round: ["$avg_energy", 3] },
      avg_valence: { $round: ["$avg_valence", 3] },
      tracks_in_genre: "$count"
    }
  }
]).toArray();
printjson(danceableGenres);