import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Commission() {
  const [stats, setStats] = useState(null);
  const [deals, setDeals] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ customer_name: '', order_amount: '', coach_name: '', service_type: '', deal_date: new Date().toISOString().split('T')[0], notes: '', lead_id: '' });

  const fetchData = () => {
    axios.get('/api/deals/stats').then(r => setStats(r.data)).catch(() => {});
    axios.get('/api/deals', { params: { pageSize: 100 } }).then(r => setDeals(r.data.items)).catch(() => {});
  };

  useEffect(() => { fetchData(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.customer_name || !form.order_amount) return alert('请填写客户名和金额');
    await axios.post('/api/deals', form);
    setShowAdd(false);
    setForm({ customer_name: '', order_amount: '', coach_name: '', service_type: '', deal_date: new Date().toISOString().split('T')[0], notes: '', lead_id: '' });
    fetchData();
  };

  const toggleSettled = async (deal) => {
    await axios.put(`/api/deals/${deal.id}`, { settled: !deal.settled });
    fetchData();
  };

  const deleteDeal = async (id) => {
    if (!confirm('确定删除？')) return;
    await axios.delete(`/api/deals/${id}`);
    fetchData();
  };

  const s = stats || { thisMonth: { count: 0, totalAmount: 0, totalCommission: 0, settledCommission: 0, pendingCommission: 0 }, allTime: { count: 0, totalAmount: 0, totalCommission: 0 }, byCoach: [] };

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">佣金管理</h2>
        <button onClick={() => setShowAdd(!showAdd)} className="bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-bold">
          {showAdd ? '取消' : '+ 添加成交'}
        </button>
      </div>

      {/* 添加成交表单 */}
      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white rounded-xl p-4 border border-slate-200 space-y-2">
          <input className="w-full bg-slate-50 rounded px-3 py-2 text-sm border" placeholder="客户名/微信号 *" value={form.customer_name} onChange={e => setForm({...form, customer_name: e.target.value})} required />
          <input className="w-full bg-slate-50 rounded px-3 py-2 text-sm border" placeholder="订单金额 *" type="number" step="0.01" value={form.order_amount} onChange={e => setForm({...form, order_amount: e.target.value})} required />
          <div className="text-xs text-slate-500 pl-1">你的佣金：¥{(Number(form.order_amount) * 0.16).toFixed(2)} (16%)</div>
          <input className="w-full bg-slate-50 rounded px-3 py-2 text-sm border" placeholder="教练名" value={form.coach_name} onChange={e => setForm({...form, coach_name: e.target.value})} />
          <select className="w-full bg-slate-50 rounded px-3 py-2 text-sm border" value={form.service_type} onChange={e => setForm({...form, service_type: e.target.value})}>
            <option value="">服务类型</option>
            <option value="陪练上分">陪练上分</option>
            <option value="段位代打">段位代打</option>
            <option value="1v1教学">1v1教学</option>
          </select>
          <input className="w-full bg-slate-50 rounded px-3 py-2 text-sm border" type="date" value={form.deal_date} onChange={e => setForm({...form, deal_date: e.target.value})} />
          <textarea className="w-full bg-slate-50 rounded px-3 py-2 text-sm border" rows="2" placeholder="备注" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
          <button type="submit" className="w-full bg-indigo-500 text-white rounded py-2 text-sm font-bold">确认添加</button>
        </form>
      )}

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-white rounded-xl p-3 border border-slate-200 text-center">
          <div className="text-2xl font-bold text-slate-800">{s.thisMonth.count}</div>
          <div className="text-[10px] text-slate-500">本月成交</div>
        </div>
        <div className="bg-white rounded-xl p-3 border border-slate-200 text-center">
          <div className="text-2xl font-bold text-emerald-600">¥{s.thisMonth.totalCommission}</div>
          <div className="text-[10px] text-slate-500">本月佣金（16%）</div>
        </div>
        <div className="bg-white rounded-xl p-3 border border-slate-200 text-center">
          <div className="text-2xl font-bold text-emerald-500">¥{s.thisMonth.settledCommission}</div>
          <div className="text-[10px] text-slate-500">已结算</div>
        </div>
        <div className="bg-white rounded-xl p-3 border border-slate-200 text-center">
          <div className="text-2xl font-bold text-amber-500">¥{s.thisMonth.pendingCommission}</div>
          <div className="text-[10px] text-slate-500">待结算</div>
        </div>
      </div>

      {/* 按教练统计 */}
      {s.byCoach.length > 0 && (
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <h3 className="font-bold text-sm text-slate-800 mb-2">按教练统计（本月）</h3>
          <div className="space-y-2">
            {s.byCoach.map((c, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span>{c.name}</span>
                <div className="text-right">
                  <span className="text-slate-600">{c.count}单</span>
                  <span className="text-emerald-600 ml-2">¥{c.commission}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 成交列表 */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-3 border-b border-slate-100 font-bold text-sm text-slate-800">成交记录</div>
        {deals.length === 0 && <p className="text-slate-400 text-sm text-center py-6">暂无记录</p>}
        {deals.map(deal => (
          <div key={deal.id} className="p-3 border-b border-slate-50 flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold truncate">{deal.customer_name}</span>
                {deal.settled && <span className="text-[10px] bg-emerald-100 text-emerald-600 px-1.5 py-0.5 rounded">已结算</span>}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {deal.service_type && `${deal.service_type} · `}
                {deal.coach_name && `${deal.coach_name} · `}
                {deal.deal_date}
              </div>
            </div>
            <div className="text-right flex-shrink-0 ml-2">
              <div className="text-sm font-bold">¥{deal.order_amount}</div>
              <div className="text-xs text-emerald-600">佣金 ¥{deal.commission_amount}</div>
              <div className="flex gap-1 mt-1 justify-end">
                <button onClick={() => toggleSettled(deal)} className="text-[10px] text-indigo-500">{deal.settled ? '标记未结' : '标记已结'}</button>
                <button onClick={() => deleteDeal(deal.id)} className="text-[10px] text-rose-400">删除</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
