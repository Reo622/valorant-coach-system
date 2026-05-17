import { Link } from 'react-router-dom';

const packages = [
  { type: '段位代打', icon: '⚡', desc: '高效上分，安全不封号', tiers: [
    { from: '白银', to: '黄金', price: 60 },
    { from: '黄金', to: '铂金', price: 120 },
    { from: '铂金', to: '钻石', price: 200 },
    { from: '钻石', to: '神话', price: 400 },
    { from: '神话', to: '赋能', price: 800 },
  ]},
  { type: '陪练上分', icon: '🔥', desc: '1对1带你上分，语音沟通', tiers: [
    { from: '1小时体验', to: '', price: 25 },
    { from: '3小时', to: '', price: 70 },
    { from: '5小时包', to: '（省¥25）', price: 100 },
    { from: '10小时包', to: '（省¥80）', price: 170 },
  ]},
  { type: '1v1教学', icon: '🎓', desc: '英雄专精/地图思路/枪法特训', tiers: [
    { from: '1课时(60分钟)', to: '', price: 35 },
    { from: '3课时', to: '', price: 95 },
    { from: '5课时包', to: '（省¥40）', price: 135 },
    { from: '10课时包', to: '（省¥100）', price: 250 },
  ]},
];

export default function Pricing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white px-4 pb-8">
      <header className="text-center pt-10 pb-4">
        <Link to="/" className="text-slate-400 text-xs block mb-2">← 返回首页</Link>
        <h1 className="text-xl font-bold">服务价格</h1>
        <p className="text-slate-400 text-xs mt-1">价格透明，无隐藏费用</p>
      </header>

      <div className="space-y-4 max-w-md mx-auto">
        {packages.map((pkg, i) => (
          <div key={i} className="bg-slate-800/80 rounded-xl border border-slate-700/50 overflow-hidden">
            <div className="p-4 border-b border-slate-700/30">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{pkg.icon}</span>
                <div>
                  <h2 className="font-bold text-base">{pkg.type}</h2>
                  <p className="text-xs text-slate-400">{pkg.desc}</p>
                </div>
              </div>
            </div>
            <div className="divide-y divide-slate-700/30">
              {pkg.tiers.map((t, j) => (
                <div key={j} className="flex items-center justify-between px-4 py-3 hover:bg-slate-700/30 transition-colors">
                  <div>
                    <span className="text-sm">{t.from}</span>
                    {t.to && <span className="text-xs text-slate-500"> → {t.to}</span>}
                    {t.from.includes('包') && <span className="text-xs bg-rose-500/20 text-rose-400 ml-1 px-1.5 py-0.5 rounded">推荐</span>}
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-indigo-400">¥{t.price}</span>
                    {j === 0 && <div className="text-[10px] text-slate-500">起</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="text-center mt-6">
        <p className="text-slate-400 text-sm">📱 加微信 <span className="text-indigo-300 font-bold">下单/咨询</span></p>
        <Link to="/" className="inline-block mt-3 bg-indigo-500 hover:bg-indigo-600 px-8 py-3 rounded-xl text-sm font-bold active:scale-95 transition-all">
          立即预约
        </Link>
      </div>
    </div>
  );
}
