import pool from '@/lib/db';

export async function GET() {
  try {
    // Get a random movie from the movies table
    const [rows] = await pool.query(
      `SELECT tmdb_id AS id, title, poster_path AS poster, year AS date
       FROM movies
       ORDER BY RAND()
       LIMIT 1`
    );

    if (!rows.length) {
      return Response.json({ error: 'No movies in database' }, { status: 404 });
    }

    return Response.json(rows[0]);
  } catch (err) {
    console.error(err);
    return Response.json({ error: 'Database error' }, { status: 500 });
  }
}