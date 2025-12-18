import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../database/movies.sqlite');
const db = new Database(dbPath);

console.log('=== 用戶資料庫完整檢查 ===\n');

// 1. 顯示所有用戶
const users = db.prepare('SELECT * FROM users').all();
console.log(`用戶總數: ${users.length}`);
users.forEach(u => {
    console.log(`  ID: ${u.id}`);
    console.log(`  名稱: ${u.username}`);
    console.log(`  Email: ${u.email}`);
    console.log(`  偏好: ${u.preferences || '(無)'}`);
    console.log(`  建立時間: ${u.created_at}`);
    console.log('---');
});

// 2. 顯示該用戶的行為記錄
if (users.length > 0) {
    const userId = users[0].id;
    console.log(`\n用戶 ${userId} 的行為記錄:`);
    const actions = db.prepare('SELECT * FROM user_actions WHERE user_id = ?').all(userId);
    console.log(`  共 ${actions.length} 筆記錄`);
    actions.forEach(a => {
        console.log(`    [${a.action_type}] ${a.target} (${a.duration || 0}s) @ ${a.created_at}`);
    });
}

// 3. 所有行為記錄 (含 guest)
console.log('\n=== 所有行為記錄 (最近20筆) ===');
const allActions = db.prepare('SELECT * FROM user_actions ORDER BY created_at DESC LIMIT 20').all();
allActions.forEach(a => {
    console.log(`  User ${a.user_id || 'guest'} [${a.action_type}] ${a.target} (${a.duration || 0}s)`);
});

db.close();
