import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read JSON
const jsonPath = path.join(__dirname, '../all_movies_detailed.json');
console.error(`Reading ${jsonPath}...`); // Log to stderr so stdout is clean for piping
const rawData = fs.readFileSync(jsonPath, 'utf-8');
const movies = JSON.parse(rawData);

console.error(`Loaded ${movies.length} movies.`);

// In-memory maps for IDs
const personMap = new Map(); // Name -> ID
let personIdCounter = 1;

const companyMap = new Map(); // Name -> ID
let companyIdCounter = 1;

const genreMap = new Map(); // Name -> ID
let genreIdCounter = 1;

function getPersonId(name) {
    if (!name) return null;
    const key = name.trim();
    if (!personMap.has(key)) {
        personMap.set(key, personIdCounter++);
    }
    return personMap.get(key);
}

function getCompanyId(name) {
    if (!name) return null;
    const key = name.trim();
    if (!companyMap.has(key)) {
        companyMap.set(key, companyIdCounter++);
    }
    return companyMap.get(key);
}

// Escape SQL string
function sqlEsc(str) {
    if (str === null || str === undefined) return 'NULL';
    return "'" + str.replace(/'/g, "''").replace(/\\/g, '\\\\') + "'";
}

function infoTitle(m) {
    if (m.title) return m.title;
    if (!m.synopsis) return `Unknown Title (${m.id})`;
    const match = m.synopsis.match(/^《(.+?)》/);
    if (match) return match[1];
    return `Unknown Title (${m.id})`;
}

// Open Write Stream
const outPath = path.join(__dirname, '../database/import_data.sql');
const out = fs.createWriteStream(outPath, { encoding: 'utf-8' });

out.write('BEGIN;\n');

// 1. Process Movies buffer
console.error('Processing movies...');

// Buffers for relation data
const movieCrewBuffer = []; // Strings of VALUES
const movieCompanyBuffer = [];
const movieAssetBuffer = [];
const movieAwardsBuffer = [];

for (const m of movies) {
    const title = infoTitle(m);
    const releaseDate = m.release_date ? m.release_date.replace(/\//g, '-') : null;
    const year = m.year && !isNaN(parseInt(m.year)) ? parseInt(m.year) : null;

    // Movie INSERT
    out.write(`INSERT INTO movies (movie_id, title, year, release_date, synopsis, official_link, created_at) VALUES (${sqlEsc(m.id)}, ${sqlEsc(title)}, ${year || 'NULL'}, ${sqlEsc(releaseDate)}, ${sqlEsc(m.synopsis)}, ${sqlEsc(m.official_link)}, NOW()) ON CONFLICT (movie_id) DO NOTHING;\n`);

    // Crew
    if (m.crew) {
        const items = m.crew.split(',').map(s => s.trim()).filter(s => s);
        for (const item of items) {
            const match = item.match(/(.+?)\((.+?)\)/);
            if (match) {
                const pName = match[1].trim();
                const roleDetails = match[2].trim();
                const pid = getPersonId(pName);

                let mainRole = 'Crew';
                if (roleDetails.includes('導演')) mainRole = 'Director';
                else if (roleDetails.includes('編劇')) mainRole = 'Writer';
                else if (roleDetails.includes('攝影')) mainRole = 'Cinematographer';
                else if (roleDetails.includes('剪輯')) mainRole = 'Editor';
                else if (roleDetails.includes('美術')) mainRole = 'Art Director';

                movieCrewBuffer.push(`(${sqlEsc(m.id)}, ${pid}, ${sqlEsc(mainRole)}, ${sqlEsc(roleDetails)})`);
            }
        }
    }

    // Companies
    if (m.production_company) {
        const comps = m.production_company.split(',').map(s => s.trim()).filter(s => s);
        for (const c of comps) {
            const cid = getCompanyId(c);
            movieCompanyBuffer.push(`(${sqlEsc(m.id)}, ${cid}, 'Production')`);
        }
    }

    // Assets
    if (m.sub_images && Array.isArray(m.sub_images)) {
        for (const url of m.sub_images) {
            movieAssetBuffer.push(`(${sqlEsc(m.id)}, 'still', ${sqlEsc(url)})`);
        }
    }

    // Awards
    if (m.awards) {
        movieAwardsBuffer.push(`(${sqlEsc(m.id)}, ${sqlEsc(m.awards)})`);
    }
}

// 2. Write People
console.error(`Writing ${personMap.size} people...`);
// Use COPY for speed if possible? No, INSERT is safer for conflict handling but we pre-assigned IDs so we just INSERT.
// Batch inserts for People
{
    const entries = Array.from(personMap.entries());
    const BATCH_SIZE = 1000;
    for (let i = 0; i < entries.length; i += BATCH_SIZE) {
        const chunk = entries.slice(i, i + BATCH_SIZE);
        const values = chunk.map(([name, id]) => `(${id}, ${sqlEsc(name)})`).join(',\n');
        out.write(`INSERT INTO people (person_id, name) VALUES \n${values}\n ON CONFLICT (name) DO NOTHING;\n`);
    }
    // Update sequence
    out.write(`SELECT setval('people_person_id_seq', ${personIdCounter});\n`);
}

// 3. Write Companies
console.error(`Writing ${companyMap.size} companies...`);
{
    const entries = Array.from(companyMap.entries());
    const BATCH_SIZE = 1000;
    for (let i = 0; i < entries.length; i += BATCH_SIZE) {
        const chunk = entries.slice(i, i + BATCH_SIZE);
        const values = chunk.map(([name, id]) => `(${id}, ${sqlEsc(name)})`).join(',\n');
        out.write(`INSERT INTO companies (company_id, name) VALUES \n${values}\n ON CONFLICT (name) DO NOTHING;\n`);
    }
    out.write(`SELECT setval('companies_company_id_seq', ${companyIdCounter});\n`);
}

// 4. Write Relations (Movie Crew, etc)
console.error('Writing relations...');
const writeBatch = (table, columns, buffer) => {
    if (buffer.length === 0) return;
    const BATCH_SIZE = 1000;
    for (let i = 0; i < buffer.length; i += BATCH_SIZE) {
        const chunk = buffer.slice(i, i + BATCH_SIZE);
        out.write(`INSERT INTO ${table} ${columns} VALUES \n${chunk.join(',\n')}\n ON CONFLICT DO NOTHING;\n`);
    }
}

writeBatch('movie_crew', '(movie_id, person_id, role, details)', movieCrewBuffer);
writeBatch('movie_companies', '(movie_id, company_id, role)', movieCompanyBuffer);
writeBatch('movie_assets', '(movie_id, asset_type, url)', movieAssetBuffer);
writeBatch('movie_awards', '(movie_id, award_name)', movieAwardsBuffer);

out.write('COMMIT;\n');
out.end();
console.error('SQL generation complete.');
