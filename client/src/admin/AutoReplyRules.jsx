import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

export default function AutoReplyRules() {
  const [tab, setTab] = useState('rules');
  const [rules, setRules] = useState([]);
  const [drafts, setDrafts] = useState([]);

  const fetchRules = () => {
    axios.get('/api/auto-reply').then(r => setRules(r.data)).catch(() => {});
  };
  const fetchDrafts = () => {
    axios.get('/api/auto-reply/moments').then(r => setDrafts(r.data)).catch(() => {});
  };

  useEffect(() => {
    fetchRules();
    fetchDrafts();
  }, []);

  // 规则表单
  const [ruleForm, setRuleForm] = useState({ keywords: '', reply: '', images: [], enabled: true });
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // 上传图片
  const uploadImages = async (files) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    const formData = new FormData();
    for (const f of files) {
      formData.append('images', f);
    }
    try {
      const res = await axios.post('/api/auto-reply/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const newImages = res.data.files.map(f => f.url);
      setRuleForm(prev => ({ ...prev, images: [...prev.images, ...newImages] }));
    } catch (err) {
      alert('上传失败，请重试');
    }
    setUploading(false);
  };

  // 粘贴图片
  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const imageFiles = [];
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        imageFiles.push(item.getAsFile());
      }
    }
    if (imageFiles.length > 0) {
      e.preventDefault();
      uploadImages(imageFiles);
    }
  };

  // 拖拽上传
  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    if (files.length > 0) uploadImages(files);
  };

  const removeImage = (index) => {
    setRuleForm(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const addRule = async (e) => {
    e.preventDefault();
    if (!ruleForm.keywords) return alert('请填写关键词');
    if (!ruleForm.reply && ruleForm.images.length === 0) return alert('请填写回复文字或上传图片');
    await axios.post('/api/auto-reply', ruleForm);
    setRuleForm({ keywords: '', reply: '', images: [], enabled: true });
    fetchRules();
  };

  const updateRule = async (id, updates) => {
    await axios.put(`/api/auto-reply/${id}`, updates);
    fetchRules();
  };

  const deleteRule = async (id) => {
    await axios.delete(`/api/auto-reply/${id}`);
    fetchRules();
  };

  // 测试
  const [testMsg, setTestMsg] = useState('');
  const [testResult, setTestResult] = useState(null);

  const testAutoReply = async () => {
    if (!testMsg) return;
    const res = await axios.post('/api/auto-reply/test', { message: testMsg });
    setTestResult(res.data);
  };

  // 朋友圈
  const [draftForm, setDraftForm] = useState({ content: '', scheduled_at: '' });
  const addDraft = async (e) => {
    e.preventDefault();
    if (!draftForm.content) return;
    await axios.post('/api/auto-reply/moments', draftForm);
    setDraftForm({ content: '', scheduled_at: '' });
    fetchDrafts();
  };
  const deleteDraft = async (id) => {
    await axios.delete(`/api/auto-reply/moments/${id}`);
    fetchDrafts();
  };

  return (
    <div className="px-4 py-4 space-y-4">
      <h2 className="text-lg font-bold text-slate-800">自动回复 & 朋友圈</h2>

      <div className="flex bg-slate-200 rounded-lg p-1">
        <button onClick={() => setTab('rules')} className={`flex-1 py-1.5 text-sm rounded-md font-medium ${tab === 'rules' ? 'bg-white shadow' : 'text-slate-600'}`}>关键词回复</button>
        <button onClick={() => setTab('test')} className={`flex-1 py-1.5 text-sm rounded-md font-medium ${tab === 'test' ? 'bg-white shadow' : 'text-slate-600'}`}>测试</button>
        <button onClick={() => setTab('moments')} className={`flex-1 py-1.5 text-sm rounded-md font-medium ${tab === 'moments' ? 'bg-white shadow' : 'text-slate-600'}`}>朋友圈草稿</button>
      </div>

      {/* 关键词规则 */}
      {tab === 'rules' && (
        <div className="space-y-3">
          <form onSubmit={addRule} className="bg-white rounded-xl p-4 border border-slate-200 space-y-3">
            <h3 className="font-bold text-sm text-slate-700">添加回复规则</h3>

            <input
              className="w-full bg-slate-50 rounded px-3 py-2 text-sm border"
              placeholder="关键词（多个用逗号分隔，如：在吗,你好,hi）"
              value={ruleForm.keywords}
              onChange={e => setRuleForm({...ruleForm, keywords: e.target.value})}
            />

            {/* 回复文字 */}
            <textarea
              className="w-full bg-slate-50 rounded px-3 py-2 text-sm border"
              rows="3"
              placeholder="回复文字（支持换行）"
              value={ruleForm.reply}
              onChange={e => setRuleForm({...ruleForm, reply: e.target.value})}
            />

            {/* 图片粘贴/上传区 */}
            <div
              className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center cursor-pointer hover:border-indigo-400 transition-colors"
              onClick={() => fileInputRef.current?.click()}
              onPaste={handlePaste}
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
            >
              {uploading ? (
                <p className="text-sm text-slate-400">上传中...</p>
              ) : (
                <>
                  <p className="text-2xl mb-1">🖼️</p>
                  <p className="text-xs text-slate-500">点击选图片 / Ctrl+V 粘贴 / 拖拽</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">支持从聊天截图直接粘贴</p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={e => uploadImages(e.target.files)}
              />
            </div>

            {/* 已上传图片预览 */}
            {ruleForm.images.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {ruleForm.images.map((img, i) => (
                  <div key={i} className="relative group">
                    <img src={img} alt="" className="w-20 h-20 object-cover rounded-lg border border-slate-200" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white rounded-full w-5 h-5 text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={ruleForm.enabled} onChange={e => setRuleForm({...ruleForm, enabled: e.target.checked})} />
              启用
            </label>

            <button type="submit" className="w-full bg-indigo-500 text-white rounded py-2.5 text-sm font-bold active:scale-[0.98] transition-all">
              添加规则
            </button>
          </form>

          {rules.length === 0 && <p className="text-slate-400 text-sm text-center py-6">还没有规则，添加第一条吧</p>}

          {rules.map(rule => (
            <div key={rule.id} className={`bg-white rounded-xl p-3 border ${rule.enabled ? 'border-slate-200' : 'border-slate-100 opacity-60'}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex flex-wrap gap-1">
                  {rule.keywords.map((kw, i) => (
                    <span key={i} className="text-xs bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded">{kw}</span>
                  ))}
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => updateRule(rule.id, { enabled: !rule.enabled })} className="text-[10px] text-indigo-500">{rule.enabled ? '停用' : '启用'}</button>
                  <button onClick={() => deleteRule(rule.id)} className="text-[10px] text-rose-400">删除</button>
                </div>
              </div>
              {rule.reply && <p className="text-sm text-slate-600 whitespace-pre-wrap mb-2">{rule.reply}</p>}
              {rule.images && rule.images.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {rule.images.map((img, i) => (
                    <img key={i} src={typeof img === 'string' ? img : img.url} alt="" className="w-24 h-24 object-cover rounded-lg border border-slate-200" />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 测试 */}
      {tab === 'test' && (
        <div className="space-y-3">
          <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2">
            <h3 className="font-bold text-sm text-slate-700">测试自动回复</h3>
            <input
              className="w-full bg-slate-50 rounded px-3 py-2 text-sm border"
              placeholder="输入模拟客户消息"
              value={testMsg}
              onChange={e => setTestMsg(e.target.value)}
            />
            <button onClick={testAutoReply} className="w-full bg-indigo-500 text-white rounded py-2 text-sm font-bold">测试</button>
          </div>
          {testResult && (
            <div className={`bg-white rounded-xl p-4 border ${testResult.matched ? 'border-emerald-200' : 'border-amber-200'}`}>
              {testResult.matched ? (
                <>
                  <div className="text-xs text-emerald-600 mb-2">✅ 匹配成功</div>
                  {testResult.reply && (
                    <div className="text-sm text-slate-700 bg-slate-50 rounded p-3 mb-2 whitespace-pre-wrap">{testResult.reply}</div>
                  )}
                  {testResult.images && testResult.images.length > 0 && (
                    <div className="flex gap-2 flex-wrap">
                      {testResult.images.map((img, i) => (
                        <img key={i} src={typeof img === 'string' ? img : img.url} alt="" className="w-24 h-24 object-cover rounded-lg border" />
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="text-xs text-amber-600 mb-1">⚠️ 未匹配</div>
                  <div className="text-sm text-slate-500">没有关键词匹配到这条消息</div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* 朋友圈草稿 */}
      {tab === 'moments' && (
        <div className="space-y-3">
          <form onSubmit={addDraft} className="bg-white rounded-xl p-4 border border-slate-200 space-y-2">
            <h3 className="font-bold text-sm text-slate-700">新增朋友圈草稿</h3>
            <textarea
              className="w-full bg-slate-50 rounded px-3 py-2 text-sm border"
              rows="3"
              placeholder="朋友圈文案"
              value={draftForm.content}
              onChange={e => setDraftForm({...draftForm, content: e.target.value})}
            />
            <input
              className="w-full bg-slate-50 rounded px-3 py-2 text-sm border"
              type="datetime-local"
              placeholder="定时发布时间（可选）"
              value={draftForm.scheduled_at}
              onChange={e => setDraftForm({...draftForm, scheduled_at: e.target.value})}
            />
            <button type="submit" className="w-full bg-indigo-500 text-white rounded py-2 text-sm font-bold">保存草稿</button>
          </form>

          {drafts.length === 0 && <p className="text-slate-400 text-sm text-center py-6">还没有草稿</p>}
          {drafts.map(draft => (
            <div key={draft.id} className={`bg-white rounded-xl p-3 border ${draft.posted ? 'border-slate-100 opacity-60' : 'border-slate-200'}`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-slate-400">{draft.scheduled_at ? `预定: ${new Date(draft.scheduled_at).toLocaleString('zh-CN')}` : '未定时'}</span>
                <div className="flex gap-1">
                  {draft.posted && <span className="text-[10px] bg-emerald-100 text-emerald-600 px-1 py-0.5 rounded">已发布</span>}
                  <button onClick={() => deleteDraft(draft.id)} className="text-[10px] text-rose-400">删除</button>
                </div>
              </div>
              <p className="text-sm text-slate-700 whitespace-pre-wrap">{draft.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
