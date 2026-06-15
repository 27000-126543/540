import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Share2,
  Bookmark,
  Calendar,
  Users,
  Target,
  TrendingUp,
  CheckCircle2,
  Clock,
  Upload,
  MessageSquare,
  Award,
  Star,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';
import { useUserStore } from '@/store/useUserStore';
import { STAGE_LABELS, STATUS_LABELS, MILESTONE_STATUS_LABELS } from '@/types';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const ProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const projects = useProjectStore(state => state.projects);
  const allMilestones = useProjectStore(state => state.milestones);
  const allMatches = useProjectStore(state => state.matches);
  const users = useUserStore(state => state.users);
  
  const project = useMemo(() => 
    projects.find(p => p.id === id), 
    [projects, id]
  );
  
  const milestones = useMemo(() => 
    allMilestones
      .filter(m => m.projectId === id)
      .sort((a, b) => a.order - b.order), 
    [allMilestones, id]
  );
  
  const matches = useMemo(() => 
    allMatches.filter(m => m.projectId === id), 
    [allMatches, id]
  );
  
  const mentors = useMemo(() => 
    users.filter(u => u.role === 'mentor'), 
    [users]
  );
  
  const investors = useMemo(() => 
    users.filter(u => u.role === 'investor'), 
    [users]
  );

  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-slate-500 mb-4">项目不存在</p>
        <Link to="/projects" className="text-primary-600 hover:underline">
          返回项目列表
        </Link>
      </div>
    );
  }

  const fundingProgress = (project.fundingRaised / project.fundingGoal) * 100;

  const mentorMatches = matches.filter((m) => m.targetType === 'mentor');
  const investorMatches = matches.filter((m) => m.targetType === 'investor');

  const tabs = [
    { id: 'overview', label: '项目概览' },
    { id: 'team', label: '团队介绍' },
    { id: 'milestones', label: '里程碑' },
    { id: 'matches', label: '智能匹配' },
    { id: 'community', label: '社区动态' },
  ];

  return (
    <div className="animate-fade-in">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-600 hover:text-slate-800 mb-4 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        返回
      </button>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden mb-6">
        <div className="relative h-64 md:h-80 overflow-hidden">
          <img
            src={project.coverImage}
            alt={project.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
            <div className="flex items-end justify-between flex-wrap gap-4">
              <div className="flex items-end gap-4">
                <img
                  src={project.logo}
                  alt={project.name}
                  className="w-20 h-20 md:w-24 md:h-24 rounded-2xl object-cover ring-4 ring-white shadow-lg"
                />
                <div className="text-white">
                  <h1 className="text-2xl md:text-3xl font-display font-bold">
                    {project.name}
                  </h1>
                  <p className="text-white/80 mt-1">{project.founderName} · 创始人</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsLiked(!isLiked)}
                  className={cn(
                    'p-2.5 rounded-xl transition-all',
                    isLiked
                      ? 'bg-danger-500 text-white'
                      : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'
                  )}
                >
                  <Heart className={cn('w-5 h-5', isLiked && 'fill-current')} />
                </button>
                <button
                  onClick={() => setIsBookmarked(!isBookmarked)}
                  className={cn(
                    'p-2.5 rounded-xl transition-all',
                    isBookmarked
                      ? 'bg-amber-500 text-white'
                      : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'
                  )}
                >
                  <Bookmark className={cn('w-5 h-5', isBookmarked && 'fill-current')} />
                </button>
                <button className="p-2.5 rounded-xl bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm transition-all">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 md:px-8 py-4 border-b border-slate-100">
          <div className="flex flex-wrap gap-3">
            <span className="badge badge-primary">{project.field}</span>
            <span className="badge badge-success">{STAGE_LABELS[project.stage]}</span>
            <span className="badge badge-slate">{STATUS_LABELS[project.status]}</span>
            {project.tags.map((tag) => (
              <span key={tag} className="badge bg-slate-100 text-slate-600">
                #{tag}
              </span>
            ))}
          </div>
        </div>

        <div className="border-b border-slate-100">
          <div className="flex gap-1 px-6 md:px-8 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors relative',
                  activeTab === tab.id
                    ? 'text-primary-600'
                    : 'text-slate-500 hover:text-slate-700'
                )}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500 rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'overview' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6 md:p-8">
              <h2 className="text-xl font-display font-bold text-slate-800 mb-4">
                项目简介
              </h2>
              <p className="text-slate-600 leading-relaxed">{project.description}</p>

              <h3 className="text-lg font-semibold text-slate-800 mt-8 mb-4">
                商业计划
              </h3>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                {project.businessPlan}
              </p>

              <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl text-center">
                  <Users className="w-6 h-6 text-primary-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-slate-800">
                    {project.teamBackground.length}
                  </p>
                  <p className="text-xs text-slate-500">团队成员</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl text-center">
                  <Target className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-slate-800">
                    {project.fundingGoal}万
                  </p>
                  <p className="text-xs text-slate-500">融资目标</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl text-center">
                  <TrendingUp className="w-6 h-6 text-amber-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-slate-800">
                    {fundingProgress.toFixed(0)}%
                  </p>
                  <p className="text-xs text-slate-500">完成进度</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl text-center">
                  <Eye className="w-6 h-6 text-violet-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-slate-800">
                    {project.views.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-500">浏览次数</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'team' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6 md:p-8">
              <h2 className="text-xl font-display font-bold text-slate-800 mb-6">
                核心团队
              </h2>
              <div className="space-y-4">
                {project.teamBackground.map((member, index) => (
                  <div
                    key={index}
                    className="flex gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors"
                  >
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-16 h-16 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-slate-800">{member.name}</h3>
                        <span className="text-xs text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
                          {member.role}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">{member.background}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'milestones' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6 md:p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-display font-bold text-slate-800">里程碑</h2>
                <span className="text-sm text-slate-500">
                  已完成 {milestones.filter((m) => m.status === 'completed' || m.status === 'verified').length} / {milestones.length}
                </span>
              </div>

              <div className="relative">
                <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-slate-200" />
                <div className="space-y-6">
                  {milestones.map((milestone, index) => (
                    <div key={milestone.id} className="relative flex gap-4">
                      <div
                        className={cn(
                          'relative z-10 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
                          milestone.status === 'verified'
                            ? 'bg-emerald-500 text-white'
                            : milestone.status === 'completed'
                            ? 'bg-primary-500 text-white'
                            : milestone.status === 'in_progress'
                            ? 'bg-amber-500 text-white'
                            : 'bg-slate-200 text-slate-500'
                        )}
                      >
                        {milestone.status === 'verified' || milestone.status === 'completed' ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : milestone.status === 'in_progress' ? (
                          <Clock className="w-5 h-5" />
                        ) : (
                          <span className="text-sm font-medium">{index + 1}</span>
                        )}
                      </div>
                      <div className="flex-1 pb-6">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-semibold text-slate-800">
                              {milestone.title}
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">
                              {milestone.description}
                            </p>
                          </div>
                          <span
                            className={cn(
                              'badge flex-shrink-0',
                              milestone.status === 'verified'
                                ? 'badge-success'
                                : milestone.status === 'completed'
                                ? 'badge-primary'
                                : milestone.status === 'in_progress'
                                ? 'badge-warning'
                                : 'badge-slate'
                            )}
                          >
                            {MILESTONE_STATUS_LABELS[milestone.status]}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            截止：{milestone.deadline}
                          </span>
                          {milestone.reward && (
                            <span className="flex items-center gap-1">
                              <Award className="w-3.5 h-3.5 text-amber-500" />
                              {milestone.reward}
                            </span>
                          )}
                        </div>

                        {milestone.evidence && (
                          <div className="mt-3 p-3 bg-slate-50 rounded-lg">
                            <p className="text-xs text-slate-500 mb-1">完成证据</p>
                            <p className="text-sm text-slate-700">{milestone.evidence}</p>
                          </div>
                        )}

                        {milestone.status === 'in_progress' && (
                          <button className="mt-3 inline-flex items-center gap-1.5 text-xs text-primary-600 hover:text-primary-700">
                            <Upload className="w-3.5 h-3.5" />
                            上传完成证据
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'matches' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6 md:p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-display font-bold text-slate-800">
                    推荐导师
                  </h2>
                  <span className="text-sm text-slate-500">{mentorMatches.length} 位匹配</span>
                </div>
                <div className="space-y-4">
                  {mentorMatches.map((match) => {
                    const mentor = mentors.find((m) => m.id === match.targetId);
                    if (!mentor) return null;
                    return (
                      <div
                        key={match.id}
                        className="flex gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors"
                      >
                        <img
                          src={mentor.avatar}
                          alt={mentor.name}
                          className="w-14 h-14 rounded-xl object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-semibold text-slate-800">
                              {mentor.name}
                            </h3>
                            <div className="flex items-center gap-1 text-amber-500">
                              <Star className="w-4 h-4 fill-current" />
                              <span className="text-sm font-medium">{mentor.rating}</span>
                            </div>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {mentor.company} · {mentor.position}
                          </p>
                          <p className="text-sm text-slate-600 mt-2 line-clamp-1">
                            {mentor.bio}
                          </p>
                          <div className="flex items-center gap-2 mt-3">
                            <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-primary-500 to-emerald-500 rounded-full"
                                style={{ width: `${match.matchScore}%` }}
                              />
                            </div>
                            <span className="text-sm font-bold text-primary-600">
                              {match.matchScore}%
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {match.matchReasons.map((reason) => (
                              <span
                                key={reason}
                                className="px-2 py-0.5 bg-primary-50 text-primary-600 text-xs rounded"
                              >
                                {reason}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Link
                            to={`/mentors/${mentor.id}`}
                            className="px-3 py-1.5 text-xs font-medium bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                          >
                            查看详情
                          </Link>
                          <Link
                            to={`/roadshows/book?projectId=${id}`}
                            className="px-3 py-1.5 text-xs font-medium bg-white text-primary-600 border border-primary-200 rounded-lg hover:bg-primary-50 transition-colors"
                          >
                            预约路演
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6 md:p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-display font-bold text-slate-800">
                    推荐投资人
                  </h2>
                  <span className="text-sm text-slate-500">
                    {investorMatches.length} 位匹配
                  </span>
                </div>
                <div className="space-y-4">
                  {investorMatches.map((match) => {
                    const investor = investors.find((i) => i.id === match.targetId);
                    if (!investor) return null;
                    return (
                      <div
                        key={match.id}
                        className="flex gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors"
                      >
                        <img
                          src={investor.avatar}
                          alt={investor.name}
                          className="w-14 h-14 rounded-xl object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-semibold text-slate-800">
                              {investor.name}
                            </h3>
                            <div className="flex items-center gap-1 text-amber-500">
                              <Star className="w-4 h-4 fill-current" />
                              <span className="text-sm font-medium">{investor.rating}</span>
                            </div>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {investor.company} · {investor.position}
                          </p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <Zap className="w-3.5 h-3.5 text-amber-500" />
                              投资 {investor.caseCount} 个项目
                            </span>
                            <span className="flex items-center gap-1">
                              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                              管理 {(investor.totalInvestment || 0) / 10000}亿
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-3">
                            <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-amber-500 to-rose-500 rounded-full"
                                style={{ width: `${match.matchScore}%` }}
                              />
                            </div>
                            <span className="text-sm font-bold text-amber-600">
                              {match.matchScore}%
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {match.matchReasons.map((reason) => (
                              <span
                                key={reason}
                                className="px-2 py-0.5 bg-amber-50 text-amber-600 text-xs rounded"
                              >
                                {reason}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Link
                            to={`/investors/${investor.id}`}
                            className="px-3 py-1.5 text-xs font-medium bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
                          >
                            查看详情
                          </Link>
                          <button className="px-3 py-1.5 text-xs font-medium bg-white text-amber-600 border border-amber-200 rounded-lg hover:bg-amber-50 transition-colors">
                            投资意向
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'community' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6 md:p-8">
              <h2 className="text-xl font-display font-bold text-slate-800 mb-6">
                项目动态
              </h2>
              <div className="text-center py-10 text-slate-400">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>暂无项目动态</p>
                <button className="mt-4 px-4 py-2 bg-primary-50 text-primary-600 rounded-lg text-sm hover:bg-primary-100 transition-colors">
                  发布第一条动态
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6 sticky top-20">
            <h3 className="font-display font-bold text-lg text-slate-800 mb-4">
              融资信息
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-slate-500">已融资</span>
                  <span className="font-bold text-emerald-600">
                    {project.fundingRaised} 万元
                  </span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-primary-500 rounded-full transition-all duration-1000"
                    style={{ width: `${fundingProgress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400 mt-2">
                  <span>目标 {project.fundingGoal} 万</span>
                  <span>{fundingProgress.toFixed(1)}%</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">项目阶段</span>
                  <span className="font-medium text-slate-700">
                    {STAGE_LABELS[project.stage]}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">所属领域</span>
                  <span className="font-medium text-slate-700">{project.field}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">创建时间</span>
                  <span className="font-medium text-slate-700">{project.createdAt}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">已匹配导师</span>
                  <span className="font-medium text-primary-600">
                    {mentorMatches.length} 位
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">已匹配投资人</span>
                  <span className="font-medium text-amber-600">
                    {investorMatches.length} 位
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-100 space-y-3">
              <Link
                to={`/roadshows/book?projectId=${id}`}
                className="w-full py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-primary-500/25 transition-all text-center flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                预约路演
              </Link>
              <button className="w-full py-2.5 bg-emerald-500 text-white rounded-xl text-sm font-medium hover:bg-emerald-600 transition-colors flex items-center justify-center gap-2">
                <TrendingUp className="w-4 h-4" />
                提交融资申请
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl border border-amber-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Zap className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">提升匹配效率</h3>
                <p className="text-xs text-slate-500">完善信息获得更多推荐</p>
              </div>
            </div>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                完善商业计划书
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                补充团队信息
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                设置里程碑目标
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;
