import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Video,
  Building,
  Star,
  MessageSquare,
  XCircle,
  CheckCircle,
  User,
  AlertCircle,
} from 'lucide-react';
import { useRoadshowStore } from '@/store/useRoadshowStore';
import { useUserStore } from '@/store/useUserStore';
import { ROADSHOW_STATUS_LABELS } from '@/types';
import { format, formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const RoadshowDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const roadshows = useRoadshowStore(state => state.roadshows);
  const currentUser = useUserStore(state => state.currentUser);
  const cancelRoadshow = useRoadshowStore(state => state.cancelRoadshow);
  const completeRoadshow = useRoadshowStore(state => state.completeRoadshow);
  
  const roadshow = useMemo(() => 
    roadshows.find(r => r.id === id), 
    [roadshows, id]
  );
  
  const [showRating, setShowRating] = useState(false);
  const [hostRating, setHostRating] = useState(5);
  const [guestRating, setGuestRating] = useState(5);
  const [hostComment, setHostComment] = useState('');
  const [guestComment, setGuestComment] = useState('');
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  if (!roadshow) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertCircle className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-xl font-semibold text-slate-700">路演不存在</h2>
        <p className="text-slate-500 mt-2">该路演可能已被取消或不存在</p>
        <button onClick={() => navigate('/roadshows')} className="btn btn-primary mt-6">
          返回路演列表
        </button>
      </div>
    );
  }

  const statusColors = {
    scheduled: 'bg-blue-100 text-blue-700',
    ongoing: 'bg-green-100 text-green-700',
    completed: 'bg-slate-100 text-slate-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  const isHost = currentUser?.id === roadshow.hostId;
  const isGuest = currentUser?.id === roadshow.guestId;
  const canCancel = roadshow.status === 'scheduled' && (isHost || isGuest);
  const canRate = roadshow.status === 'completed' && (isHost || isGuest);
  const hasRated = (isHost && roadshow.hostRating) || (isGuest && roadshow.guestRating);

  const handleCancel = () => {
    cancelRoadshow(roadshow.id);
    setShowCancelConfirm(false);
  };

  const handleSubmitRating = () => {
    if (isHost) {
      completeRoadshow(roadshow.id, hostRating, hostComment, guestRating, guestComment);
    } else {
      completeRoadshow(roadshow.id, hostRating, hostComment, guestRating, guestComment);
    }
    setShowRating(false);
  };

  const renderStars = (rating: number, interactive = false, onRate?: (r: number) => void) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => onRate && onRate(star)}
            className={interactive ? 'cursor-pointer hover:scale-110 transition-transform' : ''}
          >
            <Star
              className={`w-5 h-5 ${
                star <= rating
                  ? 'text-amber-400 fill-amber-400'
                  : 'text-slate-200'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/roadshows')}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">
            路演详情
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {roadshow.projectName}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden">
            <div className="h-32 bg-gradient-to-r from-primary-500 to-primary-700 relative">
              <div className="absolute bottom-4 left-6">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[roadshow.status]}`}>
                  {ROADSHOW_STATUS_LABELS[roadshow.status]}
                </span>
              </div>
            </div>
            <div className="p-6">
              <h2 className="text-xl font-semibold text-slate-800">
                {roadshow.projectName}
              </h2>
              <p className="text-slate-500 mt-2">
                {isHost ? '作为主办方' : '作为参与方'} · 路演会议
              </p>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">日期</p>
                    <p className="text-sm font-medium text-slate-700">
                      {format(new Date(roadshow.startTime), 'yyyy年MM月dd日', { locale: zhCN })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">时间</p>
                    <p className="text-sm font-medium text-slate-700">
                      {format(new Date(roadshow.startTime), 'HH:mm', { locale: zhCN })} - 
                      {format(new Date(roadshow.endTime), 'HH:mm', { locale: zhCN })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                    {roadshow.locationType === 'online' ? (
                      <Video className="w-5 h-5 text-purple-600" />
                    ) : (
                      <Building className="w-5 h-5 text-purple-600" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">形式</p>
                    <p className="text-sm font-medium text-slate-700">
                      {roadshow.locationType === 'online' ? '线上会议' : '线下路演'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">地点</p>
                    <p className="text-sm font-medium text-slate-700 truncate">
                      {roadshow.location}
                    </p>
                  </div>
                </div>
              </div>

              {roadshow.status === 'scheduled' && (
                <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-100">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-amber-800">
                        距离路演开始还有
                      </p>
                      <p className="text-lg font-bold text-amber-700 mt-1">
                        {formatDistanceToNow(new Date(roadshow.startTime), { locale: zhCN, addSuffix: false })}
                      </p>
                      <p className="text-xs text-amber-600 mt-1">
                        路演前15分钟将发送签到提醒
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 mt-6">
                {roadshow.status === 'scheduled' && (
                  <>
                    <button className="btn btn-primary flex-1 justify-center">
                      <Video className="w-4 h-4 mr-2" />
                      加入会议
                    </button>
                    {canCancel && (
                      <button
                        onClick={() => setShowCancelConfirm(true)}
                        className="btn btn-outline border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        取消
                      </button>
                    )}
                  </>
                )}
                {roadshow.status === 'ongoing' && (
                  <button className="btn btn-primary flex-1 justify-center">
                    <Video className="w-4 h-4 mr-2" />
                    加入会议
                  </button>
                )}
                {roadshow.status === 'completed' && canRate && !hasRated && (
                  <button
                    onClick={() => setShowRating(true)}
                    className="btn btn-primary flex-1 justify-center"
                  >
                    <Star className="w-4 h-4 mr-2" />
                    评价
                  </button>
                )}
              </div>
            </div>
          </div>

          {roadshow.status === 'completed' && (roadshow.hostComment || roadshow.guestComment) && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">
                <MessageSquare className="w-5 h-5 mr-2 inline-block text-primary-500" />
                评价反馈
              </h3>
              <div className="space-y-4">
                {roadshow.hostComment && (
                  <div className="p-4 bg-slate-50 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <img src={roadshow.hostAvatar} alt="" className="w-8 h-8 rounded-full" />
                        <span className="font-medium text-slate-700">{roadshow.hostName}（主办方）</span>
                      </div>
                      {roadshow.hostRating && renderStars(roadshow.hostRating)}
                    </div>
                    <p className="text-sm text-slate-600">{roadshow.hostComment}</p>
                  </div>
                )}
                {roadshow.guestComment && (
                  <div className="p-4 bg-slate-50 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <img src={roadshow.guestAvatar} alt="" className="w-8 h-8 rounded-full" />
                        <span className="font-medium text-slate-700">{roadshow.guestName}（参与方）</span>
                      </div>
                      {roadshow.guestRating && renderStars(roadshow.guestRating)}
                    </div>
                    <p className="text-sm text-slate-600">{roadshow.guestComment}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">参与人员</h3>
            <div className="space-y-4">
              <Link to={`/mentors/${roadshow.hostId}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                <img src={roadshow.hostAvatar} alt="" className="w-12 h-12 rounded-full object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-700 truncate">{roadshow.hostName}</p>
                  <p className="text-xs text-slate-500">主办方</p>
                </div>
                <CheckCircle className="w-4 h-4 text-green-500" />
              </Link>
              <div className="flex items-center justify-center">
                <div className="w-px h-4 bg-slate-200" />
              </div>
              <Link to={`/investors/${roadshow.guestId}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                <img src={roadshow.guestAvatar} alt="" className="w-12 h-12 rounded-full object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-700 truncate">{roadshow.guestName}</p>
                  <p className="text-xs text-slate-500">参与方</p>
                </div>
                <User className="w-4 h-4 text-slate-400" />
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">路演议程</h3>
            <div className="space-y-4">
              {[
                { time: '0-10 min', title: '项目介绍', desc: '创始人介绍项目背景和团队' },
                { time: '10-25 min', title: '产品演示', desc: '产品功能展示和技术亮点' },
                { time: '25-40 min', title: '商业模式', desc: '盈利模式和市场分析' },
                { time: '40-60 min', title: '问答交流', desc: '投资人提问与深度交流' },
              ].map((item, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-xs font-medium flex-shrink-0">
                      {index + 1}
                    </div>
                    {index < 3 && <div className="w-px flex-1 bg-slate-200 my-1" />}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-0.5 rounded">
                        {item.time}
                      </span>
                      <h4 className="font-medium text-slate-700">{item.title}</h4>
                    </div>
                    <p className="text-sm text-slate-500 mt-1">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Link to={`/projects/${roadshow.projectId}`} className="block">
            <div className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-2xl p-6 text-white hover:shadow-lg transition-all">
              <p className="text-white/80 text-sm">查看项目详情</p>
              <h3 className="text-lg font-semibold mt-1">{roadshow.projectName}</h3>
              <div className="flex items-center gap-2 mt-4 text-white/90">
                <span className="text-sm">了解更多</span>
                <ArrowLeft className="w-4 h-4 rotate-180" />
              </div>
            </div>
          </Link>
        </div>
      </div>

      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md animate-scale-in">
            <h3 className="text-xl font-semibold text-slate-800">确认取消路演？</h3>
            <p className="text-slate-500 mt-2">取消后将通知对方，且无法恢复。</p>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowCancelConfirm(false)}
                className="btn btn-outline flex-1 justify-center"
              >
                再想想
              </button>
              <button
                onClick={handleCancel}
                className="btn bg-red-500 hover:bg-red-600 text-white flex-1 justify-center"
              >
                确认取消
              </button>
            </div>
          </div>
        </div>
      )}

      {showRating && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md animate-scale-in">
            <h3 className="text-xl font-semibold text-slate-800">路演评价</h3>
            <p className="text-slate-500 mt-2">请为本次路演体验评分</p>
            
            <div className="space-y-6 mt-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  对{isHost ? '参与方' : '主办方'}的评分
                </label>
                {renderStars(isHost ? guestRating : hostRating, true, (r) => isHost ? setGuestRating(r) : setHostRating(r))}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  评价内容
                </label>
                <textarea
                  value={isHost ? guestComment : hostComment}
                  onChange={(e) => isHost ? setGuestComment(e.target.value) : setHostComment(e.target.value)}
                  placeholder="分享您的感受和建议..."
                  className="input min-h-[100px] resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowRating(false)}
                className="btn btn-outline flex-1 justify-center"
              >
                取消
              </button>
              <button
                onClick={handleSubmitRating}
                className="btn btn-primary flex-1 justify-center"
              >
                提交评价
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoadshowDetail;
