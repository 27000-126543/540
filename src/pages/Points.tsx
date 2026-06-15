import { useState, useMemo } from 'react';
import {
  Award,
  Gift,
  Trophy,
  Zap,
  Star,
  Clock,
  CheckCircle2,
  ArrowRight,
  Coins,
  Calendar,
  Users,
  FileText,
  ThumbsUp,
  Package,
  AlertCircle,
} from 'lucide-react';
import { useUserStore } from '@/store/useUserStore';
import { useCommunityStore } from '@/store/useCommunityStore';
import { cn } from '@/lib/utils';

const Points = () => {
  const [activeTab, setActiveTab] = useState<'tasks' | 'exchange' | 'exchange_records' | 'points_records'>('tasks');
  
  const currentUser = useUserStore(state => state.currentUser);
  const allPointRecords = useUserStore(state => state.pointRecords);
  const allExchangeItems = useCommunityStore(state => state.exchangeItems);
  const allExchangeRecords = useCommunityStore(state => state.exchangeRecords);
  const exchangeItem = useCommunityStore(state => state.exchangeItem);
  
  const exchangeItems = useMemo(() => allExchangeItems, [allExchangeItems]);

  const pointRecords = useMemo(() => {
    if (!currentUser) return [];
    return allPointRecords.filter(r => r.userId === currentUser.id);
  }, [allPointRecords, currentUser]);

  const myExchangeRecords = useMemo(() => {
    if (!currentUser) return [];
    return allExchangeRecords.filter(r => r.userId === currentUser.id).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [allExchangeRecords, currentUser]);

  const totalEarned = useMemo(() => {
    return pointRecords.filter(r => r.type === 'earn').reduce((sum, r) => sum + r.points, 0);
  }, [pointRecords]);

  const totalSpent = useMemo(() => {
    return Math.abs(pointRecords.filter(r => r.type === 'spend').reduce((sum, r) => sum + r.points, 0));
  }, [pointRecords]);

  const tasks = [
    { id: 1, title: '完善个人资料', points: 100, completed: true, icon: Users },
    { id: 2, title: '创建第一个项目', points: 500, completed: true, icon: FileText },
    { id: 3, title: '完善商业计划书', points: 300, completed: true, icon: FileText },
    { id: 4, title: '完成首笔融资', points: 2000, completed: false, icon: Zap },
    { id: 5, title: '达成第一个里程碑', points: 500, completed: false, icon: Trophy },
    { id: 6, title: '发布社区动态', points: 50, completed: true, icon: FileText, repeatable: true },
    { id: 7, title: '获得100个点赞', points: 200, completed: false, icon: ThumbsUp },
    { id: 8, title: '连续签到7天', points: 150, completed: false, icon: Calendar, progress: 3 },
  ];

  const categories = ['全部', '办公资源', '专业服务', '曝光资源', '设计服务'];
  const [activeCategory, setActiveCategory] = useState('全部');

  const filteredItems = activeCategory === '全部'
    ? exchangeItems
    : exchangeItems.filter(item => item.category === activeCategory);

  const handleExchange = (itemId: string) => {
    const item = exchangeItems.find(i => i.id === itemId);
    if (!item) return;
    
    if (item.stock <= 0) {
      alert('库存不足，该商品已兑换完');
      return;
    }
    
    if ((currentUser?.points || 0) < item.points) {
      alert(`积分不足，还差 ${item.points - (currentUser?.points || 0)} 积分`);
      return;
    }
    
    const success = exchangeItem(itemId);
    if (success) {
      alert(`兑换成功！已扣除 ${item.points} 积分，请等待管理员审核`);
    } else {
      alert('兑换失败，请稍后再试');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-800">积分中心</h1>
        <p className="text-slate-500 mt-1">完成任务获取积分，兑换丰厚奖励</p>
      </div>

      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-2xl p-6 md:p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
              <Coins className="w-8 h-8" />
            </div>
            <div>
              <p className="text-white/80 text-sm">我的积分</p>
              <p className="text-4xl font-bold font-display">
                {currentUser?.points?.toLocaleString()}
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-4 mt-6">
            <div className="bg-white/15 backdrop-blur-sm rounded-xl px-4 py-3">
              <p className="text-white/70 text-xs">累计获得</p>
              <p className="text-lg font-semibold">
                {totalEarned.toLocaleString()}
              </p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl px-4 py-3">
              <p className="text-white/70 text-xs">已使用</p>
              <p className="text-lg font-semibold">
                {totalSpent.toLocaleString()}
              </p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl px-4 py-3">
              <p className="text-white/70 text-xs">连续签到</p>
              <p className="text-lg font-semibold">3 天</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden">
        <div className="flex border-b border-slate-100">
          {[
            { id: 'tasks', label: '任务中心', icon: Trophy },
            { id: 'exchange', label: '积分兑换', icon: Gift },
            { id: 'exchange_records', label: '兑换记录', icon: Package },
            { id: 'points_records', label: '积分明细', icon: Clock },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 py-4 text-sm font-medium transition-colors relative',
                  activeTab === tab.id
                    ? 'text-amber-600'
                    : 'text-slate-500 hover:text-slate-700'
                )}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-amber-500 rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {activeTab === 'tasks' && (
            <div className="space-y-4">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" />
                每日任务
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tasks.map(task => {
                  const Icon = task.icon;
                  const canClaim = !task.completed && !task.repeatable && (task.progress === undefined || task.progress >= 0);
                  
                  return (
                    <div
                      key={task.id}
                      className={cn(
                        'p-4 rounded-xl border transition-all',
                        task.completed
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-white border-slate-200 hover:border-amber-300'
                      )}
                    >
                      <div className="flex items-start gap-4">
                        <div className={cn(
                          'p-2.5 rounded-xl',
                          task.completed ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-50 text-amber-600'
                        )}>
                          {task.completed ? (
                            <CheckCircle2 className="w-6 h-6" />
                          ) : (
                            <Icon className="w-6 h-6" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-slate-800">{task.title}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <Star className="w-3.5 h-3.5 text-amber-400" />
                            <span className="text-sm text-amber-600 font-medium">
                              +{task.points} 积分
                            </span>
                            {task.repeatable && (
                              <span className="text-xs text-slate-400">每日可做</span>
                            )}
                          </div>
                          {task.progress !== undefined && !task.completed && (
                            <div className="mt-2">
                              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                                <span>进度</span>
                                <span>{task.progress}/7天</span>
                              </div>
                              <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-amber-500 rounded-full"
                                  style={{ width: `${(task.progress / 7) * 100}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                        {task.completed ? (
                          <span className="text-xs text-emerald-600 font-medium">已完成</span>
                        ) : canClaim ? (
                          <button className="px-3 py-1.5 bg-amber-500 text-white text-xs font-medium rounded-lg hover:bg-amber-600 transition-colors">
                            领取
                          </button>
                        ) : (
                          <button className="px-3 py-1.5 bg-slate-100 text-slate-400 text-xs font-medium rounded-lg">
                            去完成
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'exchange' && (
            <div>
              <div className="flex gap-2 overflow-x-auto mb-6 pb-2">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={cn(
                      'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all',
                      activeCategory === cat
                        ? 'bg-amber-500 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredItems.map(item => (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-all"
                  >
                    <div className="h-32 bg-slate-100 relative">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                      {item.stock < 10 && (
                        <span className="absolute top-2 right-2 px-2 py-0.5 bg-danger-500 text-white text-xs rounded-full">
                          仅剩{item.stock}件
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <h4 className="font-medium text-slate-800">{item.name}</h4>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        {item.description}
                      </p>
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-1">
                          <Award className="w-4 h-4 text-amber-500" />
                          <span className="text-lg font-bold text-amber-600">{item.points}</span>
                          <span className="text-xs text-slate-400">积分</span>
                        </div>
                        <button
                          onClick={() => handleExchange(item.id)}
                          disabled={item.stock === 0 || (currentUser?.points || 0) < item.points}
                          className={cn(
                            'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                            item.stock > 0 && (currentUser?.points || 0) >= item.points
                              ? 'bg-amber-500 text-white hover:bg-amber-600'
                              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          )}
                        >
                          {item.stock === 0 ? '已兑完' : '立即兑换'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'exchange_records' && (
            <div className="space-y-3">
              {myExchangeRecords.length > 0 ? (
                myExchangeRecords.map(record => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-amber-100 text-amber-600">
                        <Package className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{record.itemName}</p>
                        <p className="text-xs text-slate-500">
                          兑换于 {record.createdAt}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-rose-600">-{record.points}</span>
                      <div className={cn(
                        'inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-xs font-medium',
                        record.status === 'pending' ? 'bg-amber-50 text-amber-700' :
                        record.status === 'approved' ? 'bg-blue-50 text-blue-700' :
                        'bg-emerald-50 text-emerald-700'
                      )}>
                        {record.status === 'pending' && <><AlertCircle className="w-3 h-3" /> 待审核</>}
                        {record.status === 'approved' && <><CheckCircle2 className="w-3 h-3" /> 已通过</>}
                        {record.status === 'completed' && <><CheckCircle2 className="w-3 h-3" /> 已完成</>}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>暂无兑换记录</p>
                  <button
                    onClick={() => setActiveTab('exchange')}
                    className="mt-4 text-sm text-amber-600 font-medium hover:text-amber-700"
                  >
                    去积分兑换看看 →
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'points_records' && (
            <div className="space-y-3">
              {pointRecords.length > 0 ? (
                pointRecords.map(record => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'p-2 rounded-lg',
                        record.type === 'earn' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                      )}>
                        {record.type === 'earn' ? (
                          <ArrowRight className="w-4 h-4 rotate-[-45deg]" />
                        ) : (
                          <ArrowRight className="w-4 h-4 rotate-45" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{record.reason}</p>
                        <p className="text-xs text-slate-500">{record.source} · {record.createdAt}</p>
                      </div>
                    </div>
                    <span className={cn(
                      'font-bold',
                      record.type === 'earn' ? 'text-emerald-600' : 'text-rose-600'
                    )}>
                      {record.type === 'earn' ? '+' : ''}{record.points}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>暂无积分记录</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Points;
