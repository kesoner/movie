import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { getHotRanking, getContentBasedRecommendations } from './recommendation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// Connect to SQLite
const dbPath = path.join(__dirname, '../database/movies.sqlite');
const db = new Database(dbPath, { readonly: false });

console.log('Connected to SQLite database.');

const mapMovie = (row) => ({
    id: row.movie_id,
    title: row.title || `Movie ${row.movie_id}`,
    description: row.synopsis || "",
    thumbnailUrl: row.poster_url || "https://placehold.co/600x400?text=No+Image",
    videoUrl: row.official_link || "",
    videos: row.first_video ? [row.first_video] : [],
    genre: row.genre ? [row.genre] : ["Drama"],
    director: "Unknown",
    year: row.year || 2025,
    rating: row.calculated_rating || 8.0,
    cast: [],
});

// --- Password hashing (Node built-in scrypt, no extra dependency) ---
function hashPassword(password) {
    const salt = crypto.randomBytes(16);
    const hash = crypto.scryptSync(password, salt, 64);
    return ['scrypt', salt.toString('base64'), hash.toString('base64')].join('$');
}

function verifyPassword(password, stored) {
    if (typeof stored !== 'string') return false;
    const [scheme, saltB64, hashB64] = stored.split('$');
    if (scheme !== 'scrypt' || !saltB64 || !hashB64) return false;
    const expected = Buffer.from(hashB64, 'base64');
    const actual = crypto.scryptSync(password, Buffer.from(saltB64, 'base64'), expected.length);
    return crypto.timingSafeEqual(actual, expected);
}

// --- API Endpoints ---

// POST /api/users/register
app.post('/api/users/register', (req, res) => {
    const { username, email, password, preferences } = req.body;
    if (typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({ error: '密碼至少需要 8 個字元' });
    }
    try {
        const stmt = db.prepare('INSERT INTO users (username, email, password, preferences) VALUES (?, ?, ?, ?)');
        const info = stmt.run(username, email, hashPassword(password), JSON.stringify(preferences || []));
        res.json({ id: info.lastInsertRowid, username, email, preferences });
    } catch (err) {
        if (err.message.includes('UNIQUE')) return res.status(409).json({ error: 'Email already exists' });
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// POST /api/users/login
app.post('/api/users/login', (req, res) => {
    const { email, password } = req.body;
    try {
        const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
        if (row && typeof password === 'string' && verifyPassword(password, row.password)) {
            let prefs = [];
            try { prefs = JSON.parse(row.preferences); } catch (e) { }

            res.json({
                id: row.id,
                username: row.username,
                email: row.email,
                preferences: prefs
            });
        } else {
            res.status(401).json({ error: '帳號或密碼錯誤' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// GET /api/users/:id/history
app.get('/api/users/:id/history', (req, res) => {
    try {
        // Join user_actions with movies to get details
        const rows = db.prepare(`
            SELECT ua.*, m.title, m.poster_url 
            FROM user_actions ua
            LEFT JOIN movies m ON ua.target = m.movie_id
            WHERE ua.user_id = ? AND ua.action_type = 'VIEW_MOVIE'
            ORDER BY ua.created_at DESC
            LIMIT 20
        `).all(req.params.id);

        const history = rows.map(r => ({
            actionId: r.action_id,
            movieId: r.target,
            title: r.title || 'Unknown Title',
            posterUrl: r.poster_url || "https://placehold.co/100x150",
            duration: r.duration,
            timestamp: r.created_at
        }));

        res.json(history);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// POST /api/tracking
app.post('/api/tracking', (req, res) => {
    const { user_id, action_type, target, duration, meta } = req.body;
    try {
        const stmt = db.prepare('INSERT INTO user_actions (user_id, action_type, target, duration, meta_data) VALUES (?, ?, ?, ?, ?)');
        stmt.run(user_id || null, action_type, target || "", duration || 0, JSON.stringify(meta || {}));
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(200).json({ success: false });
    }
});

// GET /api/movies
app.get('/api/movies', (req, res) => {
    try {
        const rows = db.prepare(`
            SELECT m.*, 
            (SELECT url FROM movie_assets ma WHERE ma.movie_id = m.movie_id AND ma.asset_type='video' LIMIT 1) as first_video
            FROM movies m 
            LIMIT 50
        `).all();
        const movies = rows.map(mapMovie);
        res.json(movies);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// GET /api/movies/search - 搜尋電影
app.get('/api/movies/search', (req, res) => {
    try {
        const { q, limit = 20 } = req.query;
        if (!q || q.trim() === '') {
            return res.json([]);
        }

        const searchTerm = `%${q.trim()}%`;
        const rows = db.prepare(`
            SELECT m.*, 
            (SELECT url FROM movie_assets ma WHERE ma.movie_id = m.movie_id AND ma.asset_type='video' LIMIT 1) as first_video
            FROM movies m 
            WHERE m.title LIKE ? 
               OR m.synopsis LIKE ? 
               OR m.genre LIKE ?
            ORDER BY m.year DESC
            LIMIT ?
        `).all(searchTerm, searchTerm, searchTerm, parseInt(limit));

        const movies = rows.map(mapMovie);
        res.json(movies);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// GET /api/recommendations
app.get('/api/recommendations', (req, res) => {
    try {
        const allCandidates = db.prepare(`SELECT * FROM movies`).all();
        const rankedMovies = getHotRanking(allCandidates, 12);
        const response = rankedMovies.map(mapMovie);
        res.json(response);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// POST /api/rag/recommendations
app.post('/api/rag/recommendations', (req, res) => {
    try {
        const { movie_id, limit } = req.body;
        if (!movie_id) return res.status(400).json({ error: 'movie_id required' });

        const targetRow = db.prepare('SELECT * FROM movies WHERE movie_id = ?').get(movie_id);
        if (!targetRow) return res.status(404).json({ error: 'Movie not found' });

        const allCandidates = db.prepare('SELECT * FROM movies').all();
        const rawRecs = getContentBasedRecommendations(targetRow, allCandidates, limit || 3);

        const recommendations = rawRecs.map(r => ({
            movie: mapMovie(r.movie),
            similarityScore: r.similarityScore,
            reason: r.reason
        }));

        res.json({
            recommendations,
            contextUsed: "基於內容的類型與年份權重分析 (Content-Based Filtering)"
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// GET /api/movies/:id
app.get('/api/movies/:id', (req, res) => {
    try {
        const row = db.prepare(`SELECT * FROM movies WHERE movie_id = ?`).get(req.params.id);
        if (!row) return res.status(404).json({ error: 'Movie not found' });

        const crew = db.prepare(`
            SELECT p.name, mc.role, mc.details 
            FROM movie_crew mc JOIN people p ON mc.person_id = p.person_id 
            WHERE mc.movie_id = ?
        `).all(req.params.id);

        const assets = db.prepare(`
            SELECT url, asset_type FROM movie_assets WHERE movie_id = ?
        `).all(req.params.id);

        const directors = crew.filter(c => c.role === 'Director').map(c => c.name);
        const cast = crew.filter(c => c.role === 'Cast' || c.role === 'Crew').slice(0, 5).map(c => c.name);

        res.json({
            id: row.movie_id,
            title: row.title || `Movie ${row.movie_id}`,
            description: row.synopsis || "",
            thumbnailUrl: row.poster_url || "https://placehold.co/600x400?text=No+Image",
            videoUrl: row.official_link || "",
            genre: row.genre ? [row.genre] : ["Drama"],
            director: directors.length > 0 ? directors.join(', ') : "Unknown",
            year: row.year || 2025,
            rating: 8.0,
            cast: cast,
            releaseDate: row.release_date,
            officialLink: row.official_link,
            images: assets.filter(a => a.asset_type === 'still').map(a => a.url),
            videos: assets.filter(a => a.asset_type === 'video').map(a => a.url),
            allCrew: crew,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

app.listen(port, () => {
    console.log(`Backend server running at http://localhost:${port}`);
});
