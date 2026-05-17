import { useState, useEffect } from 'react';
import axios from 'axios';

export default function ContentHub() {
  const [tab, setTab] = useState('materials');
  const [materials, setMaterials] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [generated, setGenerated] = useState(null);

  const fetchMaterials = () => {
    axios.get('/api/materials').then(r => setMaterials(r.data)).catch(() => {});
  };
  const fetchTemplates = () => {
    axios.get('/api/templates').then(r => setTemplates(r.data)).catch(() => {});
  };

  useEffect(() => {
    fetchMaterials();
    fetchTemplates();
  }, []);

  // 素材相关
  const [matForm, setMatForm] = useState({ type: '图片', coach_name: '', description: '', file_url: '', file_name: '' });

  const addMaterial = async (e) => {
    e.preventDefault();
    await axios.post('/api/materials', matForm);
    setMatForm({ type: '图片', coach_name: '', description: '', file_url: '', file_name: '' });
    fetchMaterials();
  };

  const toggleUsed = async (mat) => {
    await axios.put(`/api/materials/${mat.id}`, { used: !mat.used });
    fetchMaterials();
  };

  const deleteMaterial = async (id) => {
    if (!confirm('确定删除？')) return;
    await axios.delete(`/api/materials/${id}`);
    fetchMaterials();
  };

  // 模板相关
  const [tplForm, setTplForm] = useState({ category: '精彩操作', template_text: '', hashtags: '#无畏契约手游 #瓦手 #无畏契约陪练' });
  const [genVars, setGenVars] = useState({});
  const [genTplId, setGenTplId] = useState('');

  const addTemplate = async (e) => {
    e.preventDefault();
    if (!tplForm.template_text) return alert('请填写模板内容');
    await axios.post('/api/templates', tplForm);
    setTplForm({ category: '精彩操作', template_text: '', hashtags: '#无畏契约手游 #瓦手 #无畏契约陪练' });
    fetchTemplates();
  };

  const deleteTemplate = async (id) => {
    await axios.delete(`/api/templates/${id}`);
    fetchTemplates();
  };

  const generateCopy = async () => {
    if (!genTplId) return alert('请先选择一个模板');
    const res = await axios.post('/api/templates/generate', { template_id: genTplId, variables: genVars });
    setGenerated(res.data);
  };

  return (
    <div className="px-4 py-4 space-y-4">
      <h2 className="text-lg font-bold text-slate-800">素材库 & 文案</h2>

      {/* Tab切换 */}
      <div className="flex bg-slate-200 rounded-lg p-1">
        <button onClick={() => setTab('materials')} className={`flex-1 py-1.5 text-sm rounded-md font-medium transition-all ${tab === 'materials' ? 'bg-white shadow' : 'text-slate-600'}`}>素材库</button>
        <button onClick={() => setTab('templates')} className={`flex-1 py-1.5 text-sm rounded-md font-medium transition-all ${tab === 'templates' ? 'bg-white shadow' : 'text-slate-600'}`}>文案模板</button>
        <button onClick={() => setTab('generate')} className={`flex-1 py-1.5 text-sm rounded-md font-medium transition-all ${tab === 'generate' ? 'bg-white shadow' : 'text-slate-600'}`}>生成配文</button>
      </div>

      {/* 素材库 */}
      {tab === 'materials' && (
        <div className="space-y-3">
          <form onSubmit={addMaterial} className="bg-white rounded-xl p-4 border border-slate-200 space-y-2">
            <h3 className="font-bold text-sm text-slate-700">添加素材</h3>
            <select className="w-full bg-slate-50 rounded px-3 py-2 text-sm border" value={matForm.type} onChange={e => setMatForm({...matForm, type: e.target.value})}>
              <option value="图片">图片</option><option value="视频">视频</option>
            </select>
            <input className="w-full bg-slate-50 rounded px-3 py-2 text-sm border" placeholder="教练名" value={matForm.coach_name} onChange={e => setMatForm({...matForm, coach_name: e.target.value})} />
            <input className="w-full bg-slate-50 rounded px-3 py-2 text-sm border" placeholder="素材链接/文件名" value={matForm.file_url} onChange={e => setMatForm({...matForm, file_url: e.target.value})} />
            <input className="w-full bg-slate-50 rounded px-3 py-2 text-sm border" placeholder="描述" value={matForm.description} onChange={e => setMatForm({...matForm, description: e.target.value})} />
            <button type="submit" className="w-full bg-indigo-500 text-white rounded py-2 text-sm font-bold">添加素材</button>
          </form>

          <div className="space-y-2">
            {materials.length === 0 && <p className="text-slate-400 text-sm text-center py-4">暂无素材</p>}
            {materials.map(mat => (
              <div key={mat.id} className="bg-white rounded-xl p-3 border border-slate-200 flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">{mat.type}</span>
                    {mat.used && <span className="text-[10px] bg-emerald-100 text-emerald-600 px-1 py-0.5 rounded">已用</span>}
                  </div>
                  <div className="text-sm font-semibold mt-1 truncate">{mat.description || mat.file_name || '未命名'}</div>
                  <div className="text-xs text-slate-400">{mat.coach_name} · {new Date(mat.created_at).toLocaleDateString('zh-CN')}</div>
                </div>
                <div className="flex gap-1 flex-shrink-0 ml-2">
                  <button onClick={() => toggleUsed(mat)} className="text-[10px] text-indigo-500 px-1">{mat.used ? '标记未用' : '标记已用'}</button>
                  <button onClick={() => deleteMaterial(mat.id)} className="text-[10px] text-rose-400 px-1">删除</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 文案模板 */}
      {tab === 'templates' && (
        <div className="space-y-3">
          <form onSubmit={addTemplate} className="bg-white rounded-xl p-4 border border-slate-200 space-y-2">
            <h3 className="font-bold text-sm text-slate-700">添加文案模板</h3>
            <select className="w-full bg-slate-50 rounded px-3 py-2 text-sm border" value={tplForm.category} onChange={e => setTplForm({...tplForm, category: e.target.value})}>
              <option value="精彩操作">精彩操作</option><option value="战绩展示">战绩展示</option><option value="好评截图">好评截图</option><option value="教学干货">教学干货</option><option value="其他">其他</option>
            </select>
            <textarea className="w-full bg-slate-50 rounded px-3 py-2 text-sm border" rows="3" placeholder="模板内容（用{变量名}做占位符，如：{教练名}）" value={tplForm.template_text} onChange={e => setTplForm({...tplForm, template_text: e.target.value})} required />
            <input className="w-full bg-slate-50 rounded px-3 py-2 text-sm border" placeholder="话题标签" value={tplForm.hashtags} onChange={e => setTplForm({...tplForm, hashtags: e.target.value})} />
            <button type="submit" className="w-full bg-indigo-500 text-white rounded py-2 text-sm font-bold">添加模板</button>
          </form>

          <div className="space-y-2">
            {templates.length === 0 && <p className="text-slate-400 text-sm text-center py-4">暂无模板，先添加一个吧</p>}
            {templates.map(tpl => (
              <div key={tpl.id} className="bg-white rounded-xl p-3 border border-slate-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded">{tpl.category}</span>
                  <button onClick={() => deleteTemplate(tpl.id)} className="text-[10px] text-rose-400">删除</button>
                </div>
                <p className="text-sm text-slate-700 whitespace-pre-wrap">{tpl.template_text}</p>
                <p className="text-xs text-indigo-400 mt-1">{tpl.hashtags}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 生成配文 */}
      {tab === 'generate' && (
        <div className="space-y-3">
          <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3">
            <h3 className="font-bold text-sm text-slate-700">一键生成配文</h3>
            <select className="w-full bg-slate-50 rounded px-3 py-2 text-sm border" value={genTplId} onChange={e => setGenTplId(e.target.value)}>
              <option value="">选择模板</option>
              {templates.map(tpl => (
                <option key={tpl.id} value={tpl.id}>[{tpl.category}] {tpl.template_text.substring(0, 30)}...</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input className="bg-slate-50 rounded px-3 py-2 text-sm border" placeholder="{教练名}" value={genVars['教练名'] || ''} onChange={e => setGenVars({...genVars, '教练名': e.target.value})} />
              <input className="bg-slate-50 rounded px-3 py-2 text-sm border" placeholder="{段位}" value={genVars['段位'] || ''} onChange={e => setGenVars({...genVars, '段位': e.target.value})} />
              <input className="bg-slate-50 rounded px-3 py-2 text-sm border" placeholder="{英雄}" value={genVars['英雄'] || ''} onChange={e => setGenVars({...genVars, '英雄': e.target.value})} />
              <input className="bg-slate-50 rounded px-3 py-2 text-sm border" placeholder="{价格}" value={genVars['价格'] || ''} onChange={e => setGenVars({...genVars, '价格': e.target.value})} />
            </div>
            <button onClick={generateCopy} className="w-full bg-indigo-500 text-white rounded py-2 text-sm font-bold">生成</button>
          </div>

          {generated && (
            <div className="bg-white rounded-xl p-4 border border-emerald-200 space-y-2">
              <h3 className="font-bold text-sm text-emerald-700">生成结果（复制使用）</h3>
              <pre className="text-sm text-slate-700 whitespace-pre-wrap bg-slate-50 rounded p-3">{generated.full}</pre>
              <button onClick={() => navigator.clipboard.writeText(generated.full)} className="w-full bg-emerald-500 text-white rounded py-2 text-sm font-bold">📋 一键复制</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
