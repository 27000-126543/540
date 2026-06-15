import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import {
  FolderKanban,
  Users,
  Briefcase,
  TrendingUp,
  Plus,
  Calendar,
  MessageSquare,
  Award,
  ArrowRight,
  Star,
  Heart,
  Eye,
  Clock,
} from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';
import { useUserStore } from '@/store/useUserStore';
import { useRoadshowStore } from '@/store/useRoadshowStore';
import { useCommunityStore } from '@/store/useCommunityStore';
import { useAdminStore } from '@/store/useAdminStore';
import { STAGE_LABELS } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const Dashboard = () => {
  const currentUser = useUserStore(state => state.currentUser);
  const stats = useAdminStore(state => state.stats);
  const projects = useProjectStore(state => state.projects);
  const roadshows = useRoadshowStore(state => state.roadshows);
  const posts = useCommunityStore(state => state.posts);
  
  const hotProjects = useMemo(() => {
    return [...projects].sort((a, b) => b.views - a.views).slice(0, 4);
  }, [projects]);
  
  const scheduledRoadshows = useMemo(() => {
    return roadshows
      .filter(r => r.status === 'scheduled')
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
      .slice(0, 3);
  }, [roadshows]);
  
  const hotPosts = useMemo(() => {
    return [...posts].sort((a, b) => b.hotScore - a.hotScore).slice(0, 3);
  }, [posts]);

  const statCards = [
    {
      title: '项目总数',
      value: stats.totalProjects,
      unit: '个',
      change: `+${stats.newProjectsThisMonth} 本月`,
      icon: FolderKanban,
      color: 'from-blue-500 to-primary-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: '融资总额',
      value: (stats.totalFunding / 10000).toFixed(1),
      unit: '亿',
      change: `+${(stats.fundingThisMonth / 1000).toFixed(1)}千万 本月`,
      icon: TrendingUp,
      color: 'from-emerald-500 to-teal-600',
      bgColor: 'bg-emerald-50',
    },
    {
      title: '活跃导师',
      value: stats.mentorActivity.toFixed(0),
      unit: '%',
      change: '活跃度',
      icon: Users,
      color: 'from-amber-500 to-orange-600',
      bgColor: 'bg-amber-50',
    },
    {
      title: '路演完成率',
      value: stats.roadshowCompletionRate,
      unit: '%',
      change: '本月完成 65 场',
      icon: Briefcase,
      color: 'from-violet-500 to-purple-600',
      bgColor: 'bg-violet-50',
    },
  ];

  const quickActions = [
    { label: '创建项目', icon: Plus, color: 'bg-primary-500', to: '/projects/create' },
    { label: '预约路演', icon: Calendar, color: 'bg-emerald-500', to: '/roadshows/book' },
    { label: '浏览导师', icon: Users, color: 'bg-amber-500', to: '/mentors' },
    { label: '社区发帖', icon: MessageSquare, color: 'bg-violet-500', to: '/community' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">
            你好，{currentUser?.name} 👋
          </h1>
          <p className="text-slate-500 mt-1">
            欢迎回到创想孵化平台，今天是创业的好日子
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-100">
            <Award className="w-5 h-5 text-amber-500" />
            <div>
              <p className="text-xs text-amber-600">当前积分</p>
              <p className="text-sm font-bold text-amber-700">{currentUser?.points?.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white rounded-2xl p-5 border border-slate-100 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-start justify-between">
                <div className={`p-3 rounded-xl ${card.bgColor}`}>
                  <Icon className={`w-6 h-6 bg-gradient-to-r ${card.color} bg-clip-text text-transparent`} style={{ WebkitTextFillColor: 'transparent', background: `linear-gradient(135deg, var(--tw-gradient-stops))`, WebkitBackgroundClip: 'text' }} />
                </div>
                <span className="text-xs text-slate-400">{card.change}</span>
              </div>
              <div className="mt-4">
                <p className="text-sm text-slate-500">{card.title}</p>
                <p className="text-3xl font-bold text-slate-800 mt-1 font-display">
                  {card.value}
                  <span className="text-lg font-normal text-slate-400 ml-1">{card.unit}</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {quickActions.map((action, index) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.label}
              to={action.to}
              className="flex flex-col items-center gap-3 p-4 bg-white rounded-xl border border-slate-100 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1 group animate-slide-up"
              style={{ animationDelay: `${400 + index * 100}ms` }}
            >
              <div className={`p-3 rounded-xl ${action.color} text-white group-hover:scale-110 transition-transform`}>
                <Icon className="w-6 h-6" />
              </div>
              <span className="text-sm font-medium text-slate-700">{action.label}</span>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">热门项目</h2>
              <Link to="/projects" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
                查看全部
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="p-5 space-y-4">
              {hotProjects.map((project, index) => (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className="flex gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors group"
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={project.logo}
                      alt={project.name}
                      className="w-16 h-16 rounded-xl object-cover"
                    />
                    <span className="absolute -top-1 -left-1 w-5 h-5 bg-gradient-to-br from-amber-400 to-orange-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-md">
                      {index + 1}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-slate-800 group-hover:text-primary-600 transition-colors truncate">
                        {project.name}
                      </h3>
                      <span className="badge badge-primary flex-shrink-0">
                        {STAGE_LABELS[project.stage]}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                      {project.description}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        {project.views.toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5" />
                        {project.likes}
                      </span>
                      <span className="flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5" />
                        融资 {project.fundingRaised}/{project.fundingGoal}万
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">即将开始的路演</h2>
              <Link to="/roadshows" className="text-sm text-primary-600 hover:text-primary-700">
                全部
              </Link>
            </div>
            <div className="p-4 space-y-3">
              {scheduledRoadshows.length > 0 ? (
                scheduledRoadshows.map((roadshow) => (
                  <div
                    key={roadshow.id}
                    className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 flex items-center justify-center text-white text-sm font-medium">
                        {roadshow.guestName.slice(0, 1)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">
                          {roadshow.projectName}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          与 {roadshow.hostName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {formatDistanceToNow(new Date(roadshow.startTime), {
                          addSuffix: true,
                          locale: zhCN,
                        })}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-sm text-slate-400 py-8">暂无待进行的路演</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">热门讨论</h2>
              <Link to="/community" className="text-sm text-primary-600 hover:text-primary-700">
                更多
              </Link>
            </div>
            <div className="p-4 space-y-3">
              {hotPosts.map((post) => (
                <Link
                  key={post.id}
                  to={`/community/post/${post.id}`}
                  className="block p-3 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  <h3 className="text-sm font-medium text-slate-800 line-clamp-2 hover:text-primary-600">
                    {post.title}
                  </h3>
                  <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5" />
                      {post.likes}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {post.comments}
                    </span>
                    <span className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-400" />
                      {post.hotScore.toFixed(1)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
