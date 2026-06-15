import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Video, Users, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRoadshowStore } from '@/store/useRoadshowStore';
import { ROADSHOW_STATUS_LABELS, RoadshowStatus } from '@/types';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const Roadshows = () => {
  const [activeTab, setActiveTab] = useState<RoadshowStatus | 'all'>('all');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  const allRoadshows = useRoadshowStore(state => state.roadshows);

  const filteredRoadshows = useMemo(() => {
    const roadshows = activeTab === 'all'
      ? allRoadshows
      : allRoadshows.filter(r => r.status === activeTab);
    return [...roadshows].sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [allRoadshows, activeTab]);

  const tabs = [
    { id: 'all', label: '全部' },
    { id: 'scheduled', label: '已预约' },
    { id: 'ongoing', label: '进行中' },
    { id: 'completed', label: '已完成' },
    { id: 'cancelled', label: '已取消' },
  ];

  const getStatusColor = (status: RoadshowStatus) => {
    switch (status) {
      case 'scheduled': return 'badge-primary';
      case 'ongoing': return 'badge-warning';
      case 'completed': return 'badge-success';
      case 'cancelled': return 'badge-slate';
      default: return 'badge-slate';
    }
  };

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const getRoadshowsForDate = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return allRoadshows.filter(r => r.startTime.startsWith(dateStr));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">路演中心</h1>
          <p className="text-slate-500 mt-1">共 {allRoadshows.length} 场路演</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm font-medium transition-all',
                viewMode === 'list' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
              )}
            >
              列表
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm font-medium transition-all',
                viewMode === 'calendar' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
              )}
            >
              日历
            </button>
          </div>
          <Link
            to="/roadshows/book"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary-500/25 transition-all hover:-translate-y-0.5"
          >
            <Plus className="w-5 h-5" />
            预约路演
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-soft">
        <div className="p-4 border-b border-slate-100">
          <div className="flex gap-2 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as RoadshowStatus | 'all')}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all',
                  activeTab === tab.id
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-slate-500 hover:bg-slate-50'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {viewMode === 'list' ? (
          <div className="divide-y divide-slate-100">
            {filteredRoadshows.length > 0 ? (
              filteredRoadshows.map((roadshow, index) => (
                <div
                  key={roadshow.id}
                  className="p-5 hover:bg-slate-50 transition-colors animate-slide-up"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex flex-col items-center justify-center text-white">
                      <span className="text-xl font-bold">
                        {format(new Date(roadshow.startTime), 'd')}
                      </span>
                      <span className="text-xs opacity-80">
                        {format(new Date(roadshow.startTime), 'MMM', { locale: zhCN })}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-slate-800">
                            {roadshow.projectName}
                          </h3>
                          <p className="text-sm text-slate-500 mt-0.5">
                            {roadshow.hostName} 与 {roadshow.guestName}
                          </p>
                        </div>
                        <span className={cn('badge', getStatusColor(roadshow.status))}>
                          {ROADSHOW_STATUS_LABELS[roadshow.status]}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-4 mt-3 text-sm text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4" />
                          {format(new Date(roadshow.startTime), 'HH:mm')} - {format(new Date(roadshow.endTime), 'HH:mm')}
                        </span>
                        <span className="flex items-center gap-1.5">
                          {roadshow.locationType === 'online' ? (
                            <Video className="w-4 h-4" />
                          ) : (
                            <MapPin className="w-4 h-4" />
                          )}
                          {roadshow.location}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 mt-4">
                        <img
                          src={roadshow.hostAvatar}
                          alt={roadshow.hostName}
                          className="w-8 h-8 rounded-full"
                        />
                        <img
                          src={roadshow.guestAvatar}
                          alt={roadshow.guestName}
                          className="w-8 h-8 rounded-full -ml-2 ring-2 ring-white"
                        />
                        <span className="text-xs text-slate-400">双方参与</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Link
                        to={`/roadshows/${roadshow.id}`}
                        className="px-4 py-2 text-sm font-medium bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100 transition-colors"
                      >
                        查看详情
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-16">
                <Calendar className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                <p className="text-slate-500 mb-4">暂无路演记录</p>
                <Link
                  to="/roadshows/book"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-primary-600"
                >
                  <Plus className="w-4 h-4" />
                  预约第一场路演
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">
                {format(currentDate, 'yyyy年MM月', { locale: zhCN })}
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={prevMonth}
                  className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-slate-600" />
                </button>
                <button
                  onClick={nextMonth}
                  className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-slate-600" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {['日', '一', '二', '三', '四', '五', '六'].map(day => (
                <div key={day} className="text-center text-sm text-slate-500 py-2">
                  {day}
                </div>
              ))}

              {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dayRoadshows = getRoadshowsForDate(day);
                const isToday = day === new Date().getDate() &&
                  currentDate.getMonth() === new Date().getMonth() &&
                  currentDate.getFullYear() === new Date().getFullYear();

                return (
                  <div
                    key={day}
                    className={cn(
                      'min-h-20 p-1.5 border border-slate-100 rounded-lg',
                      isToday ? 'bg-primary-50 border-primary-200' : 'hover:bg-slate-50'
                    )}
                  >
                    <span className={cn(
                      'text-sm font-medium',
                      isToday ? 'text-primary-600' : 'text-slate-700'
                    )}>
                      {day}
                    </span>
                    {dayRoadshows.slice(0, 2).map(rs => (
                      <div
                        key={rs.id}
                        className="mt-1 px-1.5 py-0.5 bg-primary-100 text-primary-700 text-xs rounded truncate"
                        title={rs.projectName}
                      >
                        {rs.projectName}
                      </div>
                    ))}
                    {dayRoadshows.length > 2 && (
                      <div className="mt-0.5 text-xs text-slate-400">
                        +{dayRoadshows.length - 2} 更多
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Roadshows;
