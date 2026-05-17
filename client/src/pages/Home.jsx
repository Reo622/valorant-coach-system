import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function Home() {
  const [pageContent, setPageContent] = useState(null);
  const [form, setForm] = useState({ name: '', wechat_id: '', phone: '', service_interest: '', target_rank: '' });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    axios.get('/api/content').then(r => setPageContent(r.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.wechat_id) return alert('请填写微信号');
    try {
      await axios.post('/api/leads', { ...form, source: 'H5页面' });
      setSubmitted(true);
    } catch {
      alert('提交失败，请稍后再试');
    }
  };

  const content = pageContent || { hero: { title: '无畏契约手游 · 专业陪练', subtitle: '神话赋能教练 | 不满意退 | 随时可约' }, services: [], wechat_id: '你的微信号' };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Hero */}
      <header className="text-center px-4 pt-12 pb-6">
        <div className="text-5xl mb-3">🎯</div>
        <h1 className="text-2xl font-bold tracking-tight">{content.hero.title}</h1>
        <p className="text-slate-400 mt-2 text-sm">{content.hero.subtitle}</p>
      </header>

      {/* 服务卡片 */}
      <section className="px-4 py-4">
        <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
          {content.services.map(s => (
            <Link key={s.id} to="/pricing" className="bg-slate-800/80 rounded-xl p-3 text-center border border-slate-700/50 active:scale-95 transition-transform">
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className="text-xs font-semibold">{s.name}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{s.desc}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* 教练卡片 */}
      <section className="px-4 py-4">
        <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
          <span>⭐ 精选教练</span>
          <Link to="/coaches" className="text-xs text-indigo-400 font-normal ml-auto">查看全部 →</Link>
        </h2>
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4">
          {[
            { name: 'XX丶杰特绝活', rank: '赋能', hero: '杰特', price: 30, winRate: '82%', avatar: '🔥' },
            { name: '烟位教学王', rank: '神话2', hero: '烟位', price: 25, winRate: '78%', avatar: '💨' },
            { name: '沉稳上分机器', rank: '赋能', hero: '雷兹', price: 35, winRate: '85%', avatar: '⚡' },
          ].map((coach, i) => (
            <div key={i} className="min-w-[140px] bg-slate-800/80 rounded-xl p-3 border border-slate-700/50 flex-shrink-0">
              <div className="text-3xl text-center mb-2">{coach.avatar}</div>
              <div className="text-sm font-bold truncate">{coach.name}</div>
              <div className="text-xs text-amber-400">{coach.rank}</div>
              <div className="text-xs text-slate-400">{coach.hero} · 胜率{coach.winRate}</div>
              <div className="text-sm font-bold text-indigo-400 mt-1">¥{coach.price}/时</div>
            </div>
          ))}
        </div>
      </section>

      {/* 评价 */}
      <section className="px-4 py-4">
        <h2 className="text-lg font-bold mb-3">
          <Link to="/reviews" className="flex items-center gap-2 text-white">
            <span>💬 学员评价</span>
            <span className="text-xs text-indigo-400 font-normal ml-auto">查看更多 →</span>
          </Link>
        </h2>
        <div className="space-y-2">
          {[
            { name: '张老板', rating: 5, text: '从黄金三打到铂金二，两天搞定，效率拉满！', tag: '代打' },
            { name: '李同学', rating: 5, text: '教练很耐心，教了很多我之前不会的烟位技巧', tag: '教学' },
            { name: '王哥', rating: 4, text: '陪练了一下午，从白银上到了黄金，体验很好', tag: '陪练' },
          ].map((r, i) => (
            <div key={i} className="bg-slate-800/60 rounded-lg p-3 border border-slate-700/30">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-semibold">{r.name}</span>
                <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded">{r.tag}</span>
              </div>
              <div className="text-amber-400 text-xs mb-1">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div>
              <p className="text-slate-300 text-xs">{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 留资表单 */}
      <section className="px-4 py-4" id="lead-form">
        <h2 className="text-lg font-bold mb-3">📋 快速预约</h2>
        {submitted ? (
          <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-xl p-6 text-center">
            <div className="text-3xl mb-2">✅</div>
            <p className="font-semibold text-emerald-300">提交成功！</p>
            <p className="text-sm text-slate-300 mt-1">请添加微信 <span className="text-indigo-400 font-bold">{content.wechat_id}</span> 我会马上联系你</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/30 space-y-3">
            <input
              className="w-full bg-slate-700/50 rounded-lg px-3 py-2.5 text-sm border border-slate-600/30 focus:border-indigo-400 outline-none"
              placeholder="你的微信号 *"
              value={form.wechat_id}
              onChange={e => setForm({...form, wechat_id: e.target.value})}
              required
            />
            <input
              className="w-full bg-slate-700/50 rounded-lg px-3 py-2.5 text-sm border border-slate-600/30 focus:border-indigo-400 outline-none"
              placeholder="怎么称呼你"
              value={form.name}
              onChange={e => setForm({...form, name: e.target.value})}
            />
            <select
              className="w-full bg-slate-700/50 rounded-lg px-3 py-2.5 text-sm border border-slate-600/30 text-slate-300 outline-none"
              value={form.service_interest}
              onChange={e => setForm({...form, service_interest: e.target.value})}
            >
              <option value="">想选什么服务？</option>
              <option value="陪练上分">陪练上分</option>
              <option value="段位代打">段位代打</option>
              <option value="1v1教学">1v1教学</option>
            </select>
            <input
              className="w-full bg-slate-700/50 rounded-lg px-3 py-2.5 text-sm border border-slate-600/30 focus:border-indigo-400 outline-none"
              placeholder="当前段位 → 目标段位"
              value={form.target_rank}
              onChange={e => setForm({...form, target_rank: e.target.value})}
            />
            <button
              type="submit"
              className="w-full bg-indigo-500 hover:bg-indigo-600 active:scale-[0.98] transition-all rounded-lg py-3 text-sm font-bold"
            >
              提交预约
            </button>
          </form>
        )}
      </section>

      {/* 底部微信 */}
      <footer className="text-center px-4 py-8 text-slate-400 text-xs">
        <p className="mb-1">📱 微信：<span className="text-indigo-300 font-bold">{content.wechat_id}</span></p>
        <p>扫码或搜索添加，了解更多</p>
        <div className="mt-6 flex justify-center gap-6 text-xs">
          <Link to="/coaches" className="text-slate-400 hover:text-white">教练</Link>
          <Link to="/pricing" className="text-slate-400 hover:text-white">价格</Link>
          <Link to="/reviews" className="text-slate-400 hover:text-white">评价</Link>
        </div>
      </footer>
    </div>
  );
}
