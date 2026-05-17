import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';

const navItems = [
  { path: '/admin/dashboard', label: '📊 看板' },
  { path: '/admin/leads', label: '📋 线索' },
  { path: '/admin/commissions', label: '💰 佣金' },
  { path: '/admin/content-hub', label: '🎬 素材' },
  { path: '/admin/auto-reply', label: '🤖 自动回复' },
  { path: '/admin/settings', label: '⚙️ 设置' },
];

export default function AdminLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin');
      return;
    }
    // 设置axios默认header
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setAuthorized(true);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    navigate('/admin');
  };

  if (!authorized) return null;

  return (
    <div className="min-h-screen bg-slate-100">
      {/* 顶部导航 */}
      <header className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <span className="text-lg">🎯</span>
          <span className="font-bold text-sm">管理后台</span>
        </div>
        <button onClick={handleLogout} className="text-xs text-slate-400 hover:text-white">退出</button>
      </header>

      {/* 底部导航栏 */}
      <div className="bg-white border-t border-slate-200 fixed bottom-0 left-0 right-0 flex overflow-x-auto z-10">
        {navItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex-1 min-w-[64px] text-center py-2 text-[10px] whitespace-nowrap ${
              location.pathname === item.path
                ? 'text-indigo-600 border-t-2 border-indigo-600 font-semibold'
                : 'text-slate-500'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {/* 内容区 */}
      <main className="pb-16">
        {children}
      </main>
    </div>
  );
}
