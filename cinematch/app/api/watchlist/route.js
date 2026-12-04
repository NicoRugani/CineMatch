import pool from '@/lib/db';
import { cookies } from 'next/headers';

async function getUserId() {
  const cookieStore = await cookies();
  const session = cookieStore.get('cinematch_session');
  return session?.value || null;
}

export async function POST(req) {
  try {
    const userId = await getUserId();
    if (!userId) return Response.json({ error: 'No session' }, { status: 401 });

    const { tmdbId, title, year, poster_path } = await req.json();

    await pool.query('INSERT IGNORE INTO users (id) VALUES (?)', [userId]);

    await pool.query(
      `INSERT INTO movies (tmdb_id, title, year, poster_path)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title)`,
      [tmdbId, title, year, poster_path]
    );

    const [rows] = await pool.query('SELECT id FROM movies WHERE tmdb_id = ?', [tmdbId]);
    const movieId = rows[0].id;

    await pool.query('INSERT IGNORE INTO watchlist (user_id, movie_id) VALUES (?, ?)', [userId, movieId]);

    return Response.json({ success: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: 'Database error' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const userId = await getUserId();
    if (!userId) return Response.json({ error: 'No session' }, { status: 401 });

    const [rows] = await pool.query(
      `SELECT m.tmdb_id AS id, m.title, m.poster_path AS poster, m.year AS date
       FROM watchlist w
       JOIN movies m ON w.movie_id = m.id
       WHERE w.user_id = ?`,
      [userId]
    );

    return Response.json(rows);
  } catch (err) {
    console.error(err);
    return Response.json({ error: 'Database error' }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const userId = await getUserId();
    if (!userId) return Response.json({ error: 'No session' }, { status: 401 });

    const { tmdbId } = await req.json();

    const [rows] = await pool.query('SELECT id FROM movies WHERE tmdb_id = ?', [tmdbId]);
    if (!rows.length) return Response.json({ success: true });

    await pool.query('DELETE FROM watchlist WHERE user_id = ? AND movie_id = ?', [userId, rows[0].id]);

    return Response.json({ success: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: 'Database error' }, { status: 500 });
  }
}