-- Insert Demo Users
INSERT INTO users (user_id, username, email) VALUES 
(101, 'Alex Streamer', 'alex@example.com'),
(102, 'SciFi Fanatic', 'scifi@example.com'),
(103, 'Drama Queen', 'drama@example.com')
ON CONFLICT (user_id) DO NOTHING;

-- Insert Mock Movies (From constants.ts)
INSERT INTO movies (movie_id, title, genres, release_year, avg_rating, description, thumbnail_url) VALUES
('m-001', '賽博龐克 2099', 'Sci-Fi|Thriller|Action', 2024, 8.5, '在雨勢永不停歇的反烏托邦未來，一名孤獨的駭客發現了一個威脅要改寫現實本身的陰謀。', 'https://picsum.photos/seed/cyber/800/450'),
('m-002', '寂靜森林', 'Horror|Mystery', 2023, 7.9, '一部心理恐怖片，設定在一座聲音無法傳出的森林中。', 'https://picsum.photos/seed/forest/800/450'),
('m-003', '極速狂飆', 'Action|Crime', 2022, 6.8, '地下街頭賽車遇上國際間諜活動。', 'https://picsum.photos/seed/cars/800/450'),
('m-004', '愛在巴黎', 'Romance|Drama', 2023, 8.1, '一位麵包師和一位時裝設計師在暴風雨中的艾菲爾鐵塔下偶然相遇。', 'https://picsum.photos/seed/love/800/450'),
('m-005', '火星邊境', 'Sci-Fi|Adventure', 2025, 9.0, '火星上的第一個殖民地面臨滅絕級別的事件。', 'https://picsum.photos/seed/mars/800/450'),
('m-006', '最後的武士道', 'Action|History|Drama', 1954, 9.2, '一部探索日本封建時代武士時代終結的史詩歷史劇。', 'https://picsum.photos/seed/samurai/800/450')
ON CONFLICT (movie_id) DO NOTHING;

-- Insert Mock Ratings (To give the AI something to learn pattern from)
-- User 101 likes Sci-Fi (High ratings for m-001, m-005)
INSERT INTO ratings (user_id, movie_id, rating) VALUES
(101, 'm-001', 5.0),
(101, 'm-005', 4.5),
(101, 'm-002', 2.0), -- Dislikes Horror
(101, 'm-004', 3.0), -- Neutral on Romance

-- User 102 likes Action/History
(102, 'm-003', 4.0),
(102, 'm-006', 5.0),
(102, 'm-001', 3.5),

-- User 103 likes Drama/Romance
(103, 'm-004', 5.0),
(103, 'm-006', 4.5),
(103, 'm-001', 1.5)
ON CONFLICT DO NOTHING;
