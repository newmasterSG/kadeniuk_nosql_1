const db = db.getSiblingDB("spotify");

print("=== ЧАСТИНА 4: ІНДЕКСИ ТА ОПТИМІЗАЦІЯ ===\n");

print("--- Завдання 1: Оптимізація запиту (Жанр + Танцювальність) ---");

print("1. План виконання БЕЗ ІНДЕКСУ:");
const expBefore1 = db.tracks.find({
  track_genre: "pop",
  "audio_features.danceability": { $gte: 0.7 }
}).sort({ popularity: -1 }).explain("executionStats");

printjson(expBefore1.executionStats);

print("\nСтворення індексу: { track_genre: 1, popularity: -1, 'audio_features.danceability': 1 }...");
db.tracks.createIndex({
  track_genre: 1,
  popularity: -1,
  "audio_features.danceability": 1
});

print("2. План виконання З ІНДЕКСОМ:");
const expAfter1 = db.tracks.find({
  track_genre: "pop",
  "audio_features.danceability": { $gte: 0.7 }
}).sort({ popularity: -1 }).explain("executionStats");

printjson(expAfter1.executionStats);


print("\n--- Завдання 2: Складений індекс для фонового пошуку ---");
print("Створення індексу для фонової роботи...");
db.tracks.createIndex({
  "audio_features.instrumentalness": 1,
  "audio_features.speechiness": 1,
  explicit: 1
});

print("Перевірка використання індексу через explain():");
const expBackground = db.tracks.find({
  "audio_features.instrumentalness": { $gt: 0.5 },
  "audio_features.speechiness": { $lt: 0.1 },
  explicit: false
}).explain("executionStats");

printjson(expBackground.queryPlanner.winningPlan);