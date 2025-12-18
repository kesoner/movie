import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CURRENT_USER } from '../constants';
import { api } from '../services/api';

interface LayoutProps {
  children: React.ReactNode;
}

const NavItem = ({ to, label, active }: { to: string; label: string; active: boolean }) => (
  <Link
    to={to}
    className={`px-4 py-4 text-[15px] font-medium transition-all duration-300 relative group overflow-hidden ${active
      ? 'text-[#60a5fa]'
      : 'text-gray-300 hover:text-white'
      }`}
  >
    <span className="relative z-10">{label}</span>
    {active && (
      <span className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-500 shadow-[0_0_10px_#3b82f6]"></span>
    )}
    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-500 transition-all duration-300 group-hover:w-full opacity-50"></span>
  </Link>
);

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);
    setDeferredPrompt(null);
  };

  return (
    <div className="min-h-screen bg-[#0b0c15] text-white font-sans selection:bg-blue-500 selection:text-white">
      {/* Top Navbar */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-[#0b0c15]/80 backdrop-blur-xl border-b border-white/5 shadow-[0_4px_30px_rgba(0,0,0,0.1)]' : 'bg-gradient-to-b from-black/80 to-transparent'}`}>
        <div className="max-w-[1920px] mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          {/* Left: Logo & Nav */}
          <div className="flex items-center gap-10">
            <Link to="/" className="flex items-center gap-3 group">
              <img src="/logo.png" alt="寶島映像" className="w-10 h-10 object-contain drop-shadow-[0_0_10px_rgba(59,130,246,0.5)] group-hover:scale-110 transition-transform duration-300" />
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white to-blue-200 group-hover:to-blue-400 transition-all">
                  寶島映像
                </span>
                <span className="text-[10px] text-blue-400/80 tracking-[0.2em] font-medium hidden md:block">TAIWAN CINEMA</span>
              </div>
            </Link>
            <nav className="hidden lg:flex items-center gap-1">
              <NavItem to="/" label="首頁推薦" active={location.pathname === '/'} />
            </nav>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-6">
            {/* Search Bar */}
            <div className="hidden md:flex items-center bg-white/5 hover:bg-white/10 rounded-full px-4 py-2 border border-white/10 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500/50 transition-all w-72 group backdrop-blur-sm">
              <input
                type="text"
                placeholder="搜尋精彩內容..."
                className="bg-transparent border-none outline-none text-sm w-full placeholder-gray-500 text-gray-200 group-focus-within:text-white"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const query = e.currentTarget.value.trim();
                    if (query) {
                      window.location.href = `#/search?q=${encodeURIComponent(query)}`;
                    }
                  }
                }}
              />
              <i className="fas fa-search text-gray-500 group-focus-within:text-blue-400 transition-colors"></i>
            </div>

            <div className="flex items-center gap-6 text-gray-400 text-sm">
              <button className="flex flex-col items-center hover:text-blue-400 transition-all hover:-translate-y-0.5">
                <i className="far fa-clock text-lg mb-0.5"></i>
              </button>
              <button className="flex flex-col items-center hover:text-blue-400 transition-all hover:-translate-y-0.5">
                <i className="fas fa-globe text-lg mb-0.5"></i>
              </button>
              {(CURRENT_USER as any).id === 0 ? (
                <Link to="/login" className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full text-xs font-bold transition-all border border-white/10 hover:border-white/30 text-white">
                  <i className="fas fa-sign-in-alt"></i>
                  <span className="hidden sm:inline">登入</span>
                </Link>
              ) : (
                <Link to="/profile" className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 p-[2px] hover:scale-105 transition-transform shadow-lg shadow-blue-900/40">
                  <img
                    src={(CURRENT_USER as any).avatar}
                    alt="Profile"
                    className="w-full h-full rounded-full object-cover bg-[#0b0c15]"
                  />
                </Link>
              )}
            </div>

            <div className="hidden xl:flex items-center gap-3">
              {deferredPrompt ? (
                <button
                  onClick={handleInstallClick}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 border border-transparent rounded-full px-4 py-2 flex items-center gap-2 text-xs font-bold text-white transition-all shadow-lg animate-pulse cursor-pointer"
                >
                  <i className="fas fa-download"></i> 安裝 App
                </button>
              ) : (
                <button
                  className="bg-white/5 border border-white/10 text-gray-500 rounded-full px-4 py-2 flex items-center gap-2 text-xs font-bold cursor-default"
                  title="目前無法安裝或已安裝"
                >
                  <i className="fas fa-check"></i> 已安裝
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="min-h-screen">
        {children}
      </main>
    </div>
  );
};

export default Layout;