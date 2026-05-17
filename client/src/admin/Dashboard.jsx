import { useState, useEffect } from 'react';
import axios from 'axios';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [commissionData, setCommissionData] = useState(null);

  useEffect(() => {
    axios.get('/api/leads/stats').then(r => setData(r.data)).catch(() => {});
    axios.get('/api/deals/stats').then(r => setCommissionData(r.data)).catch(() => {});
  }, []);

  const leadStats = data || { total: 0, thisMonth: 0, byStatus: {}, bySource: {} };
  const commStats = commissionData || { thisMonth: { count: 0, totalAmount: 0, totalCommission: 0, settledCommission: 0, pendingCommission: 0 }, allTime: { count: 0, totalAmount: 0, totalCommission: 0 } };

  return (
    <div className="px-4 py-4 space-y-4">
      <h2 className="text-lg font-bold text-slate-800">数据看板</h2>

      {/* 核心指标 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="text-xs text-slate-500 mb-1">本月线索</div>
          <div className="text-3xl font-bold text-indigo-600">{leadStats.thisMonth}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="text-xs text-slate-500 mb-1">总线索</div>
          <div className="text-3xl font-bold text-slate-800">{leadStats.total}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="text-xs text-slate-500 mb-1">本月佣金</div>
          <div className="text-3xl font-bold text-emerald-600">¥{commStats.thisMonth.totalCommission}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="text-xs text-slate-500 mb-1">待结算</div>
          <div className="text-3xl font-bold text-amber-500">¥{commStats.thisMonth.pendingCommission}</div>
        </div>
      </div>

      {/* 线索漏斗 */}
      <div className="bg-white rounded-xl p-4 border border-slate-200">
        <h3 className="font-bold text-sm text-slate-800 mb-3">线索漏斗</h3>
        <div className="space-y-2">
          {[
            { label: '新线索', count: leadStats.byStatus.newLeads || 0, color: 'bg-indigo-500' },
            { label: '已联系', count: leadStats.byStatus.contacted || 0, color: 'bg-blue-500' },
            { label: '已拉群', count: leadStats.byStatus.inGroup || 0, color: 'bg-amber-500' },
            { label: '已成交', count: leadStats.byStatus.deal || 0, color: 'bg-emerald-500' },
            { label: '已流失', count: leadStats.byStatus.lost || 0, color: 'bg-slate-400' },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-2">
              <span className="text-xs text-slate-600 w-14">{item.label}</span>
              <div className="flex-1 bg-slate-100 rounded-full h-5 overflow-hidden">
                <div
                  className={`${item.color} h-full rounded-full flex items-center justify-end pr-2 text-[10px] text-white font-medium transition-all`}
                  style={{ width: `${leadStats.total ? (item.count / Math.max(leadStats.total, 1)) * 100 : 0}%`, minWidth: item.count > 0 ? '24px' : '0' }}
                >
                  {item.count > 0 && item.count}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 来源渠道 */}
      <div className="bg-white rounded-xl p-4 border border-slate-200">
        <h3 className="font-bold text-sm text-slate-800 mb-3">来源渠道</h3>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: '抖音', count: leadStats.bySource.douyin || 0 },
            { label: '快手', count: leadStats.bySource.kuaishou || 0 },
            { label: '朋友圈', count: leadStats.bySource.wechat || 0 },
            { label: '推荐', count: leadStats.bySource.referral || 0 },
            { label: '其他', count: leadStats.bySource.other || 0 },
          ].map(item => (
            <div key={item.label} className="text-center bg-slate-50 rounded-lg p-2">
              <div className="text-xl font-bold text-slate-800">{item.count}</div>
              <div className="text-[10px] text-slate-500">{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 本月佣金详情 */}
      <div className="bg-white rounded-xl p-4 border border-slate-200">
        <h3 className="font-bold text-sm text-slate-800 mb-3">本月佣金详情</h3>
        <div className="grid grid-cols-2 gap-3 text-center">
          <div>
            <div className="text-2xl font-bold text-slate-800">{commStats.thisMonth.count}</div>
            <div className="text-[10px] text-slate-500">成交单数</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">¥{commStats.thisMonth.totalAmount}</div>
            <div className="text-[10px] text-slate-500">订单总额</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-emerald-600">¥{commStats.thisMonth.settledCommission}</div>
            <div className="text-[10px] text-slate-500">已结算佣金</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-amber-500">¥{commStats.thisMonth.pendingCommission}</div>
            <div className="text-[10px] text-slate-500">待结算佣金</div>
          </div>
        </div>
      </div>
    </div>
  );
}
