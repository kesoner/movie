import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Movie, AIReviewResponse, AIReviewRequest, RAGRecommendationResponse, RecommendationItem } from '../types';
import { CURRENT_USER } from '../constants';
import MovieCard from '../components/MovieCard';

// 轉換 YouTube URL 為嵌入式 URL
const getYouTubeEmbedUrl = (url: string): string => {
  // 支援格式: 
  // https://www.youtube.com/watch?v=VIDEO_ID
  // https://youtu.be/VIDEO_ID
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  const videoId = (match && match[2].length === 11) ? match[2] : null;

  if (videoId) {
    return `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`;
  }
  return url; // 如果無法解析，直接返回原 URL
};

// Helper components defined outside to avoid re-renders
const ReviewScoreBadge = ({ label, score }: { label: string; score: number }) => {
  let color = 'text-green-400';
  if (score < 5) color = 'text-red-400';
  else if (score < 8) color = 'text-yellow-400';

  return (
    <div className="flex flex-col items-center p-3 bg-gray-800 rounded-lg min-w-[80px]">
      <span className={`text-2xl font-bold ${color}`}>{score}</span>
      <span className="text-xs text-gray-400 uppercase mt-1">{label}</span>
    </div>
  );
};

const MovieDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);

  // AI Review State
  const [review, setReview] = useState<AIReviewResponse | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewParams, setReviewParams] = useState<AIReviewRequest>({
    user_id: CURRENT_USER.id,
    movie_id: id || '',
    focus: 'story',
    tone: 'professional',
    length: 'medium'
  });

  // RAG Recommendation State
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [ragLoading, setRagLoading] = useState(false);

  // Initial Load
  useEffect(() => {
    const init = async () => {
      if (!id) return;
      setLoading(true);
      setReview(null);
      setRecommendations([]);

      try {
        const data = await api.getMovieById(id);
        setMovie(data || null);

        // Auto-fetch RAG recommendations on load
        if (data) {
          fetchRecommendations(data.id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Tracking Dwell Time
  useEffect(() => {
    const startTime = Date.now();
    return () => {
      const duration = Math.round((Date.now() - startTime) / 1000);
      // Only track significant views (> 2 seconds)
      if (id && duration > 2) {
        api.trackAction('VIEW_MOVIE', id, duration);
      }
    };
  }, [id]);

  const fetchRecommendations = async (movieId: string) => {
    setRagLoading(true);
    try {
      const res = await api.getRAGRecommendations({
        user_id: CURRENT_USER.id,
        movie_id: movieId,
        limit: 3,
        explain: true
      });
      setRecommendations(res.recommendations);
    } catch (e) {
      console.error(e);
    } finally {
      setRagLoading(false);
    }
  };

  const handleGenerateReview = useCallback(async () => {
    if (!movie) return;
    setReviewLoading(true);
    try {
      const res = await api.getAIReview({
        ...reviewParams,
        movie_id: movie.id
      });
      setReview(res);
    } catch (e) {
      console.error(e);
    } finally {
      setReviewLoading(false);
    }
  }, [movie, reviewParams]);

  if (loading) return <div className="text-center p-20">載入中...</div>;
  if (!movie) return <div className="text-center p-20">找不到電影</div>;

  return (
    <div className="animate-fade-in space-y-10">
      {/* Video Player - 嵌入式 YouTube 或海報 */}
      <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl relative">
        {movie.videos && movie.videos.length > 0 ? (
          // 嵌入式 YouTube 播放器
          <iframe
            className="w-full h-full"
            src={getYouTubeEmbedUrl(movie.videos[0])}
            title={movie.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          ></iframe>
        ) : (
          // 無影片時顯示海報
          <>
            <img src={movie.thumbnailUrl} className="w-full h-full object-cover opacity-60" alt="poster" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-gray-400">
                <i className="fas fa-film text-5xl mb-3 opacity-50"></i>
                <p>暫無預告片</p>
              </div>
            </div>
          </>
        )}
        {/* 標題覆蓋層 */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none">
          <h1 className="text-3xl font-bold">{movie.title}</h1>
          <p className="text-gray-300 mt-2">{movie.year} • {movie.director}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Column: Details & AI Review */}
        <div className="lg:col-span-2 space-y-8">
          {/* Synopsis */}
          <section className="bg-[#1a1a1a] p-6 rounded-2xl border border-gray-800">
            <h2 className="text-xl font-bold text-white mb-4">劇情簡介</h2>
            <p className="text-gray-300 leading-relaxed">{movie.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {movie.genre.map(g => (
                <span key={g} className="px-3 py-1 rounded-full bg-gray-800 text-sm text-cyan-400 border border-gray-700">{g}</span>
              ))}
            </div>
          </section>

          {/* 基本資訊 */}
          <section className="bg-[#1a1a1a] p-6 rounded-2xl border border-gray-800">
            <h2 className="text-xl font-bold text-white mb-4">
              <i className="fas fa-info-circle mr-2 text-cyan-400"></i>
              電影資訊
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-800/50 rounded-xl">
                <div className="text-2xl font-bold text-cyan-400">{movie.year || '未知'}</div>
                <div className="text-xs text-gray-400 mt-1">上映年份</div>
              </div>
              <div className="text-center p-4 bg-gray-800/50 rounded-xl">
                <div className="text-lg font-bold text-white truncate">{movie.director}</div>
                <div className="text-xs text-gray-400 mt-1">導演</div>
              </div>
              <div className="text-center p-4 bg-gray-800/50 rounded-xl">
                <div className="text-lg font-bold text-yellow-400">{movie.rating?.toFixed(1) || 'N/A'}</div>
                <div className="text-xs text-gray-400 mt-1">評分</div>
              </div>
              <div className="text-center p-4 bg-gray-800/50 rounded-xl">
                <div className="text-lg font-bold text-white">{movie.releaseDate || '未定'}</div>
                <div className="text-xs text-gray-400 mt-1">上映日期</div>
              </div>
            </div>
            {movie.officialLink && (
              <div className="mt-4">
                <a
                  href={movie.officialLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  <i className="fas fa-external-link-alt"></i>
                  官方網站
                </a>
              </div>
            )}
          </section>

          {/* 演職員列表 */}
          {movie.allCrew && movie.allCrew.length > 0 && (
            <section className="bg-[#1a1a1a] p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold text-white mb-4">
                <i className="fas fa-users mr-2 text-purple-400"></i>
                演職員表
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {movie.allCrew.map((crew, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                      {crew.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-white truncate">{crew.name}</div>
                      <div className="text-xs text-gray-400 truncate">{crew.details || crew.role}</div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${crew.role === 'Director' ? 'bg-red-900/50 text-red-300' :
                      crew.role === 'Cinematographer' ? 'bg-blue-900/50 text-blue-300' :
                        crew.role === 'Editor' ? 'bg-green-900/50 text-green-300' :
                          crew.role === 'Art Director' ? 'bg-yellow-900/50 text-yellow-300' :
                            'bg-gray-700 text-gray-300'
                      }`}>
                      {crew.role === 'Director' ? '導演' :
                        crew.role === 'Cinematographer' ? '攝影' :
                          crew.role === 'Editor' ? '剪輯' :
                            crew.role === 'Art Director' ? '美術' :
                              crew.role === 'Writer' ? '編劇' : '劇組'}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 劇照畫廊 */}
          {movie.images && movie.images.length > 0 && (
            <section className="bg-[#1a1a1a] p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold text-white mb-4">
                <i className="fas fa-images mr-2 text-pink-400"></i>
                劇照畫廊 ({movie.images.length} 張)
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {movie.images.slice(0, 8).map((img, idx) => (
                  <a
                    key={idx}
                    href={img}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="aspect-video rounded-lg overflow-hidden hover:opacity-80 transition-opacity group relative"
                  >
                    <img
                      src={img}
                      alt={`劇照 ${idx + 1}`}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <i className="fas fa-search-plus text-white text-xl"></i>
                    </div>
                  </a>
                ))}
              </div>
              {movie.images.length > 8 && (
                <p className="text-center text-gray-500 text-sm mt-4">
                  還有 {movie.images.length - 8} 張劇照未顯示
                </p>
              )}
            </section>
          )}

          {/* AI Review Generator Section */}
          <section className="bg-gradient-to-br from-[#1a1a1a] to-[#252525] p-6 rounded-2xl border border-gray-700 shadow-xl relative overflow-hidden">
            {/* Decorative BG */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>

            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <i className="fas fa-robot text-cyan-400"></i>
                AI 影評分析
              </h2>
              {!review && (
                <span className="text-xs bg-cyan-900/50 text-cyan-300 px-2 py-1 rounded">
                  Powered by Gemini 2.5
                </span>
              )}
            </div>

            {/* Controls */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="space-y-1">
                <label className="text-xs text-gray-400">分析重點</label>
                <select
                  className="w-full bg-black border border-gray-700 rounded p-2 text-sm focus:border-cyan-500 outline-none"
                  value={reviewParams.focus}
                  onChange={(e) => setReviewParams({ ...reviewParams, focus: e.target.value as any })}
                >
                  <option value="story">故事劇情</option>
                  <option value="acting">演員表現</option>
                  <option value="cinematography">視覺特效</option>
                  <option value="pacing">剪輯節奏</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-400">評論風格</label>
                <select
                  className="w-full bg-black border border-gray-700 rounded p-2 text-sm focus:border-cyan-500 outline-none"
                  value={reviewParams.tone}
                  onChange={(e) => setReviewParams({ ...reviewParams, tone: e.target.value as any })}
                >
                  <option value="professional">專業客觀</option>
                  <option value="enthusiastic">熱情推薦</option>
                  <option value="critical">犀利批判</option>
                  <option value="humorous">幽默風趣</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleGenerateReview}
                  disabled={reviewLoading}
                  className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 rounded transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {reviewLoading ? <i className="fas fa-circle-notch fa-spin"></i> : <i className="fas fa-magic"></i>}
                  {reviewLoading ? '生成中...' : '生成影評'}
                </button>
              </div>
            </div>

            {/* AI Output */}
            {review && (
              <div className="animate-fade-in space-y-6 border-t border-gray-700 pt-6">
                <div className="flex gap-4 overflow-x-auto pb-2">
                  <ReviewScoreBadge label="故事" score={review.score.story} />
                  <ReviewScoreBadge label="演技" score={review.score.acting} />
                  <ReviewScoreBadge label="畫面" score={review.score.visuals} />
                  <ReviewScoreBadge label="整體" score={review.score.overall} />
                </div>

                <div className="bg-black/30 p-4 rounded-lg italic border-l-4 border-cyan-500">
                  "{review.summary}"
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-green-400 font-bold text-sm mb-2"><i className="fas fa-thumbs-up mr-2"></i>優點</h4>
                    <ul className="text-sm text-gray-300 space-y-1">
                      {review.pros.map((p, i) => <li key={i}>• {p}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-red-400 font-bold text-sm mb-2"><i className="fas fa-thumbs-down mr-2"></i>缺點</h4>
                    <ul className="text-sm text-gray-300 space-y-1">
                      {review.cons.map((c, i) => <li key={i}>• {c}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="text-sm text-gray-400 mt-4">
                  <span className="font-bold text-cyan-400">專屬點評：</span> {review.personalizedComment}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: RAG Recommendations */}
        <div className="space-y-6">
          <div className="bg-[#1a1a1a] p-6 rounded-2xl border border-gray-800 h-full">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <i className="fas fa-brain text-purple-500"></i>
              AI 智慧推薦
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              基於劇情向量的上下文關聯推薦。
            </p>

            {ragLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="animate-pulse flex gap-3">
                    <div className="w-16 h-24 bg-gray-700 rounded"></div>
                    <div className="flex-1 space-y-2 py-2">
                      <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-800 rounded w-full"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {recommendations.length === 0 ? (
                  <div className="text-gray-500 text-sm">找不到相似影片。</div>
                ) : (
                  recommendations.map((item, idx) => (
                    <div key={idx} className="group">
                      <div className="flex gap-3 mb-2">
                        <Link to={`/movie/${item.movie.id}`} className="shrink-0">
                          <img src={item.movie.thumbnailUrl} className="w-20 h-28 object-cover rounded hover:opacity-80 transition-opacity" alt={item.movie.title} />
                        </Link>
                        <div>
                          <Link to={`/movie/${item.movie.id}`} className="font-bold hover:text-cyan-400 text-sm block">
                            {item.movie.title}
                          </Link>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="h-1.5 w-16 bg-gray-700 rounded-full overflow-hidden">
                              <div className="h-full bg-purple-500" style={{ width: `${item.similarityScore}%` }}></div>
                            </div>
                            <span className="text-[10px] text-purple-400">{item.similarityScore}% 關聯</span>
                          </div>
                          <p className="text-xs text-gray-400 mt-2 line-clamp-3 italic">
                            "{item.reason}"
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetail;