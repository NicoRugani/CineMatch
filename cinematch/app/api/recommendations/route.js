import pool from '@/lib/db';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return Response.json({ error: 'userId required' }, { status: 400 });
    }

    // Get the user's favorited movies
    const [liked] = await pool.query(
      `SELECT m.tmdb_id, m.genres, m.vote_average
       FROM favorites f
       JOIN movies m ON f.movie_id = m.id
       WHERE f.user_id = ?`,
      [userId]
    );

    if (!liked.length) {
      // No favorites yet — return some popular movies as fallback
      const [popular] = await pool.query(
        `SELECT tmdb_id AS id, title, poster_path AS poster, year AS date
         FROM movies
         ORDER BY vote_average DESC
         LIMIT 10`
      );
      return Response.json(popular);
    }

    // Return other high-rated movies, excluding ones they already liked
    const likedIds = liked.map(m => m.tmdb_id);
    const [recs] = await pool.query(
      `SELECT tmdb_id AS id, title, poster_path AS poster, year AS date, vote_average
       FROM movies
       WHERE tmdb_id NOT IN (?)
       ORDER BY vote_average DESC
       LIMIT 10`,
      [likedIds]
    );

    return Response.json(recs);
  } catch (err) {
    console.error(err);
    return Response.json({ error: 'Database error' }, { status: 500 });
  }
}