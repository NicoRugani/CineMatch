import { cookies } from 'next/headers';
import pool from './db';

// Only these developer-defined table names are interpolated into SQL.
const fields = { watched: 'watchedAt', favorites: 'likedAt', watchlist: 'watchlistedAt' };

async function profileId() {
  return (await cookies()).get('cinematch_session')?.value;
}

function privateJson(body, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

// One query gives the client a consistent snapshot, even for movies in multiple lists.
async function readEntries(db, userId, tmdbId) {
  const memberships = Object.keys(fields).map(table =>
    `SELECT movie_id, '${table}' AS kind, UNIX_TIMESTAMP(collection_added_at) AS added
     FROM ${table} WHERE user_id = ?`
  ).join(' UNION ALL ');

  const params = Object.keys(fields).map(() => userId);
  if (tmdbId !== undefined) params.push(tmdbId);
  const [rows] = await db.query(
    `SELECT m.tmdb_id, m.title, m.year, m.poster_path, m.overview,
            DATE_FORMAT(m.release_date, '%Y-%m-%d') AS release_date, s.kind, s.added
     FROM (${memberships}) s JOIN movies m ON m.id = s.movie_id
     ${tmdbId === undefined ? '' : 'WHERE m.tmdb_id = ?'}`, params
  );

  const entries = new Map();
  for (const row of rows) {
    const id = Number(row.tmdb_id);
    if (!entries.has(id)) {
      entries.set(id, {
        movie: {
          id, title: row.title, poster_path: row.poster_path,
          // Legacy movie rows can have only a release year.
          release_date: row.release_date ?? (row.year ? String(row.year) : null),
          overview: row.overview,
        },
        watchedAt: null, likedAt: null, watchlistedAt: null,
      });
    }
    entries.get(id)[fields[row.kind]] = new Date(Number(row.added) * 1000).toISOString();
  }
  return [...entries.values()];
}

export async function getCollection(table) {
  try {
    const userId = await profileId();
    if (!userId) return privateJson({ error: 'No session' }, 401);
    const entries = await readEntries(pool, userId);
    if (!table) return privateJson(entries);

    // Keep the original list API available to callers using its poster/date aliases.
    return privateJson(entries.filter(entry => entry[fields[table]]).map(entry => ({
      id: entry.movie.id, title: entry.movie.title, poster: entry.movie.poster_path,
      date: entry.movie.release_date ? Number(entry.movie.release_date.slice(0, 4)) : null,
      addedAt: entry[fields[table]],
    })));
  } catch (error) {
    console.error('Loading movie collection failed', error);
    return privateJson({ error: 'Could not load collection' }, 500);
  }
}

async function applyMembership(db, table, add, userId, movieId) {
  if (add) {
    // Repeated saves keep the original date, even for a legacy table without a unique pair.
    await db.query(
      `INSERT INTO ${table} (user_id, movie_id)
       SELECT ?, ? WHERE NOT EXISTS (
         SELECT 1 FROM ${table} WHERE user_id = ? AND movie_id = ?
       )`, [userId, movieId, userId, movieId]
    );
  } else {
    await db.query(`DELETE FROM ${table} WHERE user_id = ? AND movie_id = ?`, [userId, movieId]);
  }
}

export async function changeCollection(req, table, add) {
  let db;
  try {
    const userId = await profileId();
    if (!userId) return privateJson({ error: 'No session' }, 401);
    const body = await req.json().catch(() => null);
    const tmdbId = Number(body?.tmdbId);
    if (!Number.isSafeInteger(tmdbId) || tmdbId < 1 ||
        (add && (typeof body.title !== 'string' || !body.title.trim()))) {
      return privateJson({ error: 'A movie ID and, for saves, a title are required' }, 400);
    }

    db = await pool.getConnection();
    await db.beginTransaction();
    // The user-row write serializes conflicting actions for this profile.
    await db.query('INSERT INTO users (id) VALUES (?) ON DUPLICATE KEY UPDATE id = VALUES(id)', [userId]);

    if (add) {
      const releaseDate = /^\d{4}-\d{2}-\d{2}$/.test(body.release_date) ? body.release_date : null;
      const year = body.year ?? releaseDate?.slice(0, 4) ?? null;
      await db.query(
        `INSERT INTO movies (tmdb_id, title, year, poster_path, release_date, overview)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title = VALUES(title), year = COALESCE(VALUES(year), year),
           poster_path = COALESCE(VALUES(poster_path), poster_path),
           release_date = COALESCE(VALUES(release_date), release_date),
           overview = COALESCE(VALUES(overview), overview)`,
        [tmdbId, body.title, year, body.poster_path ?? null, releaseDate, body.overview ?? null]
      );
    }

    const [movies] = await db.query('SELECT id FROM movies WHERE tmdb_id = ?', [tmdbId]);
    if (movies.length) {
      const movieId = movies[0].id;
      // Like also marks Watched. Unwatch clears Like. Watchlist stays independent.
      if (table === 'favorites' && add) await applyMembership(db, 'watched', true, userId, movieId);
      if (table === 'watched' && !add) await applyMembership(db, 'favorites', false, userId, movieId);
      await applyMembership(db, table, add, userId, movieId);
    }
    const [entry] = await readEntries(db, userId, tmdbId);
    await db.commit();
    return privateJson({ success: true, entry: entry ?? null });
  } catch (error) {
    if (db) await db.rollback();
    console.error('Saving movie collection failed', error);
    return privateJson({ error: 'Could not save collection' }, 500);
  } finally {
    db?.release();
  }
}
