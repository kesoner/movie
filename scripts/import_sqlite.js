import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create SQLite DB
const dbPath = path.join(__dirname, '../database/movies.sqlite');
const db = new Database(dbPath);

console.log('Creating SQLite database...');

// Create Tables
db.exec(`
    CREATE TABLE IF NOT EXISTS movies (
        movie_id TEXT PRIMARY KEY,
        title TEXT,
        year INTEGER,
        release_date TEXT,
        synopsis TEXT,
        genre TEXT,
        official_link TEXT,
        poster_url TEXT
    );
    
    CREATE TABLE IF NOT EXISTS people (
        person_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE
    );
    
    CREATE TABLE IF NOT EXISTS movie_crew (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        movie_id TEXT,
        person_id INTEGER,
        role TEXT,
        details TEXT,
        FOREIGN KEY (movie_id) REFERENCES movies(movie_id),
        FOREIGN KEY (person_id) REFERENCES people(person_id)
    );
    
    CREATE TABLE IF NOT EXISTS movie_assets (
        asset_id INTEGER PRIMARY KEY AUTOINCREMENT,
        movie_id TEXT,
        asset_type TEXT,
        url TEXT,
        FOREIGN KEY (movie_id) REFERENCES movies(movie_id)
    );
`);

// Load JSON
const jsonPath = path.join(__dirname, '../all_movies_detailed.json');
console.log(`Reading JSON from ${jsonPath}...`);
const rawData = fs.readFileSync(jsonPath, 'utf-8');
const movies = JSON.parse(rawData);
console.log(`Loaded ${movies.length} movies.`);

// Prepare statements
const insertMovie = db.prepare(`
    INSERT OR REPLACE INTO movies (movie_id, title, year, release_date, synopsis, genre, official_link, poster_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertPerson = db.prepare(`
    INSERT OR IGNORE INTO people (name) VALUES (?)
`);

const getPerson = db.prepare(`SELECT person_id FROM people WHERE name = ?`);

const insertCrew = db.prepare(`
    INSERT INTO movie_crew (movie_id, person_id, role, details) VALUES (?, ?, ?, ?)
`);

const insertAsset = db.prepare(`
    INSERT INTO movie_assets (movie_id, asset_type, url) VALUES (?, ?, ?)
`);

// Helper
function infoTitle(m) {
    if (m.title) return m.title;
    if (!m.synopsis) return `Unknown Title (${m.id})`;
    const match = m.synopsis.match(/^《(.+?)》/);
    if (match) return match[1];
    return `Unknown Title (${m.id})`;
}

// Transaction for speed
const importAll = db.transaction(() => {
    for (const m of movies) {
        const title = infoTitle(m);
        const year = m.year && !isNaN(parseInt(m.year)) ? parseInt(m.year) : null;
        const releaseDate = m.release_date ? m.release_date.replace(/\//g, '-') : null;
        const posterUrl = (m.sub_images && m.sub_images.length > 0) ? m.sub_images[0] : null;

        insertMovie.run(m.id, title, year, releaseDate, m.synopsis, m.genre, m.official_link, posterUrl);

        // Crew
        if (m.crew) {
            const items = m.crew.split(',').map(s => s.trim()).filter(s => s);
            for (const item of items) {
                const match = item.match(/(.+?)\((.+?)\)/);
                if (match) {
                    const pName = match[1].trim();
                    const roleDetails = match[2].trim();

                    insertPerson.run(pName);
                    const row = getPerson.get(pName);
                    if (row) {
                        let mainRole = 'Crew';
                        if (roleDetails.includes('導演')) mainRole = 'Director';
                        else if (roleDetails.includes('編劇')) mainRole = 'Writer';
                        else if (roleDetails.includes('攝影')) mainRole = 'Cinematographer';
                        else if (roleDetails.includes('剪輯')) mainRole = 'Editor';
                        else if (roleDetails.includes('美術')) mainRole = 'Art Director';

                        insertCrew.run(m.id, row.person_id, mainRole, roleDetails);
                    }
                }
            }
        }

        // Assets (Images)
        if (m.sub_images && Array.isArray(m.sub_images)) {
            for (const url of m.sub_images) {
                insertAsset.run(m.id, 'still', url);
            }
        }

        // Assets (Videos - YouTube)
        if (m.videos && Array.isArray(m.videos)) {
            for (const url of m.videos) {
                insertAsset.run(m.id, 'video', url);
            }
        }
    }
});

importAll();
console.log('SQLite import completed!');

// Verify
const count = db.prepare('SELECT COUNT(*) as cnt FROM movies').get();
console.log(`Total movies in DB: ${count.cnt}`);

db.close();
