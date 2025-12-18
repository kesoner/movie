import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../database/movies.sqlite');
const db = new Database(dbPath);

console.log('=== 資料庫狀態檢查 ===\n');

// 1. 列出所有表格
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();
console.log('現有表格:', tables.map(t => t.name).join(', '));

// 2. 檢查 users 表格是否存在
const hasUsers = tables.some(t => t.name === 'users');
const hasUserActions = tables.some(t => t.name === 'user_actions');

if (!hasUsers) {
    console.log('\n❌ users 表格不存在，正在建立...');
    db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT,
            preferences TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `);
    console.log('✅ users 表格已建立');
} else {
    console.log('\n✅ users 表格存在');
    const userCount = db.prepare('SELECT COUNT(*) as cnt FROM users').get();
    console.log(`   用戶數量: ${userCount.cnt}`);
}

if (!hasUserActions) {
    console.log('\n❌ user_actions 表格不存在，正在建立...');
    db.exec(`
        CREATE TABLE IF NOT EXISTS user_actions (
            action_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            session_id TEXT,
            action_type TEXT NOT NULL,
            target TEXT,
            duration INTEGER,
            meta_data TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );
    `);
    console.log('✅ user_actions 表格已建立');
} else {
    console.log('\n✅ user_actions 表格存在');
    const actionCount = db.prepare('SELECT COUNT(*) as cnt FROM user_actions').get();
    console.log(`   行為記錄數量: ${actionCount.cnt}`);
}

// 3. 顯示現有用戶
const users = db.prepare('SELECT id, username, email, preferences, created_at FROM users LIMIT 10').all();
console.log('\n=== 現有用戶 ===');
if (users.length === 0) {
    console.log('(尚無用戶)');
} else {
    users.forEach(u => {
        console.log(`  ID: ${u.id}, 名稱: ${u.username}, Email: ${u.email}`);
    });
}

// 4. 顯示最近行為
const actions = db.prepare('SELECT * FROM user_actions ORDER BY created_at DESC LIMIT 5').all();
console.log('\n=== 最近行為記錄 ===');
if (actions.length === 0) {
    console.log('(尚無記錄)');
} else {
    actions.forEach(a => {
        console.log(`  [${a.action_type}] User ${a.user_id} -> ${a.target} (${a.duration || 0}s)`);
    });
}

db.close();
console.log('\n=== 檢查完成 ===');
