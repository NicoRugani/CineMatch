-- Apply once to the CineMatch MariaDB schema before deploying the collection routes.
-- Older memberships without a recorded timestamp share the migration time.
ALTER TABLE watched ADD COLUMN IF NOT EXISTS collection_added_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);
ALTER TABLE favorites ADD COLUMN IF NOT EXISTS collection_added_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);
ALTER TABLE watchlist ADD COLUMN IF NOT EXISTS collection_added_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);
ALTER TABLE movies
  ADD COLUMN IF NOT EXISTS release_date DATE NULL,
  ADD COLUMN IF NOT EXISTS overview TEXT NULL;

-- Preserve Likes saved by the older route, which did not also mark them watched.
INSERT INTO watched (user_id, movie_id, collection_added_at)
SELECT f.user_id, f.movie_id, f.collection_added_at
FROM favorites f
LEFT JOIN watched w ON w.user_id = f.user_id AND w.movie_id = f.movie_id
WHERE w.movie_id IS NULL;
