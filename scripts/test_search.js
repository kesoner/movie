import Database from 'better-sqlite3';

const db = new Database('./database/movies.sqlite', { readonly: true });

// Test 1: Search for "三清"
console.log('=== 搜尋 "三清" ===');
const result1 = db.prepare(`SELECT movie_id, title FROM movies WHERE title LIKE '%三清%' LIMIT 5`).all();
console.log(result1);

// Test 2: Search for partial match
console.log('\n=== 搜尋 "愛情" ===');
const result2 = db.prepare(`SELECT movie_id, title FROM movies WHERE title LIKE '%愛情%' OR synopsis LIKE '%愛情%' LIMIT 5`).all();
console.log(result2);

// Test 3: Count total movies
const count = db.prepare('SELECT COUNT(*) as cnt FROM movies').get();
console.log('\n總電影數:', count.cnt);

db.close();
