import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Settings() {
  const [content, setContent] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    axios.get('/api/content').then(r => setContent(r.data)).catch(() => {});
  }, []);

  const handleSave = async () => {
    await axios.put('/api/content', content);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (!content) return <div className="px-4 py-4 text-slate-400">加载中...</div>;

  return (
    <div className="px-4 py-4 space-y-4">
      <h2 className="text-lg font-bold text-slate-800">页面内容配置</h2>
      <p className="text-xs text-slate-500">修改H5展示页的内容，保存后立即生效</p>

      {/* Hero区域 */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2">
        <h3 className="font-bold text-sm text-slate-700">首页标题</h3>
        <input
          className="w-full bg-slate-50 rounded px-3 py-2 text-sm border"
          value={content.hero?.title || ''}
          onChange={e => setContent({...content, hero: {...content.hero, title: e.target.value}})}
        />
        <input
          className="w-full bg-slate-50 rounded px-3 py-2 text-sm border"
          value={content.hero?.subtitle || ''}
          onChange={e => setContent({...content, hero: {...content.hero, subtitle: e.target.value}})}
        />
      </div>

      {/* 服务卡片 */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3">
        <h3 className="font-bold text-sm text-slate-700">服务类型</h3>
        {(content.services || []).map((srv, i) => (
          <div key={srv.id} className="flex gap-2 items-center">
            <input className="w-12 bg-slate-50 rounded px-2 py-1.5 text-sm border text-center" value={srv.icon} onChange={e => {
              const svcs = [...content.services];
              svcs[i] = {...svcs[i], icon: e.target.value};
              setContent({...content, services: svcs});
            }} />
            <input className="flex-1 bg-slate-50 rounded px-2 py-1.5 text-sm border" placeholder="名称" value={srv.name} onChange={e => {
              const svcs = [...content.services];
              svcs[i] = {...svcs[i], name: e.target.value};
              setContent({...content, services: svcs});
            }} />
            <input className="flex-1 bg-slate-50 rounded px-2 py-1.5 text-sm border" placeholder="描述" value={srv.desc} onChange={e => {
              const svcs = [...content.services];
              svcs[i] = {...svcs[i], desc: e.target.value};
              setContent({...content, services: svcs});
            }} />
          </div>
        ))}
      </div>

      {/* 微信 */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2">
        <h3 className="font-bold text-sm text-slate-700">联系方式</h3>
        <input
          className="w-full bg-slate-50 rounded px-3 py-2 text-sm border"
          placeholder="微信号"
          value={content.wechat_id || ''}
          onChange={e => setContent({...content, wechat_id: e.target.value})}
        />
      </div>

      {/* 保存 */}
      <button onClick={handleSave} className={`w-full rounded py-3 text-sm font-bold text-white transition-all ${saved ? 'bg-emerald-500' : 'bg-indigo-500 hover:bg-indigo-600'}`}>
        {saved ? '✅ 已保存' : '保存设置'}
      </button>
    </div>
  );
}
