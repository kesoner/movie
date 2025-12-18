-- =============================================
-- Schema V2: 嚴謹關聯式設計 (Strict Relational)
-- =============================================

-- 1. Users Table (使用者系統)
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255), -- 預留給 Auth
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    preferences JSONB -- 儲存使用者偏好設定 (如: 喜歡的類型、導演)
);

-- 2. People Table (人名資料庫：導演、演員、工作人員)
-- 用於正規化 Crew 欄位，避免重複儲存文字
CREATE TABLE IF NOT EXISTS people (
    person_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    original_name VARCHAR(255),
    UNIQUE(name)
);

-- 3. Production Companies (製作公司)
CREATE TABLE IF NOT EXISTS companies (
    company_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    UNIQUE(name)
);

-- 4. Movies Table (電影主表)
CREATE TABLE IF NOT EXISTS movies (
    movie_id VARCHAR(50) PRIMARY KEY, -- 使用原始資料的 ID (如 "93660")
    title VARCHAR(255), -- 注意：原始資料可能缺漏，需後續補齊
    original_title VARCHAR(255),
    year INTEGER,
    release_date DATE,
    duration INTEGER, -- 分鐘
    rating VARCHAR(50), -- 分級 (如: 普遍級)
    synopsis TEXT,
    poster_url VARCHAR(500),
    official_link VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Movie Genres (電影類型關聯)
CREATE TABLE IF NOT EXISTS genres (
    genre_id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS movie_genres (
    movie_id VARCHAR(50) REFERENCES movies(movie_id) ON DELETE CASCADE,
    genre_id INTEGER REFERENCES genres(genre_id) ON DELETE CASCADE,
    PRIMARY KEY (movie_id, genre_id)
);

-- 6. Movie Crew & Cast (演職員表關聯)
CREATE TABLE IF NOT EXISTS movie_crew (
    id SERIAL PRIMARY KEY,
    movie_id VARCHAR(50) REFERENCES movies(movie_id) ON DELETE CASCADE,
    person_id INTEGER REFERENCES people(person_id) ON DELETE CASCADE,
    role VARCHAR(100), -- 例如: "Director", "Cast", "Producer", "Editor"
    details VARCHAR(255) -- 括號內的詳細職務 (例如: "剪輯", "美術")
);

-- 7. Movie Companies (公司關聯)
CREATE TABLE IF NOT EXISTS movie_companies (
    movie_id VARCHAR(50) REFERENCES movies(movie_id) ON DELETE CASCADE,
    company_id INTEGER REFERENCES companies(company_id) ON DELETE CASCADE,
    role VARCHAR(50), -- "Production", "Distribution", etc.
    PRIMARY KEY (movie_id, company_id, role)
);


-- 8. Assets / Images (劇照、子圖片)
CREATE TABLE IF NOT EXISTS movie_assets (
    asset_id SERIAL PRIMARY KEY,
    movie_id VARCHAR(50) REFERENCES movies(movie_id) ON DELETE CASCADE,
    asset_type VARCHAR(20), -- 'poster', 'still', 'video'
    url VARCHAR(500) NOT NULL
);

-- 9. Awards (獎項紀錄 - 簡易版)
CREATE TABLE IF NOT EXISTS movie_awards (
    award_id SERIAL PRIMARY KEY,
    movie_id VARCHAR(50) REFERENCES movies(movie_id) ON DELETE CASCADE,
    award_name TEXT,
    year INTEGER
);

-- Indices for performance
CREATE INDEX idx_movies_year ON movies(year);
CREATE INDEX idx_movie_crew_role ON movie_crew(role);
CREATE INDEX idx_people_name ON people(name);
