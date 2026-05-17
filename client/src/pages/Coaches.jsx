import { useState } from 'react';
import { Link } from 'react-router-dom';

const defaultCoaches = [
  { name: 'XX丶杰特绝活', rank: '赋能', hero: '杰特', price: 30, winRate: '82%', desc: '国服杰特绝活哥，场均25+击杀', badge: '🔥' },
  { name: '烟位教学王', rank: '神话2', hero: '烟位', price: 25, winRate: '78%', desc: '专精烟位，大局观一流', badge: '💨' },
  { name: '沉稳上分机器', rank: '赋能', hero: '雷兹', price: 35, winRate: '85%', desc: '职业退役选手，稳如老狗', badge: '⚡' },
  { name: 'Genji丶刀', rank: '神话1', hero: '贤者', price: 22, winRate: '76%', desc: '贤者专精，奶妈天花板', badge: '💊' },
  { name: '小雪陪练', rank: '钻石3', hero: '菲尼克斯', price: 18, winRate: '72%', desc: '人美声甜，耐心教学', badge: '🌸' },
];

const rankOrder = ['钻石3', '神话1', '神话2', '赋能'];

export default function Coaches() {
  const [filter, setFilter] = useState({ rank: '', sort: 'price' });

  let coaches = [...defaultCoaches];
  if (filter.rank) coaches = coaches.filter(c => c.rank === filter.rank);
  coaches.sort((a, b) => {
    if (filter.sort === 'price') return a.price - b.price;
    if (filter.sort === 'rank') return rankOrder.indexOf(b.rank) - rankOrder.indexOf(a.rank);
    return b.winRate.localeCompare(a.winRate);
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white px-4 pb-8">
      <header className="text-center pt-10 pb-4">
        <Link to="/" className="text-slate-400 text-xs block mb-2">← 返回首页</Link>
        <h1 className="text-xl font-bold">全部教练</h1>
      </header>

      {/* 筛选 */}
      <div className="flex gap-2 mb-4 max-w-md mx-auto">
        <select className="flex-1 bg-slate-800 rounded-lg px-3 py-2 text-sm border border-slate-700" value={filter.rank} onChange={e => setFilter({...filter, rank: e.target.value})}>
          <option value="">全部段位</option>
          <option value="赋能">赋能</option>
          <option value="神话2">神话2</option>
          <option value="神话1">神话1</option>
          <option value="钻石3">钻石3</option>
        </select>
        <select className="flex-1 bg-slate-800 rounded-lg px-3 py-2 text-sm border border-slate-700" value={filter.sort} onChange={e => setFilter({...filter, sort: e.target.value})}>
          <option value="rank">按段位</option>
          <option value="price">按价格</option>
          <option value="winrate">按胜率</option>
        </select>
      </div>

      <div className="space-y-3 max-w-md mx-auto">
        {coaches.map((c, i) => (
          <div key={i} className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/50 flex gap-3 items-center">
            <div className="text-3xl w-12 h-12 flex items-center justify-center bg-slate-700/50 rounded-full flex-shrink-0">{c.badge}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm truncate">{c.name}</span>
                <span className="text-xs bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded">{c.rank}</span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5">擅长{c.hero} · 胜率{c.winRate}</div>
              <div className="text-xs text-slate-500 mt-0.5">{c.desc}</div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-lg font-bold text-indigo-400">¥{c.price}</div>
              <div className="text-[10px] text-slate-500">/小时</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
