// Basic Recommendation System Architecture
// 策略模式: 定義不同的推薦策略

/**
 * 計算熱門排行榜 (Hot Ranking)
 * 基於: 新鮮度 (Recency) + 隨機熱度 (Random Trend) + 權重
 * @param {Object[]} movies - 所有電影資料
 * @param {number} limit - 回傳數量
 * @returns {Object[]} - 排序後的電影列表
 */
export const getHotRanking = (movies, limit = 10) => {
    console.log(`[Recommendation] Calculating Hot Ranking for ${movies.length} candidates...`);

    const scoredMovies = movies.map(m => {
        // 1. 特徵工程 (Feature Engineering)
        const year = m.year || 2020;
        const currentYear = new Date().getFullYear();

        // 分數 1: 新鮮度 (0-10分)
        const recencyScore = Math.max(5, 10 - (currentYear - year) * 2);

        // 分數 2: 隨機趨勢因子 (0-10分)
        const trendScore = Math.random() * 10;

        // 2. 加權評分 (Weighted Scoring)
        // 熱度佔 60%, 新鮮度佔 40%
        const finalScore = (trendScore * 0.6) + (recencyScore * 0.4);

        return {
            ...m,
            // 將計算出的分數作為 Rating 展示
            calculated_rating: Math.min(9.9, Math.max(1.0, finalScore + 2)).toFixed(1)
        };
    });

    // 3. 排序 (Ranking)
    scoredMovies.sort((a, b) => b.calculated_rating - a.calculated_rating);

    // 4. 過濾與截斷 (Filtering & Slicing)
    return scoredMovies.slice(0, limit);
};

/**
 * 基於內容的推薦 (Content-Based Filtering)
 * 模擬 RAG 推薦結果，計算相似度
 * @param {Object} targetMovie - 目標電影
 * @param {Object[]} candidates - 候選電影
 * @param {number} limit - 數量
 */
export const getContentBasedRecommendations = (targetMovie, candidates, limit = 3) => {
    console.log(`[Recommendation] Calculating Similarity for: ${targetMovie.title}`);

    const scoredDetails = candidates
        .filter(c => c.movie_id !== targetMovie.movie_id) // 排除自己
        .map(c => {
            let score = 0;
            let reasons = [];

            // 1. Genre Similarity (Jaccard Index-ish)
            // Note: DB 'genre' might be "Action, Drama" string or JSON. 
            // Our DB schema seems to store "Action" or "Action,Thriller" string?
            // Let's assume input objects have normalized 'genre' array or string
            const targetGenres = Array.isArray(targetMovie.genre) ? targetMovie.genre : (targetMovie.genre || "").split(',');
            const cGenres = Array.isArray(c.genre) ? c.genre : (c.genre || "").split(',');

            const intersection = targetGenres.filter(g => cGenres.some(cg => cg.trim() === g.trim()));
            if (intersection.length > 0) {
                score += intersection.length * 20; // 每個重疊類型 +20分
                reasons.push(`類型相似 (${intersection.join(', ')})`);
            }

            // 2. Year Proximity
            const yearDiff = Math.abs((targetMovie.year || 2020) - (c.year || 2020));
            if (yearDiff <= 2) {
                score += 15;
                reasons.push("年份相近");
            }

            // 3. Title/Description Keyword Matching (Simple)
            // (Skipped for performance, usually NLP task)

            // Random Tie-breaker (0-5)
            score += Math.random() * 5;

            return {
                movie: c,
                similarityScore: Math.min(99, Math.round(score)),
                reason: reasons.length > 0 ? reasons.join('、') : "熱門推薦"
            };
        });

    scoredDetails.sort((a, b) => b.similarityScore - a.similarityScore);

    // Return Top N with structure matching RAGResponse
    // Note: server/index.js will map 'movie' row to frontend object
    return scoredDetails.slice(0, limit);
};
