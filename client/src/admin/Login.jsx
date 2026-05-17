import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post('/api/admin/login', { password });
      localStorage.setItem('admin_token', res.data.token);
      navigate('/admin/dashboard');
    } catch {
      setError('密码错误');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">🎯</div>
          <h1 className="text-xl font-bold text-white">管理后台</h1>
          <p className="text-slate-400 text-sm mt-1">无畏契约陪练系统</p>
        </div>
        <form onSubmit={handleLogin} className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <input
            type="password"
            className="w-full bg-slate-700 rounded-lg px-4 py-3 text-white text-sm border border-slate-600 focus:border-indigo-400 outline-none mb-3"
            placeholder="输入管理密码"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoFocus
          />
          {error && <p className="text-rose-400 text-xs mb-3">{error}</p>}
          <button
            type="submit"
            className="w-full bg-indigo-500 hover:bg-indigo-600 active:scale-[0.98] transition-all rounded-lg py-3 text-sm font-bold text-white"
          >
            登录
          </button>
        </form>
      </div>
    </div>
  );
}
