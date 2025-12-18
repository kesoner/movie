import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await api.loginUser({ email, password });

      // Transform backend user to frontend session user (include all data)
      const sessionUser = {
        id: user.id,
        name: user.username,
        email: user.email,
        preferences: user.preferences || [],
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=random`
      };

      localStorage.setItem('currentUser', JSON.stringify(sessionUser));

      // Force reload to apply user context globally (simplest way without Context Provider)
      window.location.href = '#/';
      window.location.reload();

    } catch (err: any) {
      setError(err.message || '登入失敗');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-8 bg-[#1a1a1a] rounded-2xl border border-gray-800 animate-fade-in shadow-2xl relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-50"></div>

      <h1 className="text-3xl font-bold text-center mb-8 text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] to-[#F1C40F]">
        登入 寶島映像
      </h1>

      {error && (
        <div className="bg-red-900/30 border border-red-500/50 text-red-200 p-3 rounded mb-6 text-sm flex items-center gap-2">
          <i className="fas fa-exclamation-circle"></i>
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">電子郵件</label>
          <input
            type="email"
            required
            className="w-full bg-black border border-gray-700 rounded-lg p-3 text-white focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] outline-none transition-all placeholder-gray-600"
            placeholder="name@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">密碼</label>
          <input
            type="password"
            required
            className="w-full bg-black border border-gray-700 rounded-lg p-3 text-white focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] outline-none transition-all placeholder-gray-600"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-[#D4AF37] to-[#B4941F] hover:opacity-90 text-white font-bold py-3 rounded-lg transition-all transform hover:scale-[1.02] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? <i className="fas fa-circle-notch fa-spin"></i> : <i className="fas fa-sign-in-alt"></i>}
          {loading ? '登入中...' : '登入'}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-gray-500">
        還沒有帳號？ <Link to="/register" className="text-[#D4AF37] hover:underline">立即註冊</Link>
      </div>
    </div>
  );
};

export default Login;