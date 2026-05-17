import { Link } from 'react-router-dom';

const reviews = [
  { name: '张老板', rating: 5, text: '从黄金三打到铂金二，两天搞定！打完还送了教学复盘，效率拉满，以后上分就找你们了', tag: '段位代打', coach: '沉稳上分机器', date: '5月15日' },
  { name: '李同学', rating: 5, text: '教练教了我很多烟位技巧，之前总是死得莫名其妙，现在知道怎么封烟了，打了三天上了两个小段', tag: '1v1教学', coach: '烟位教学王', date: '5月14日' },
  { name: '王哥', rating: 4, text: '陪练了一下午，从白银1上了黄金1，杰特玩得是真的秀，我在旁边学了不少', tag: '陪练上分', coach: 'XX丶杰特绝活', date: '5月13日' },
  { name: '小刘', rating: 5, text: '第一次找代打还有点担心，没想到效率这么高，铂金三到钻石一两天半搞定，全程直播可看', tag: '段位代打', coach: 'Genji丶刀', date: '5月12日' },
  { name: '阿杰', rating: 5, text: '声音好听又耐心，我菜得要死也没嫌弃，带着我慢慢打，体验感满分', tag: '陪练上分', coach: '小雪陪练', date: '5月10日' },
  { name: '老陈', rating: 4, text: '包装备包号，全程录屏，钻石到神话一周，价格合理，服务态度好', tag: '段位代打', coach: '沉稳上分机器', date: '5月9日' },
];

export default function ReviewWall() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white px-4 pb-8">
      <header className="text-center pt-10 pb-4">
        <Link to="/" className="text-slate-400 text-xs block mb-2">← 返回首页</Link>
        <h1 className="text-xl font-bold">学员评价</h1>
        <p className="text-slate-400 text-xs mt-1">真实学员反馈，口碑说话</p>
      </header>

      <div className="space-y-3 max-w-md mx-auto">
        {reviews.map((r, i) => (
          <div key={i} className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center justify-between mb-2">
              <div>
                <span className="font-semibold text-sm">{r.name}</span>
                <span className="text-amber-400 ml-2">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</span>
              </div>
              <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded">{r.tag}</span>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">{r.text}</p>
            <div className="flex items-center justify-between mt-2 text-xs text-slate-500">
              <span>教练：{r.coach}</span>
              <span>{r.date}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center mt-8 mb-20">
        <p className="text-slate-400 text-sm mb-3">打完也来评价一个~</p>
        <Link to="/" className="inline-block bg-indigo-500 hover:bg-indigo-600 px-8 py-3 rounded-xl text-sm font-bold active:scale-95 transition-all">
          我也要下单
        </Link>
      </div>
    </div>
  );
}
