
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import https from 'https';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../database/movies.sqlite');
const db = new Database(dbPath);

const outputDir = path.join(__dirname, '../public/posters');
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

console.log('Fetching movies with remote posters...');
const movies = db.prepare("SELECT movie_id, poster_url FROM movies WHERE poster_url LIKE 'http%'").all();

console.log(`Found ${movies.length} movies to process.`);

const downloadImage = (url, filepath) => {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(filepath);
        https.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Referer': 'https://taiwancinema.bamid.gov.tw/'
            }
        }, (response) => {
            if (response.statusCode !== 200) {
                file.close();
                fs.unlink(filepath, () => { }); // Delete empty file
                reject(new Error(`Status Code: ${response.statusCode}`));
                return;
            }
            response.pipe(file);
            file.on('finish', () => {
                file.close(resolve);
            });
        }).on('error', (err) => {
            fs.unlink(filepath, () => { });
            reject(err);
        });
    });
};

const updatePoster = db.prepare("UPDATE movies SET poster_url = ? WHERE movie_id = ?");

const processMovies = async () => {
    let successCount = 0;
    let failCount = 0;

    for (const [index, movie] of movies.entries()) {
        const ext = path.extname(movie.poster_url).split('?')[0] || '.jpg';
        const filename = `${movie.movie_id}${ext}`;
        const relativePath = `/posters/${filename}`;
        const localPath = path.join(outputDir, filename);

        process.stdout.write(`[${index + 1}/${movies.length}] Downloading for ${movie.movie_id}... `);

        try {
            await downloadImage(movie.poster_url, localPath);
            updatePoster.run(relativePath, movie.movie_id);
            console.log('✅ OK');
            successCount++;
        } catch (err) {
            console.log(`❌ Failed: ${err.message}`);
            failCount++;
            // Optionally set to placeholder or keep original
        }

        // Small delay to be polite
        await new Promise(r => setTimeout(r, 200));
    }

    console.log(`\nDone. Success: ${successCount}, Failed: ${failCount}`);
};

processMovies();
