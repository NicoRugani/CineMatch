-- TMDB titles and overviews can contain characters outside the original latin1 schema.
ALTER TABLE movies CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
