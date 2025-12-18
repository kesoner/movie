-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Movies Table
-- We use VARCHAR for movie_id to support flexible IDs (e.g., 'm-001' or IMDB IDs)
CREATE TABLE IF NOT EXISTS movies (
    movie_id VARCHAR(50) PRIMARY KEY, 
    title VARCHAR(255) NOT NULL,
    description TEXT,
    thumbnail_url VARCHAR(500),
    genres VARCHAR(100), -- Stored as pipe-separated string "Action|Sci-Fi" for compatibility with MovieLens
    release_year INTEGER,
    avg_rating FLOAT DEFAULT 0.0
);

-- 3. Ratings Table (The core data for AI)
CREATE TABLE IF NOT EXISTS ratings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id),
    movie_id VARCHAR(50) REFERENCES movies(movie_id),
    rating FLOAT CHECK (rating >= 0 AND rating <= 5),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_movie_rating UNIQUE (user_id, movie_id)
);

-- Indices for performance
CREATE INDEX idx_ratings_user ON ratings(user_id);
CREATE INDEX idx_ratings_movie ON ratings(movie_id);
