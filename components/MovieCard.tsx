import React from 'react';
import { Link } from 'react-router-dom';
import { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
  compact?: boolean;
}

const MovieCard: React.FC<MovieCardProps> = ({ movie, compact = false }) => {
  return (
    <Link to={`/movie/${movie.id}`} className="group block relative overflow-hidden rounded-xl bg-[#1f1f1f] transition-transform duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#2A9D8F]/20">
      <div className={`relative ${compact ? 'aspect-[16/10]' : 'aspect-[2/3]'} overflow-hidden`}>
        <img
          src={movie.thumbnailUrl}
          alt={movie.title}
          className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
          <button className="bg-gradient-to-r from-[#D4AF37] to-[#2A9D8F] text-white font-bold py-2 px-4 rounded-full flex items-center gap-2 w-max text-sm transform transition-transform scale-90 group-hover:scale-100 shadow-lg">
            <i className="fas fa-play"></i> Watch
          </button>
        </div>
        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-xs font-bold text-[#D4AF37] border border-[#D4AF37]/30">
          <i className="fas fa-star mr-1"></i>{movie.rating}
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-bold text-white truncate group-hover:text-[#D4AF37] transition-colors">{movie.title}</h3>
        <p className="text-xs text-gray-400 mt-1">{movie.year} • {movie.genre[0]}</p>
      </div>
    </Link>
  );
};

export default MovieCard;
