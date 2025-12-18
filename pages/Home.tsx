import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { Movie } from '../types';
import MovieCard from '../components/MovieCard';

// Helper to get YouTube ID
const getYouTubeId = (url: string) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

const Home: React.FC = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [moviesData, recData] = await Promise.all([
          api.getMovies(),
          api.getRecommendedMovies('u-101')
        ]);
        setMovies(moviesData);
        setRecommendations(recData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="flex h-screen items-center justify-center bg-[#0b0c15]"><i className="fas fa-circle-notch fa-spin text-4xl text-blue-500"></i></div>;

  const featured = movies[0];
  const featuredVideoId = featured?.videos && featured.videos.length > 0 ? getYouTubeId(featured.videos[0]) : null;

  return (
    <div className="bg-[#0b0c15] pb-20 overflow-x-hidden">
      {/* Immersive Hero Section */}
      {featured && (
        <div className="relative w-full h-[80vh] min-h-[600px] overflow-hidden group">
          {/* Background Video or Image */}
          <div className="absolute inset-0 select-none pointer-events-none">
            {featuredVideoId ? (
              <iframe
                className="w-[120%] h-[120%] -mt-[5%] -ml-[10%] object-cover pointer-events-none opacity-60"
                src={`https://www.youtube.com/embed/${featuredVideoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${featuredVideoId}&showinfo=0&rel=0&iv_load_policy=3&disablekb=1&modestbranding=1`}
                title="Background Video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              ></iframe>
            ) : (
              <img src={featured.thumbnailUrl} alt={featured.title} className="w-full h-full object-cover animate-pan-slow" />
            )}
          </div>

          {/* Gradients overlays: Dynamic Blue Glow */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0b0c15] via-[#0b0c15]/50 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c15] via-[#0b0c15]/20 to-transparent"></div>
          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#0b0c15] via-[#0b0c15]/80 to-transparent"></div>

          {/* Decorative Glare */}
          <div className="absolute top-0 right-0 w-2/3 h-full bg-gradient-to-l from-blue-900/10 to-transparent mix-blend-overlay"></div>

          {/* Hero Content - Aligned Left */}
          <div className="absolute top-0 bottom-0 left-0 flex flex-col justify-center px-6 md:px-12 lg:px-20 max-w-4xl pt-16 z-10 pb-20">
            {/* Tags Row */}
            <div className="flex items-center gap-3 mb-4 animate-fade-in-up">
              <span className="bg-gradient-to-r from-pink-500 to-rose-500 text-white text-[10px] md:text-xs font-bold px-2 md:px-3 py-1 rounded shadow-[0_0_15px_rgba(236,72,153,0.5)]">
                <i className="fas fa-fire mr-1"></i> 最新上線
              </span>
              <span className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-[10px] md:text-xs font-bold px-2 md:px-3 py-1 rounded shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                TOP 1
              </span>
              <span className="bg-white/10 backdrop-blur-md border border-white/20 text-gray-200 text-[10px] md:text-xs px-2 md:px-3 py-1 rounded">
                熱播榜
              </span>
            </div>

            {/* Title Image/Text */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white via-blue-100 to-blue-300 mb-4 drop-shadow-[0_0_20px_rgba(59,130,246,0.6)] leading-tight animate-fade-in-up delay-100 max-w-2xl">
              {featured.title}
            </h1>

            {/* Meta Info Row */}
            <div className="flex items-center gap-3 md:gap-4 text-sm text-gray-300 mb-5 font-medium animate-fade-in-up delay-200">
              <div className="flex items-center gap-1 text-blue-400">
                <i className="fas fa-star text-yellow-400"></i>
                <span className="text-base md:text-lg font-bold text-white">9.8</span>
              </div>
              <span className="w-[1px] h-3 md:h-4 bg-gray-600"></span>
              <span>{featured.year}</span>
              <span className="w-[1px] h-3 md:h-4 bg-gray-600"></span>
              <span className="border border-gray-600 rounded px-1.5 py-0.5 text-xs">13+</span>
              <span className="w-[1px] h-3 md:h-4 bg-gray-600"></span>
              <span className="bg-blue-900/50 text-blue-200 px-2 py-0.5 rounded text-xs hidden md:inline-block">Dolby Vision</span>
            </div>

            {/* Tags/Genre Row */}
            <div className="flex flex-wrap gap-2 mb-6 animate-fade-in-up delay-300">
              {featured.genre.map(g => (
                <span key={g} className="bg-white/5 hover:bg-white/20 border border-white/10 transition-all text-gray-300 px-3 py-1 rounded-full text-xs cursor-pointer backdrop-blur-sm">
                  {g}
                </span>
              ))}
            </div>

            {/* Description */}
            <p className="text-gray-400 mb-8 line-clamp-3 text-sm md:text-base leading-relaxed max-w-lg animate-fade-in-up delay-400">
              {featured.description}
            </p>

            {/* Action Buttons */}
            <div className="flex items-center gap-4 animate-fade-in-up delay-500">
              <Link to={`/movie/${featured.id}`} className="group relative w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center bg-blue-600 hover:bg-blue-500 text-white text-2xl transition-all shadow-[0_0_30px_rgba(37,99,235,0.6)] hover:shadow-[0_0_50px_rgba(37,99,235,0.8)] hover:scale-110">
                <span className="absolute inset-0 rounded-full border border-white/30 animate-ping opacity-20"></span>
                <i className="fas fa-play pl-1 relative z-10 group-hover:text-white"></i>
              </Link>
              <div className="flex flex-col">
                <span className="text-white font-bold text-base md:text-lg">立即觀看</span>
                <span className="text-gray-400 text-[10px] md:text-xs">預告片熱映中</span>
              </div>

              <div className="w-[1px] h-8 md:h-10 bg-gray-700 mx-1 md:mx-2"></div>

              <button className="w-10 h-10 md:w-12 md:h-12 border border-white/20 hover:border-blue-400 hover:bg-blue-500/10 rounded-full flex items-center justify-center text-gray-300 hover:text-blue-400 text-base md:text-lg transition-all">
                <i className="far fa-bookmark"></i>
              </button>
            </div>
          </div>

          {/* Right Navigation Arrow (Visual Only) */}
          <div className="absolute right-6 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 hover:border-white/30 transition-all cursor-pointer hidden md:flex backdrop-blur-sm z-20">
            <i className="fas fa-chevron-right"></i>
          </div>
        </div>
      )}

      {/* Content Sections */}
      <div className="px-4 md:px-12 -mt-10 relative z-20 space-y-16">

        {/* Section 1: Hot Banking (Blue/Purple Style) */}
        <section>
          <div className="flex items-end gap-3 mb-6 group cursor-pointer pl-2 border-l-4 border-blue-500">
            <h2 className="text-3xl font-bold text-white group-hover:text-blue-400 transition-colors">熱播排行榜</h2>
            <i className="fas fa-chevron-right text-lg text-gray-600 group-hover:text-blue-400 mb-1 transition-colors"></i>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
            {recommendations.length > 0 ? (
              recommendations.map((movie, idx) => (
                <div key={movie.id} className="relative group/card cursor-pointer">
                  {/* Rank Badge */}
                  {idx < 3 && (
                    <div className={`absolute -top-2 -left-2 z-30 w-10 h-10 flex items-center justify-center font-black text-lg italic rounded-lg shadow-xl rotate-[-5deg] ring-2 ring-[#0b0c15]
                                   ${idx === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white' :
                        idx === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-500 text-white' :
                          'bg-gradient-to-br from-orange-700 to-yellow-800 text-white'}`}>
                      {idx + 1}
                    </div>
                  )}

                  <div className="aspect-[3/4] rounded-xl overflow-hidden relative ring-1 ring-white/10 group-hover/card:ring-blue-500/50 transition-all">
                    <img src={movie.thumbnailUrl} className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c15] via-transparent to-transparent opacity-60 group-hover/card:opacity-80 transition-opacity"></div>

                    {/* Hover Play Icon */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-all duration-300">
                      <div className="w-12 h-12 rounded-full bg-blue-600/90 flex items-center justify-center text-white shadow-[0_0_20px_rgba(37,99,235,0.6)] scale-0 group-hover/card:scale-100 transition-transform duration-300">
                        <i className="fas fa-play pl-1"></i>
                      </div>
                    </div>

                    <div className="absolute bottom-3 right-3 flex gap-1">
                      <span className="text-[10px] bg-blue-600/80 backdrop-blur px-1.5 py-0.5 rounded text-white font-bold">{movie.rating}</span>
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-gray-200 mt-3 truncate group-hover/card:text-blue-400 transition-colors">
                    {movie.title}
                  </h3>
                  <p className="text-xs text-gray-500 truncate mt-1">
                    {movie.genre.join(' · ')}
                  </p>
                </div>
              ))
            ) : (
              Array(6).fill(0).map((_, i) => (
                <div key={i} className="aspect-[3/4] bg-white/5 rounded-xl animate-pulse"></div>
              ))
            )}
          </div>
        </section>

        {/* Section 2: Latest Movies */}
        <section>
          <div className="flex items-end gap-3 mb-6 group cursor-pointer pl-2 border-l-4 border-indigo-500">
            <h2 className="text-3xl font-bold text-white group-hover:text-indigo-400 transition-colors">最新上線</h2>
            <i className="fas fa-chevron-right text-lg text-gray-600 group-hover:text-indigo-400 mb-1 transition-colors"></i>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
            {movies.map(movie => (
              <div key={movie.id} className="relative group/card cursor-pointer">
                <Link to={`/movie/${movie.id}`}>
                  <div className="aspect-[3/4] rounded-xl overflow-hidden relative ring-1 ring-white/10 group-hover/card:ring-indigo-500/50 transition-all">
                    <img src={movie.thumbnailUrl} className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-700" />
                    <div className="absolute top-2 right-2 opacity-0 group-hover/card:opacity-100 transition-all duration-300 translate-y-2 group-hover/card:translate-y-0">
                      <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg">
                        <i className="fas fa-play pl-0.5 text-xs"></i>
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black via-black/80 to-transparent translate-y-full group-hover/card:translate-y-0 transition-transform duration-300">
                      <p className="text-xs text-white line-clamp-2">{movie.description}</p>
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-gray-200 mt-3 truncate group-hover/card:text-indigo-400 transition-colors">
                    {movie.title}
                  </h3>
                  <p className="text-xs text-gray-500 truncate mt-1">
                    {movie.year} · 更新至1集
                  </p>
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;