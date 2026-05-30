const dbName = "spotify";
const db = db.getSiblingDB(dbName);

print("--- Початок трансформації даних ---");

db.tracks.drop();
print("Колекція 'tracks' очищена.");

db.tracks_raw.aggregate([
  {
    $project: {
      track_id: 1,
      track_name: 1,
      album_name: 1,
      explicit: 1,
      popularity: 1,
      duration_ms: 1,
      track_genre: 1,
      artists: {
        $map: {
          input: { $split: [{ $ifNull: ["$artists", ""] }, ";"] },
          as: "artist",
          in: { $trim: { input: "$$artist" } }
        }
      },
      audio_features: {
        danceability: "$danceability",
        energy: "$energy",
        loudness: "$loudness",
        speechiness: "$speechiness",
        acousticness: "$acousticness",
        instrumentalness: "$instrumentalness",
        liveness: "$liveness",
        valence: "$valence",
        tempo: "$tempo",
        key: "$key",
        mode: "$mode",
        time_signature: "$time_signature"
      },
      duration_sec: {
        $round: [{ $divide: ["$duration_ms", 1000] }, 1]
      },
      popularity_tier: {
        $switch: {
          branches: [
            { case: { $gte: ["$popularity", 70] }, then: "high" },
            { case: { $gte: ["$popularity", 40] }, then: "medium" }
          ],
          default: "low"
        }
      }
    }
  },
  {
    $match: {
      artists: { $ne: [""] }
    }
  },
  {
    $out: "tracks"
  }
]);

const count = db.tracks.countDocuments({});
print(`Трансформацію завершено. Успішно збережено документів у 'tracks': ${count}`);

print("\nПриклад трансформованого документа:");
printjson(db.tracks.findOne());