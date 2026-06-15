import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  Award,
  Briefcase,
  Users,
  Calendar,
  MessageSquare,
  Clock,
  CheckCircle,
  TrendingUp,
  FolderKanban,
  BookOpen,
  Heart,
} from 'lucide-react';
import { useUserStore } from '@/store/useUserStore';
import { useProjectStore } from '@/store/useProjectStore';
import { useRoadshowStore } from '@/store/useRoadshowStore';
import { User } from '@/types';

interface UserDetailProps {
  userType: 'mentor' | 'investor';
}

const UserDetail = ({ userType }: UserDetailProps) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const users = useUserStore(state => state.users);
  const currentUser = useUserStore(state => state.currentUser);
  const projects = useProjectStore(state => state.projects);
  const roadshows = useRoadshowStore(state => state.roadshows);
  const [activeTab, setActiveTab] = useState('overview');
  const [isFollowed, setIsFollowed] = useState(false);
  
  const user = useMemo(() => 
    users.find(u => u.id === id) as User | undefined, 
    [users, id]
  );

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Users className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-xl font-semibold text-slate-700">用户不存在</h2>
        <p className="text-slate-500 mt-2">该用户可能已被移除或不存在</p>
        <button
          onClick={() => navigate(userType === 'mentor' ? '/mentors' : '/investors')}
          className="btn btn-primary mt-6"
        >
          返回列表
        </button>
      </div>
    );
  }

  const userProjects = projects.filter(p => 
    userType === 'mentor' 
      ? p.mentorIds.includes(user.id)
      : p.investorIds.includes(user.id)
  );

  const userRoadshows = roadshows.filter(r => 
    r.hostId === user.id || r.guestId === user.id
  );

  const completedRoadshows = userRoadshows.filter(r => r.status === 'completed').length;

  const tabs = [
    { id: 'overview', label: '个人简介' },
    { id: 'projects', label: '相关项目', count: userProjects.length },
    { id: 'roadshows', label: '路演记录', count: completedRoadshows },
    { id: 'reviews', label: '评价', count: user.ratingCount },
  ];

  const backUrl = userType === 'mentor' ? '/mentors' : '/investors';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(backUrl)}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">
            {userType === 'mentor' ? '导师详情' : '投资人详情'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">{user.name}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden">
        <div className="h-40 bg-gradient-to-r from-primary-500 via-primary-600 to-primary-700 relative">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRoLTJ2LTRoMnY0em0wLTZoLTJ2LTRoMnY0em0tNiA2aC0ydi00aDJ2NHptMC02aC0ydi00aDJ2NHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30" />
        </div>
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12">
            <div className="relative">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-24 h-24 rounded-2xl border-4 border-white shadow-lg object-cover"
              />
              {user.verified && (
                <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-800">{user.name}</h2>
                {userType === 'mentor' && (
                  <span className="badge badge-primary">认证导师</span>
                )}
                {userType === 'investor' && (
                  <span className="badge bg-emerald-100 text-emerald-700">认证投资人</span>
                )}
              </div>
              <p className="text-slate-500 mt-1">
                {user.position} · {user.company}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setIsFollowed(!isFollowed)}
                className={`btn ${isFollowed ? 'btn-outline' : 'btn-primary'}`}
              >
                <Heart className={`w-4 h-4 mr-2 ${isFollowed ? 'fill-current' : ''}`} />
                {isFollowed ? '已关注' : '关注'}
              </button>
              <button className="btn btn-outline">
                <MessageSquare className="w-4 h-4 mr-2" />
                联系
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
            <div className="text-center p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center justify-center gap-1 text-amber-500">
                <Star className="w-5 h-5 fill-amber-400" />
                <span className="text-xl font-bold text-slate-800">{user.rating}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">综合评分</p>
            </div>
            <div className="text-center p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center justify-center gap-1">
                <Award className="w-5 h-5 text-primary-500" />
                <span className="text-xl font-bold text-slate-800">{user.caseCount || 0}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {userType === 'mentor' ? '辅导案例' : '投资案例'}
              </p>
            </div>
            {userType === 'investor' && user.totalInvestment && (
              <div className="text-center p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center justify-center gap-1">
                  <TrendingUp className="w-5 h-5 text-emerald-500" />
                  <span className="text-xl font-bold text-slate-800">
                    {(user.totalInvestment / 10000).toFixed(1)}亿
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">管理规模</p>
              </div>
            )}
            <div className="text-center p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center justify-center gap-1">
                <Calendar className="w-5 h-5 text-purple-500" />
                <span className="text-xl font-bold text-slate-800">
                  {completedRoadshows}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">完成路演</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-soft">
        <div className="border-b border-slate-100 px-6">
          <div className="flex gap-6">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="ml-1.5 px-2 py-0.5 text-xs bg-slate-100 text-slate-600 rounded-full">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-3">
                  <BookOpen className="w-5 h-5 mr-2 inline-block text-primary-500" />
                  个人简介
                </h3>
                <p className="text-slate-600 leading-relaxed">{user.bio}</p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-3">
                  <Briefcase className="w-5 h-5 mr-2 inline-block text-primary-500" />
                  专注领域
                </h3>
                <div className="flex flex-wrap gap-2">
                  {user.fields.map(field => (
                    <span
                      key={field}
                      className="px-3 py-1.5 bg-primary-50 text-primary-600 rounded-lg text-sm font-medium"
                    >
                      {field}
                    </span>
                  ))}
                </div>
              </div>

              {userType === 'investor' && user.investmentFocus && (
                <div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-3">
                    <TrendingUp className="w-5 h-5 mr-2 inline-block text-primary-500" />
                    投资阶段
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {user.investmentFocus.map(stage => (
                      <span
                        key={stage}
                        className="px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-sm font-medium"
                      >
                        {stage}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-3">
                  <Clock className="w-5 h-5 mr-2 inline-block text-primary-500" />
                  加入时间
                </h3>
                <p className="text-slate-600">
                  {user.createdAt} 加入平台
                </p>
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-4 animate-fade-in">
              {userProjects.length > 0 ? (
                userProjects.map(project => (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    className="flex gap-4 p-4 rounded-xl border border-slate-100 hover:bg-slate-50 hover:border-slate-200 transition-all group"
                  >
                    <img
                      src={project.logo}
                      alt={project.name}
                      className="w-14 h-14 rounded-xl object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold text-slate-800 group-hover:text-primary-600 transition-colors truncate">
                          {project.name}
                        </h4>
                        <span className="badge badge-primary flex-shrink-0">
                          {project.field}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                        {project.description}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <FolderKanban className="w-3.5 h-3.5" />
                          {project.stage === 'idea' ? '创意阶段' : 
                           project.stage === 'prototype' ? '原型阶段' :
                           project.stage === 'growth' ? '成长期' : '规模化'}
                        </span>
                        <span className="flex items-center gap-1">
                          <TrendingUp className="w-3.5 h-3.5" />
                          融资 {project.fundingRaised}/{project.fundingGoal}万
                        </span>
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="text-center py-12">
                  <FolderKanban className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500">暂无相关项目</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'roadshows' && (
            <div className="space-y-4 animate-fade-in">
              {userRoadshows.length > 0 ? (
                userRoadshows.map(roadshow => (
                  <Link
                    key={roadshow.id}
                    to={`/roadshows/${roadshow.id}`}
                    className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:bg-slate-50 hover:border-slate-200 transition-all group"
                  >
                    <div className="w-14 h-14 rounded-xl bg-primary-50 flex items-center justify-center">
                      <Briefcase className="w-6 h-6 text-primary-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-slate-800 group-hover:text-primary-600 transition-colors truncate">
                        {roadshow.projectName}
                      </h4>
                      <p className="text-sm text-slate-500 mt-1">
                        {roadshow.hostName} 与 {roadshow.guestName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-slate-700">
                        {new Date(roadshow.startTime).toLocaleDateString('zh-CN')}
                      </p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        roadshow.status === 'completed' ? 'bg-slate-100 text-slate-600' :
                        roadshow.status === 'scheduled' ? 'bg-blue-100 text-blue-600' :
                        roadshow.status === 'ongoing' ? 'bg-green-100 text-green-600' :
                        'bg-red-100 text-red-600'
                      }`}>
                        {roadshow.status === 'completed' ? '已完成' :
                         roadshow.status === 'scheduled' ? '已预约' :
                         roadshow.status === 'ongoing' ? '进行中' : '已取消'}
                      </span>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="text-center py-12">
                  <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500">暂无路演记录</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4 animate-fade-in">
              {[
                {
                  id: 1,
                  user: '张明远',
                  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face',
                  project: '智云AI助手',
                  rating: 5,
                  comment: `${userType === 'mentor' ? '李导师' : '王总'}非常专业，给出了很多有价值的建议，对我们项目帮助很大！`,
                  date: '2024-06-15',
                },
                {
                  id: 2,
                  user: '周小雨',
                  avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=50&h=50&fit=crop&crop=face',
                  project: '新能源电池管理系统',
                  rating: 4.5,
                  comment: '交流很愉快，对行业理解很深，推荐的资源也很有帮助。',
                  date: '2024-06-10',
                },
                {
                  id: 3,
                  user: '孙悦',
                  avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=50&h=50&fit=crop&crop=face',
                  project: '潮流生活电商平台',
                  rating: 5,
                  comment: `${userType === 'mentor' ? '导师' : '投资人'}经验丰富，能够精准把握问题核心，强烈推荐！`,
                  date: '2024-05-28',
                },
              ].map(review => (
                <div key={review.id} className="p-4 rounded-xl border border-slate-100">
                  <div className="flex items-start gap-3">
                    <img
                      src={review.avatar}
                      alt={review.user}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-700">{review.user}</span>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-xs text-slate-400">{review.project}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < Math.floor(review.rating)
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mt-2">{review.comment}</p>
                      <p className="text-xs text-slate-400 mt-2">{review.date}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <button className="btn btn-primary flex-1 justify-center">
          <Calendar className="w-4 h-4 mr-2" />
          预约路演
        </button>
        <button className="btn btn-outline">
          <MessageSquare className="w-4 h-4 mr-2" />
          发消息
        </button>
      </div>
    </div>
  );
};

export default UserDetail;
