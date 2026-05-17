import { useState, useEffect } from 'react';
import axios from 'axios';

const statuses = ['新线索', '已联系', '已拉群', '已成交', '已流失'];
const statusColors = {
  '新线索': 'bg-indigo-100 text-indigo-700',
  '已联系': 'bg-blue-100 text-blue-700',
  '已拉群': 'bg-amber-100 text-amber-700',
  '已成交': 'bg-emerald-100 text-emerald-700',
  '已流失': 'bg-slate-100 text-slate-600',
};

export default function LeadManage() {
  const [leads, setLeads] = useState([]);
  const [filter, setFilter] = useState({ status: '', source: '' });
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});

  const fetchLeads = () => {
    const params = {};
    if (filter.status) params.status = filter.status;
    if (filter.source) params.source = filter.source;
    axios.get('/api/leads', { params }).then(r => setLeads(r.data.items)).catch(() => {});
  };

  useEffect(() => { fetchLeads(); }, [filter]);

  const openEdit = (lead) => {
    setEditing(lead.id);
    setEditForm({ ...lead });
  };

  const saveEdit = async () => {
    await axios.put(`/api/leads/${editing}`, editForm);
    setEditing(null);
    fetchLeads();
  };

  const deleteLead = async (id) => {
    if (!confirm('确定删除？')) return;
    await axios.delete(`/api/leads/${id}`);
    fetchLeads();
  };

  return (
    <div className="px-4 py-4 space-y-4">
      <h2 className="text-lg font-bold text-slate-800">线索管理 ({leads.length})</h2>

      {/* 筛选 */}
      <div className="flex gap-2">
        <select className="flex-1 bg-white rounded-lg px-3 py-2 text-sm border border-slate-200" value={filter.status} onChange={e => setFilter({...filter, status: e.target.value})}>
          <option value="">全部状态</option>
          {statuses.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="flex-1 bg-white rounded-lg px-3 py-2 text-sm border border-slate-200" value={filter.source} onChange={e => setFilter({...filter, source: e.target.value})}>
          <option value="">全部来源</option>
          <option value="抖音">抖音</option>
          <option value="快手">快手</option>
          <option value="朋友圈">朋友圈</option>
          <option value="朋友推荐">朋友推荐</option>
          <option value="其他">其他</option>
        </select>
      </div>

      {/* 线索列表 */}
      <div className="space-y-2">
        {leads.length === 0 && <p className="text-slate-400 text-sm text-center py-8">暂无线索</p>}
        {leads.map(lead => (
          <div key={lead.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            {editing === lead.id ? (
              /* 编辑模式 */
              <div className="p-3 space-y-2">
                <input className="w-full bg-slate-50 rounded px-2 py-1 text-sm border" placeholder="姓名" value={editForm.name || ''} onChange={e => setEditForm({...editForm, name: e.target.value})} />
                <input className="w-full bg-slate-50 rounded px-2 py-1 text-sm border" placeholder="微信号" value={editForm.wechat_id || ''} onChange={e => setEditForm({...editForm, wechat_id: e.target.value})} />
                <input className="w-full bg-slate-50 rounded px-2 py-1 text-sm border" placeholder="意向服务" value={editForm.service_interest || ''} onChange={e => setEditForm({...editForm, service_interest: e.target.value})} />
                <input className="w-full bg-slate-50 rounded px-2 py-1 text-sm border" placeholder="目标段位" value={editForm.target_rank || ''} onChange={e => setEditForm({...editForm, target_rank: e.target.value})} />
                <select className="w-full bg-slate-50 rounded px-2 py-1 text-sm border" value={editForm.status || ''} onChange={e => setEditForm({...editForm, status: e.target.value})}>
                  {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <select className="w-full bg-slate-50 rounded px-2 py-1 text-sm border" value={editForm.source || ''} onChange={e => setEditForm({...editForm, source: e.target.value})}>
                  <option value="抖音">抖音</option><option value="快手">快手</option><option value="朋友圈">朋友圈</option><option value="朋友推荐">朋友推荐</option><option value="其他">其他</option>
                </select>
                <textarea className="w-full bg-slate-50 rounded px-2 py-1 text-sm border" rows="2" placeholder="备注" value={editForm.notes || ''} onChange={e => setEditForm({...editForm, notes: e.target.value})} />
                <div className="flex gap-2">
                  <button onClick={saveEdit} className="flex-1 bg-indigo-500 text-white rounded py-2 text-sm font-bold">保存</button>
                  <button onClick={() => setEditing(null)} className="flex-1 bg-slate-200 text-slate-700 rounded py-2 text-sm">取消</button>
                </div>
              </div>
            ) : (
              /* 查看模式 */
              <div className="p-3" onClick={() => openEdit(lead)}>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-sm truncate">{lead.name || lead.wechat_id}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${statusColors[lead.status]}`}>{lead.status}</span>
                </div>
                <div className="text-xs text-slate-500 space-y-0.5">
                  {lead.wechat_id && <div>微信：{lead.wechat_id}</div>}
                  {lead.service_interest && <div>意向：{lead.service_interest} {lead.target_rank && `→ ${lead.target_rank}`}</div>}
                  <div className="flex items-center justify-between">
                    <span>来源：{lead.source}</span>
                    <span>{new Date(lead.created_at).toLocaleDateString('zh-CN')}</span>
                  </div>
                  {lead.notes && <div className="text-slate-400 italic">备注：{lead.notes}</div>}
                </div>
                <button onClick={(e) => { e.stopPropagation(); deleteLead(lead.id); }} className="text-[10px] text-rose-400 mt-1">删除</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
