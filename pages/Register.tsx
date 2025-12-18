import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const AVAILABLE_GENRES = [
  "Action", "Sci-Fi", "Drama", "Horror",
  "Comedy", "Romance", "Thriller", "Animation",
  "Documentary", "Fantasy"
];

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  });
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleGenre = (genre: string) => {
    if (selectedGenres.includes(genre)) {
      setSelectedGenres(selectedGenres.filter(g => g !== genre));
    } else {
      setSelectedGenres([...selectedGenres, genre]);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.registerUser({
        ...formData,
        preferences: selectedGenres
      });
      // Redirect to Login or Home after success
      // For now, go to Login
      navigate('/login');
    } catch (err: any) {
      setError(err.message || '註冊失敗');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-8 bg-[#1a1a1a] rounded-2xl border border-gray-800 animate-fade-in shadow-2xl relative">
      {/* Decorative Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>

      <h1 className="text-3xl font-bold text-center mb-8 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
        建立帳號
      </h1>

      {error && (
        <div className="bg-red-900/30 border border-red-500/50 text-red-200 p-3 rounded mb-6 text-sm flex items-center gap-2">
          <i className="fas fa-exclamation-circle"></i>
          {error}
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-5">
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1">顯示名稱</label>
          <input
            type="text"
            required
            className="w-full bg-black/50 border border-gray-700 rounded-lg p-3 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all placeholder-gray-600"
            placeholder="Alex Streamer"
            value={formData.username}
            onChange={e => setFormData({ ...formData, username: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1">電子郵件</label>
          <input
            type="email"
            required
            className="w-full bg-black/50 border border-gray-700 rounded-lg p-3 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all placeholder-gray-600"
            placeholder="name@example.com"
            value={formData.email}
            onChange={e => setFormData({ ...formData, email: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1">密碼</label>
          <input
            type="password"
            required
            className="w-full bg-black/50 border border-gray-700 rounded-lg p-3 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all placeholder-gray-600"
            placeholder="設定您的密碼"
            value={formData.password}
            onChange={e => setFormData({ ...formData, password: e.target.value })}
          />
        </div>

        {/* Preference Section */}
        <div className="pt-2">
          <label className="block text-sm font-medium text-white mb-2 flex items-center gap-2">
            <i className="fas fa-heart text-pink-500"></i>
            個性偏好 (選擇您喜歡的類型)
          </label>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_GENRES.map(g => (
              <button
                key={g}
                type="button"
                onClick={() => toggleGenre(g)}
                className={`px-3 py-1.5 text-xs rounded-full border transition-all ${selectedGenres.includes(g)
                    ? 'bg-cyan-600 border-cyan-500 text-white shadow-[0_0_10px_rgba(8,145,178,0.5)]'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
                  }`}
              >
                {selectedGenres.includes(g) && <i className="fas fa-check mr-1 text-[10px]"></i>}
                {g}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-gray-500 mt-2">
            * 這將幫助我們提供更精準的 AI 推薦
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold py-3 rounded-lg transition-all transform hover:scale-[1.02] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
        >
          {loading ? <i className="fas fa-circle-notch fa-spin"></i> : <i className="fas fa-user-plus"></i>}
          {loading ? '建立中...' : '立即註冊'}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-gray-500">
        已經有帳號？ <Link to="/login" className="text-cyan-400 hover:underline">登入</Link>
      </div>
    </div>
  );
};

export default Register;