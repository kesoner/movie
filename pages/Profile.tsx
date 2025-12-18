import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CURRENT_USER } from '../constants';
import { api } from '../services/api';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Cast to any to access preferences if not in Type definition
  const user = CURRENT_USER as any;
  const preferences = user.preferences || [];

  useEffect(() => {
    if (user.id === 0) {
      // Guest
      return;
    }
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const data = await api.getUserHistory(user.id);
        setHistory(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [user.id]);

  const handleLogout = () => {
    if (window.confirm('確定要登出嗎？')) {
      localStorage.removeItem('currentUser');
      window.location.href = '#/';
      window.location.reload();
    }
  };

  if (user.id === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-fade-in">
        <i className="fas fa-user-lock text-6xl text-gray-600 mb-6"></i>
        <h2 className="text-2xl font-bold mb-4">請先登入</h2>
        <p className="text-gray-400 mb-8">登入後即可查看觀看紀錄與個人化推薦。</p>
        <Link to="/login" className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full font-bold shadow-lg hover:scale-105 transition-transform">
          立即登入 / 註冊
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-20">

      {/* Header Card */}
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-3xl blur-xl transition-all duration-500 group-hover:blur-2xl"></div>
        <div className="relative flex flex-col md:flex-row items-center gap-8 p-8 bg-[#1a1a1a]/80 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl">

          <div className="relative">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-32 h-32 rounded-full border-4 border-[#0b0c15] shadow-[0_0_30px_rgba(59,130,246,0.5)] transition-transform duration-500 hover:scale-105"
            />
            <div className="absolute bottom-1 right-1 w-6 h-6 bg-green-500 border-4 border-[#1a1a1a] rounded-full"></div>
          </div>

          <div className="flex-1 text-center md:text-left space-y-2">
            <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              {user.name}
            </h1>
            <p className="text-gray-400 flex items-center justify-center md:justify-start gap-2">
              <i className="fas fa-envelope text-blue-500"></i> {user.email || 'user@example.com'}
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-4">
              {preferences.length > 0 ? preferences.map((tag: string, i: number) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-blue-300 backdrop-blur-sm animate-fade-in-up"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  #{tag}
                </span>
              )) : (
                <span className="text-gray-600 text-sm">尚無偏好設定</span>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={handleLogout}
              className="px-6 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-xl transition-all flex items-center gap-2 text-sm font-bold"
            >
              <i className="fas fa-sign-out-alt"></i> 登出
            </button>
            <button className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-xl transition-all text-sm text-gray-300">
              <i className="fas fa-cog mr-2"></i> 設定
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: '觀看電影', value: history.length, icon: 'fa-film', color: 'text-blue-400' },
          { label: '總時數', value: Math.round(history.reduce((acc, curr) => acc + curr.duration, 0) / 60) + ' min', icon: 'fa-clock', color: 'text-purple-400' },
          { label: '收藏', value: '12', icon: 'fa-heart', color: 'text-pink-400' },
          { label: '評論', value: '5', icon: 'fa-comment', color: 'text-yellow-400' }
        ].map((stat, i) => (
          <div key={i} className="bg-[#1a1a1a] p-6 rounded-2xl border border-gray-800 hover:border-gray-700 transition-all hover:-translate-y-1 group">
            <div className={`text-2xl mb-2 ${stat.color} group-hover:scale-110 transition-transform origin-left`}>
              <i className={`fas ${stat.icon}`}></i>
            </div>
            <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
            <div className="text-xs text-gray-500">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Watch History Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <i className="fas fa-history text-cyan-500"></i> 觀看紀錄
          </h2>
          <button className="text-sm text-gray-500 hover:text-white transition-colors">查看全部</button>
        </div>

        {loading ? (
          <div className="flex gap-4 overflow-hidden">
            {[1, 2, 3, 4].map(i => <div key={i} className="w-40 h-60 bg-gray-800 rounded-lg animate-pulse shrink-0"></div>)}
          </div>
        ) : history.length > 0 ? (
          <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
            {history.map((item, i) => (
              <Link
                to={`/movie/${item.movieId}`}
                key={item.actionId}
                className="shrink-0 w-40 group relative animate-fade-in-right"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="aspect-[2/3] rounded-lg overflow-hidden mb-3 relative">
                  <img src={item.posterUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <i className="fas fa-play text-white text-3xl"></i>
                  </div>
                  <div className="absolute bottom-1 right-1 bg-black/80 px-1.5 py-0.5 rounded text-[10px] text-gray-300">
                    {Math.round(item.duration)}s
                  </div>
                </div>
                <h3 className="font-bold text-sm truncate group-hover:text-cyan-400 transition-colors">{item.title}</h3>
                <div className="text-xs text-gray-500 mt-1">
                  {new Date(item.timestamp).toLocaleDateString()}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-12 border border-dashed border-gray-800 rounded-3xl text-center text-gray-500">
            <i className="far fa-sad-tear text-4xl mb-4 opacity-30"></i>
            <p>尚無觀看紀錄，快去首頁探索吧！</p>
          </div>
        )}
      </div>

    </div>
  );
};

export default Profile;