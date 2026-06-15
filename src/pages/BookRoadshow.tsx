import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Video,
  Users,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
} from 'lucide-react';
import { useRoadshowStore } from '@/store/useRoadshowStore';
import { useProjectStore } from '@/store/useProjectStore';
import { useUserStore } from '@/store/useUserStore';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const BookRoadshow = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preSelectedProjectId = searchParams.get('projectId');

  const bookRoadshow = useRoadshowStore(state => state.bookRoadshow);
  const checkUserTimeConflict = useRoadshowStore(state => state.checkUserTimeConflict);
  const allRoadshows = useRoadshowStore(state => state.roadshows);

  const allProjects = useProjectStore(state => state.projects);
  const allUsers = useUserStore(state => state.users);
  const currentUser = useUserStore(state => state.currentUser);

  const projects = useMemo(() => allProjects, [allProjects]);
  const mentors = useMemo(() => allUsers.filter(u => u.role === 'mentor'), [allUsers]);
  const investors = useMemo(() => allUsers.filter(u => u.role === 'investor'), [allUsers]);

  const [step, setStep] = useState(1);
  const [projectId, setProjectId] = useState(preSelectedProjectId || '');
  const [guestType, setGuestType] = useState<'mentor' | 'investor'>('mentor');
  const [guestId, setGuestId] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [duration] = useState(60);
  const [locationType, setLocationType] = useState<'online' | 'offline'>('online');
  const [location, setLocation] = useState('');
  const [conflict, setConflict] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const timeSlots = useMemo(() => {
    const slots = [];
    for (let h = 9; h < 18; h++) {
      for (let m = 0; m < 60; m += 30) {
        const time = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
        slots.push(time);
      }
    }
    return slots;
  }, []);

  const selectedProject = projects.find(p => p.id === projectId);
  const selectedGuest = [...mentors, ...investors].find(u => u.id === guestId);

  const getSlotConflict = (d: string, t: string) => {
    if (!d || !t || !currentUser || !guestId) return false;
    const [h, m] = t.split(':').map(Number);
    const start = new Date(`${d}T${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:00`);
    const end = new Date(start.getTime() + duration * 60 * 1000);
    return checkUserTimeConflict([currentUser.id, guestId], start.toISOString(), end.toISOString());
  };

  const handleCheckConflict = (d: string, t: string) => {
    setConflict(getSlotConflict(d, t));
  };

  useEffect(() => {
    if (date && startTime) {
      const newConflict = getSlotConflict(date, startTime);
      setConflict(newConflict);
      if (newConflict) {
        setStartTime('');
      }
    }
  }, [guestId, date, startTime, currentUser, duration]);

  const canProceedStep1 = projectId && guestId;
  const canProceedStep2 = date && startTime && !conflict && (locationType === 'online' || location);

  const handleSubmit = () => {
    if (!selectedProject || !selectedGuest || !currentUser) return;
    
    const finalConflict = getSlotConflict(date, startTime);
    if (finalConflict) {
      alert('所选时间双方日程有冲突，请重新选择时间');
      return;
    }
    
    setSubmitting(true);

    const [h, m] = startTime.split(':').map(Number);
    const start = new Date(`${date}T${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:00`);
    const end = new Date(start.getTime() + duration * 60 * 1000);

    bookRoadshow({
      projectId: selectedProject.id,
      projectName: selectedProject.name,
      hostId: currentUser.id,
      hostName: currentUser.name,
      hostAvatar: currentUser.avatar,
      guestId: selectedGuest.id,
      guestName: selectedGuest.name,
      guestAvatar: selectedGuest.avatar,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      status: 'scheduled',
      location: locationType === 'online' ? (location || '腾讯会议') : location,
      locationType,
    });

    setTimeout(() => {
      setSubmitting(false);
      navigate('/roadshows');
    }, 800);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">预约路演</h1>
          <p className="text-slate-500 mt-1">选择项目、参与方和时间，完成路演预约</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
        <div className="flex items-center justify-between mb-8">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center flex-1">
              <div
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all',
                  step > s ? 'bg-emerald-500 text-white' :
                  step === s ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30' :
                  'bg-slate-200 text-slate-400'
                )}
              >
                {step > s ? <CheckCircle2 className="w-5 h-5" /> : s}
              </div>
              <div className="ml-3">
                <p className={cn('text-sm font-medium', step >= s ? 'text-slate-800' : 'text-slate-400')}>
                  {s === 1 ? '选择项目与参与方' : s === 2 ? '选择时间地点' : '确认预约'}
                </p>
              </div>
              {s < 3 && (
                <div className={cn('flex-1 h-0.5 mx-4', step > s ? 'bg-emerald-400' : 'bg-slate-200')} />
              )}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                选择项目 <span className="text-danger-500">*</span>
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {projects.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setProjectId(p.id)}
                    className={cn(
                      'p-4 rounded-xl border-2 text-left transition-all',
                      projectId === p.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-slate-200 hover:border-primary-300'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <img src={p.logo} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-800 truncate">{p.name}</p>
                        <p className="text-xs text-slate-500">{p.field} · {p.stage}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                预约对象类型 <span className="text-danger-500">*</span>
              </label>
              <div className="flex gap-3">
                <button
                  onClick={() => { setGuestType('mentor'); setGuestId(''); }}
                  className={cn(
                    'flex-1 p-4 rounded-xl border-2 transition-all',
                    guestType === 'mentor'
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-slate-200 hover:border-primary-300'
                  )}
                >
                  <Users className={cn('w-6 h-6 mx-auto mb-2', guestType === 'mentor' ? 'text-primary-600' : 'text-slate-400')} />
                  <p className={cn('font-medium', guestType === 'mentor' ? 'text-primary-700' : 'text-slate-600')}>认证导师</p>
                  <p className="text-xs text-slate-400 mt-1">寻求创业指导与资源对接</p>
                </button>
                <button
                  onClick={() => { setGuestType('investor'); setGuestId(''); }}
                  className={cn(
                    'flex-1 p-4 rounded-xl border-2 transition-all',
                    guestType === 'investor'
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-slate-200 hover:border-primary-300'
                  )}
                >
                  <Users className={cn('w-6 h-6 mx-auto mb-2', guestType === 'investor' ? 'text-primary-600' : 'text-slate-400')} />
                  <p className={cn('font-medium', guestType === 'investor' ? 'text-primary-700' : 'text-slate-600')}>投资人</p>
                  <p className="text-xs text-slate-400 mt-1">寻求融资机会与资本对接</p>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                选择{guestType === 'mentor' ? '导师' : '投资人'} <span className="text-danger-500">*</span>
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto">
                {(guestType === 'mentor' ? mentors : investors).map(u => (
                  <button
                    key={u.id}
                    onClick={() => setGuestId(u.id)}
                    className={cn(
                      'p-4 rounded-xl border-2 text-left transition-all',
                      guestId === u.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-slate-200 hover:border-primary-300'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <img src={u.avatar} alt={u.name} className="w-10 h-10 rounded-full object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-800">{u.name}</p>
                        <p className="text-xs text-slate-500 truncate">{u.company} · {u.position}</p>
                      </div>
                      <div className="text-amber-500 text-sm font-medium">
                        ⭐ {u.rating}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                onClick={() => setStep(2)}
                disabled={!canProceedStep1}
                className={cn(
                  'px-6 py-2.5 rounded-xl font-medium transition-all',
                  canProceedStep1
                    ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white hover:shadow-lg hover:shadow-primary-500/25'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                )}
              >
                下一步
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                选择日期 <span className="text-danger-500">*</span>
              </label>
              <div className="relative">
                <CalendarDays className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="date"
                  value={date}
                  min={format(new Date(), 'yyyy-MM-dd')}
                  onChange={(e) => { setDate(e.target.value); handleCheckConflict(e.target.value, startTime); }}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                选择时段 <span className="text-danger-500">*</span>
                <span className="text-slate-400 font-normal ml-2">（时长60分钟）</span>
              </label>
              <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                {timeSlots.map(t => {
                  const isConflict = getSlotConflict(date, t);

                  return (
                    <button
                      key={t}
                      onClick={() => { if (!isConflict) { setStartTime(t); handleCheckConflict(date, t); } }}
                      disabled={isConflict}
                      className={cn(
                        'py-2.5 rounded-lg text-sm font-medium transition-all',
                        startTime === t
                          ? 'bg-primary-500 text-white'
                          : isConflict
                          ? 'bg-danger-50 text-danger-400 cursor-not-allowed line-through'
                          : 'bg-slate-100 text-slate-600 hover:bg-primary-100 hover:text-primary-600'
                      )}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
              {conflict && (
                <div className="mt-3 flex items-center gap-2 text-danger-600 text-sm bg-danger-50 px-4 py-3 rounded-lg">
                  <AlertCircle className="w-4 h-4" />
                  该时段双方日程有冲突，请选择其他时间
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                路演形式 <span className="text-danger-500">*</span>
              </label>
              <div className="flex gap-3">
                <button
                  onClick={() => setLocationType('online')}
                  className={cn(
                    'flex-1 p-4 rounded-xl border-2 transition-all',
                    locationType === 'online'
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-slate-200 hover:border-primary-300'
                  )}
                >
                  <Video className={cn('w-6 h-6 mx-auto mb-2', locationType === 'online' ? 'text-primary-600' : 'text-slate-400')} />
                  <p className={cn('font-medium', locationType === 'online' ? 'text-primary-700' : 'text-slate-600')}>线上</p>
                  <p className="text-xs text-slate-400 mt-1">视频会议方式</p>
                </button>
                <button
                  onClick={() => setLocationType('offline')}
                  className={cn(
                    'flex-1 p-4 rounded-xl border-2 transition-all',
                    locationType === 'offline'
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-slate-200 hover:border-primary-300'
                  )}
                >
                  <MapPin className={cn('w-6 h-6 mx-auto mb-2', locationType === 'offline' ? 'text-primary-600' : 'text-slate-400')} />
                  <p className={cn('font-medium', locationType === 'offline' ? 'text-primary-700' : 'text-slate-600')}>线下</p>
                  <p className="text-xs text-slate-400 mt-1">现场面对面</p>
                </button>
              </div>
            </div>

            {locationType === 'offline' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  详细地点 <span className="text-danger-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="例如：北京市朝阳区XX大厦A座15层孵化器路演厅"
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 focus:bg-white transition-all"
                  />
                </div>
              </div>
            )}

            <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
              <button
                onClick={() => setStep(1)}
                className="px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-medium hover:bg-slate-200 transition-colors"
              >
                上一步
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!canProceedStep2}
                className={cn(
                  'px-6 py-2.5 rounded-xl font-medium transition-all',
                  canProceedStep2
                    ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white hover:shadow-lg hover:shadow-primary-500/25'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                )}
              >
                下一步
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="bg-slate-50 rounded-xl p-6">
              <h3 className="font-semibold text-slate-800 mb-4">预约信息确认</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-2 border-b border-slate-200">
                  <span className="text-slate-500">项目名称</span>
                  <span className="font-medium text-slate-800">{selectedProject?.name}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-200">
                  <span className="text-slate-500">{guestType === 'mentor' ? '对接导师' : '对接投资人'}</span>
                  <span className="font-medium text-slate-800">{selectedGuest?.name}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-200">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <CalendarIcon className="w-4 h-4" />
                    日期
                  </span>
                  <span className="font-medium text-slate-800">
                    {date && format(new Date(date), 'yyyy年MM月dd日 EEEE', { locale: zhCN })}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-200">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    时间
                  </span>
                  <span className="font-medium text-slate-800">
                    {startTime} - {startTime && (() => {
                      const [h, m] = startTime.split(':').map(Number);
                      const end = new Date();
                      end.setHours(h, m + duration);
                      return format(end, 'HH:mm');
                    })()}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    {locationType === 'online' ? <Video className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
                    地点
                  </span>
                  <span className="font-medium text-slate-800">
                    {locationType === 'online' ? (location || '腾讯会议（发送确认邮件时提供链接）') : location}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-primary-50 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-primary-700">
                <p className="font-medium">预约须知</p>
                <ul className="mt-2 space-y-1 list-disc list-inside">
                  <li>路演开始前15分钟将发送签到提醒</li>
                  <li>如需取消请提前24小时操作</li>
                  <li>路演结束后双方可进行互评</li>
                </ul>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
              <button
                onClick={() => setStep(2)}
                className="px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-medium hover:bg-slate-200 transition-colors"
              >
                上一步
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-6 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary-500/25 transition-all disabled:opacity-50"
              >
                {submitting ? '提交中...' : '确认预约'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookRoadshow;
