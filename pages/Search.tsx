import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Movie } from '../types';

const Search: React.FC = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q') || '';

    const [results, setResults] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    useEffect(() => {
        if (!query.trim()) {
            setResults([]);
            setSearched(false);
            return;
        }

        const performSearch = async () => {
            setLoading(true);
            try {
                // 記錄搜尋行為到資料庫
                api.trackAction('SEARCH', query);

                // 執行搜尋
                const data = await api.searchMovies(query, 30);
                setResults(data);
            } catch (e) {
                console.error('Search failed:', e);
                setResults([]);
            } finally {
                setLoading(false);
                setSearched(true);
            }
        };

        performSearch();
    }, [query]);

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 md:px-8">
            <div className="max-w-7xl mx-auto">
                {/* 搜尋標題 */}
                <div className="mb-8 animate-fade-in">
                    <h1 className="text-3xl font-bold mb-2">
                        {query ? (
                            <>搜尋結果：<span className="text-cyan-400">「{query}」</span></>
                        ) : (
                            '搜尋電影'
                        )}
                    </h1>
                    {searched && (
                        <p className="text-gray-400">
                            找到 <span className="text-white font-bold">{results.length}</span> 部相關電影
                        </p>
                    )}
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="flex items-center justify-center py-20">
                        <div className="flex flex-col items-center gap-4">
                            <i className="fas fa-circle-notch fa-spin text-4xl text-cyan-500"></i>
                            <p className="text-gray-400">搜尋中...</p>
                        </div>
                    </div>
                )}

                {/* Empty State */}
                {!loading && searched && results.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <i className="fas fa-search text-6xl text-gray-700 mb-6"></i>
                        <h2 className="text-2xl font-bold mb-2">找不到相關電影</h2>
                        <p className="text-gray-400 mb-6">試試其他關鍵字，例如電影名稱、類型或簡介內容</p>
                        <Link to="/" className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full font-bold hover:scale-105 transition-transform">
                            返回首頁
                        </Link>
                    </div>
                )}

                {/* Results Grid */}
                {!loading && results.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                        {results.map((movie, index) => (
                            <Link
                                key={movie.id}
                                to={`/movie/${movie.id}`}
                                className="group animate-fade-in-up"
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                <div className="aspect-[2/3] rounded-xl overflow-hidden mb-3 relative bg-gray-800">
                                    <img
                                        src={movie.thumbnailUrl}
                                        alt={movie.title}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                        onError={(e) => {
                                            e.currentTarget.src = 'https://placehold.co/300x450?text=No+Image';
                                        }}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <div className="absolute bottom-0 left-0 right-0 p-4">
                                            <div className="flex items-center gap-2 text-sm">
                                                <span className="px-2 py-0.5 bg-cyan-600/80 rounded text-xs">{movie.year}</span>
                                                {movie.genre?.[0] && (
                                                    <span className="px-2 py-0.5 bg-white/20 rounded text-xs">{movie.genre[0]}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                            <i className="fas fa-play text-white text-xl ml-1"></i>
                                        </div>
                                    </div>
                                </div>
                                <h3 className="font-bold text-sm truncate group-hover:text-cyan-400 transition-colors">
                                    {movie.title}
                                </h3>
                                <p className="text-xs text-gray-500 truncate mt-1">
                                    {movie.description?.substring(0, 50)}...
                                </p>
                            </Link>
                        ))}
                    </div>
                )}

                {/* No Query State */}
                {!query && (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <i className="fas fa-film text-6xl text-gray-700 mb-6"></i>
                        <h2 className="text-2xl font-bold mb-2">探索電影</h2>
                        <p className="text-gray-400">在上方搜尋欄輸入關鍵字開始搜尋</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Search;
