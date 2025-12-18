import fs from 'fs';
import path from 'path';
import pg from 'pg';
import { fileURLToPath } from 'url';

const { Client } = pg;

// Helper for ESM path resolution
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// DB Config (Match docker-compose.yml)
const dbConfig = {
    user: 'admin',
    host: '127.0.0.1',
    database: 'movielens_db',
    password: 'password123',
    port: 5432,
    ssl: false,
};

// Use provided title or heuristic
function infoTitle(m) {
    if (m.title) return m.title;
    if (!m.synopsis) return `Unknown Title (${m.id})`;
    // Backup: heuristic
    const match = m.synopsis.match(/^《(.+?)》/);
    if (match) {
        return match[1];
    }
    return `Unknown Title (${m.id})`;
}

async function importData() {
    const client = new Client(dbConfig);

    try {
        console.log('Connecting to database...');
        await client.connect();

        // Load JSON
        const jsonPath = path.join(__dirname, '../all_movies_detailed.json');
        console.log(`Reading JSON from ${jsonPath}...`);
        const rawData = fs.readFileSync(jsonPath, 'utf-8');
        const movies = JSON.parse(rawData);

        console.log(`Found ${movies.length} movies. Starting import...`);

        // Begin transaction
        await client.query('BEGIN');

        for (const m of movies) {
            // 1. Prepare Movie Data
            const movieTitle = infoTitle(m);
            const releaseDate = m.release_date ? m.release_date.replace(/\//g, '-') : null;
            const year = m.year && !isNaN(parseInt(m.year)) ? parseInt(m.year) : null;
            const duration = null; // No duration in this JSON? Check "crew"? No.

            // Insert Movie
            const insertMovieQuery = `
                INSERT INTO movies (movie_id, title, year, release_date, synopsis, official_link, created_at)
                VALUES ($1, $2, $3, $4, $5, $6, NOW())
                ON CONFLICT (movie_id) DO UPDATE 
                SET title = EXCLUDED.title, 
                    synopsis = EXCLUDED.synopsis,
                    updated_at = NOW()
                RETURNING movie_id;
            `;
            await client.query(insertMovieQuery, [
                m.id,
                movieTitle,
                year,
                releaseDate,
                m.synopsis,
                m.official_link
            ]);

            // 2. Process Crew (People & Roles)
            // Format: "胡媺(美術) ,王治德(剪輯)..."
            if (m.crew) {
                const crewItems = m.crew.split(',').map(s => s.trim()).filter(s => s);
                for (const item of crewItems) {
                    // Extract Name and Role: "Name(Role)"
                    const roleMatch = item.match(/(.+?)\((.+?)\)/);
                    if (roleMatch) {
                        const name = roleMatch[1].trim();
                        const roleDetails = roleMatch[2].trim();

                        // Upsert Person
                        const personRes = await client.query(`
                            INSERT INTO people (name) VALUES ($1) 
                            ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name 
                            RETURNING person_id
                        `, [name]);
                        const personId = personRes.rows[0].person_id;

                        // Insert Movie Crew Link
                        // Try to map roleDetails to a standard Category if possible, or just store as is
                        let mainRole = 'Crew';
                        if (roleDetails.includes('導演')) mainRole = 'Director';
                        else if (roleDetails.includes('編劇')) mainRole = 'Writer';
                        else if (roleDetails.includes('攝影')) mainRole = 'Cinematographer';
                        else if (roleDetails.includes('剪輯')) mainRole = 'Editor';
                        else if (roleDetails.includes('美術')) mainRole = 'Art Director';

                        await client.query(`
                            INSERT INTO movie_crew (movie_id, person_id, role, details)
                            VALUES ($1, $2, $3, $4)
                        `, [m.id, personId, mainRole, roleDetails]);
                    }
                }
            }

            // 3. Process Production Companies
            // Format: "Company A , Company B"
            if (m.production_company) {
                const companies = m.production_company.split(',').map(s => s.trim()).filter(s => s);
                for (const cName of companies) {
                    // Upsert Company
                    const compRes = await client.query(`
                        INSERT INTO companies (name) VALUES ($1)
                        ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
                        RETURNING company_id
                    `, [cName]);
                    const companyId = compRes.rows[0].company_id;

                    // Link
                    await client.query(`
                        INSERT INTO movie_companies (movie_id, company_id, role)
                        VALUES ($1, $2, 'Production')
                        ON CONFLICT DO NOTHING
                    `, [m.id, companyId]);
                }
            }

            // 4. Process Images
            if (m.sub_images && Array.isArray(m.sub_images)) {
                for (const url of m.sub_images) {
                    await client.query(`
                        INSERT INTO movie_assets (movie_id, asset_type, url)
                        VALUES ($1, 'still', $2)
                    `, [m.id, url]);
                }
            }

            // 5. Process Awards
            if (m.awards) {
                await client.query(`
                    INSERT INTO movie_awards (movie_id, award_name)
                    VALUES ($1, $2)
                `, [m.id, m.awards]);
            }
        }

        await client.query('COMMIT');
        console.log('Import completed successfully!');
    } catch (err) {
        console.error('Import process failed. Original error:', err);
        try {
            await client.query('ROLLBACK');
        } catch (rollbackErr) {
            console.error('Rollback failed (probably due to connection loss):', rollbackErr.message);
        }
    } finally {
        await client.end();
    }
}

importData();
