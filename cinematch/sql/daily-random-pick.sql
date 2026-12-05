-- Keep the TMDB response so later visitors can load the card directly from MariaDB.
CREATE TABLE IF NOT EXISTS daily_random_pick (
  pick_date DATE PRIMARY KEY,
  movie_json JSON NOT NULL
);
