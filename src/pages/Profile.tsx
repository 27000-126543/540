import { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Building2,
  MapPin,
  Edit3,
  Bell,
  Lock,
  Heart,
  Bookmark,
  Settings,
  ChevronRight,
  Award,
  Eye,
  MessageSquare,
  FileText,
  LogOut,
  Camera,
} from 'lucide-react';
import { useUserStore } from '@/store/useUserStore';
import { cn } from '@/lib/utils';

const Profile = () => {
  const currentUser = useUserStore(state => state.currentUser);
  const [activeSection, setActiveSection] = useState('basic');

  const sections = [
    { id: 'basic', label: '基本资料', icon: User },
    { id: 'notifications', label: '消息通知', icon: Bell },
    { id: 'security', label: '账户安全', icon: Lock },
    { id: 'favorites', label: '我的收藏', icon: Heart },
    { id: 'points', label: '我的积分', icon: Award },
  ];

  const roleLabel = currentUser?.role === 'founder'
    ? '创业者'
    : currentUser?.role === 'mentor'
    ? '认证导师'
    : currentUser?.role === 'investor'
    ? '投资人'
    : '管理员';

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-800">个人中心</h1>
        <p className="text-slate-500 mt-1">管理您的账户和偏好设置</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <img
                  src={currentUser?.avatar}
                  alt={currentUser?.name}
                  className="w-24 h-24 rounded-2xl object-cover ring-4 ring-slate-100"
                />
                <button className="absolute -bottom-1 -right-1 p-1.5 bg-primary-500 text-white rounded-lg shadow-lg hover:bg-primary-600 transition-colors">
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              <h2 className="text-xl font-bold text-slate-800 mt-4">
                {currentUser?.name}
              </h2>
              <p className="text-sm text-slate-500">{roleLabel}</p>
              {currentUser?.verified && (
                <span className="mt-2 inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-600 text-xs font-medium rounded-full">
                  ✓ 已认证
                </span>
              )}
              <div className="w-full mt-4 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-center gap-2">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span className="text-sm text-slate-600">积分</span>
                  <span className="text-lg font-bold text-amber-600">
                    {currentUser?.points?.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden">
            {sections.map(section => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors',
                    activeSection === section.id
                      ? 'bg-primary-50 text-primary-600 border-r-2 border-primary-500'
                      : 'text-slate-600 hover:bg-slate-50'
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium flex-1">{section.label}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              );
            })}
            <div className="border-t border-slate-100">
              <button className="w-full flex items-center gap-3 px-4 py-3 text-left text-rose-600 hover:bg-rose-50 transition-colors">
                <LogOut className="w-5 h-5" />
                <span className="text-sm font-medium">退出登录</span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          {activeSection === 'basic' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-slate-800">基本资料</h3>
                <button className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700">
                  <Edit3 className="w-4 h-4" />
                  编辑
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="input-label">姓名</label>
                  <div className="input flex items-center bg-slate-50">
                    <User className="w-4 h-4 text-slate-400 mr-2" />
                    <span className="text-slate-700">{currentUser?.name}</span>
                  </div>
                </div>
                <div>
                  <label className="input-label">邮箱</label>
                  <div className="input flex items-center bg-slate-50">
                    <Mail className="w-4 h-4 text-slate-400 mr-2" />
                    <span className="text-slate-700">{currentUser?.email}</span>
                  </div>
                </div>
                <div>
                  <label className="input-label">手机号</label>
                  <div className="input flex items-center bg-slate-50">
                    <Phone className="w-4 h-4 text-slate-400 mr-2" />
                    <span className="text-slate-700">138****8888</span>
                  </div>
                </div>
                <div>
                  <label className="input-label">公司/机构</label>
                  <div className="input flex items-center bg-slate-50">
                    <Building2 className="w-4 h-4 text-slate-400 mr-2" />
                    <span className="text-slate-700">{currentUser?.company}</span>
                  </div>
                </div>
                <div>
                  <label className="input-label">职位</label>
                  <div className="input flex items-center bg-slate-50">
                    <FileText className="w-4 h-4 text-slate-400 mr-2" />
                    <span className="text-slate-700">{currentUser?.position}</span>
                  </div>
                </div>
                <div>
                  <label className="input-label">所在城市</label>
                  <div className="input flex items-center bg-slate-50">
                    <MapPin className="w-4 h-4 text-slate-400 mr-2" />
                    <span className="text-slate-700">北京市</span>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <h4 className="font-medium text-slate-800 mb-3">个人简介</h4>
                <p className="text-slate-600 leading-relaxed">{currentUser?.bio}</p>
              </div>

              <div className="mt-8">
                <h4 className="font-medium text-slate-800 mb-3">擅长领域</h4>
                <div className="flex flex-wrap gap-2">
                  {currentUser?.fields.map(field => (
                    <span
                      key={field}
                      className="px-3 py-1.5 bg-primary-50 text-primary-600 text-sm rounded-lg"
                    >
                      {field}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'notifications' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-6">消息通知</h3>
              
              <div className="space-y-4">
                {[
                  { title: '项目匹配通知', desc: '当有新的高匹配度导师或投资人时通知我', enabled: true },
                  { title: '路演提醒', desc: '路演开始前发送提醒通知', enabled: true },
                  { title: '投资动态', desc: '关注项目的投资进度更新', enabled: true },
                  { title: '社区互动', desc: '收到评论、点赞、回复时通知', enabled: true },
                  { title: '系统公告', desc: '平台重要公告和活动通知', enabled: false },
                  { title: '营销推送', desc: '产品促销和活动推广信息', enabled: false },
                ].map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-xl"
                  >
                    <div>
                      <h4 className="font-medium text-slate-800">{item.title}</h4>
                      <p className="text-sm text-slate-500 mt-0.5">{item.desc}</p>
                    </div>
                    <button
                      className={cn(
                        'w-12 h-7 rounded-full transition-colors relative',
                        item.enabled ? 'bg-primary-500' : 'bg-slate-300'
                      )}
                    >
                      <span
                        className={cn(
                          'absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-all',
                          item.enabled ? 'right-1' : 'left-1'
                        )}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'security' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-6">账户安全</h3>
              
              <div className="space-y-3">
                {[
                  { icon: Lock, title: '修改密码', desc: '上次修改时间：3个月前', action: '修改' },
                  { icon: Phone, title: '绑定手机', desc: '已绑定：138****8888', action: '更换' },
                  { icon: Mail, title: '绑定邮箱', desc: '已绑定：zhangmy@example.com', action: '更换' },
                  { icon: Shield, title: '双重认证', desc: '开启后登录需要验证码', action: '开启' },
                ].map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-white rounded-xl text-slate-500">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-medium text-slate-800">{item.title}</h4>
                          <p className="text-sm text-slate-500">{item.desc}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-primary-600">
                        <span className="text-sm">{item.action}</span>
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeSection === 'favorites' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-6">我的收藏</h3>
              
              <div className="flex border-b border-slate-100 mb-6">
                {[
                  { id: 'projects', label: '项目', icon: FileText },
                  { id: 'mentors', label: '导师', icon: Users },
                  { id: 'investors', label: '投资人', icon: Briefcase },
                  { id: 'posts', label: '帖子', icon: MessageSquare },
                ].map((tab, i) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      className={cn(
                        'flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors',
                        i === 0
                          ? 'text-primary-600 border-primary-500'
                          : 'text-slate-500 border-transparent hover:text-slate-700'
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="text-center py-12 text-slate-400">
                <Bookmark className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>暂无收藏内容</p>
              </div>
            </div>
          )}

          {activeSection === 'points' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-slate-800">我的积分</h3>
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  <span className="text-2xl font-bold text-amber-600">
                    {currentUser?.points?.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="p-4 bg-emerald-50 rounded-xl text-center">
                  <p className="text-2xl font-bold text-emerald-600">
                    {currentUser?.points}
                  </p>
                  <p className="text-sm text-emerald-600/70">当前积分</p>
                </div>
                <div className="p-4 bg-blue-50 rounded-xl text-center">
                  <p className="text-2xl font-bold text-blue-600">5,800</p>
                  <p className="text-sm text-blue-600/70">累计获得</p>
                </div>
                <div className="p-4 bg-amber-50 rounded-xl text-center">
                  <p className="text-2xl font-bold text-amber-600">3</p>
                  <p className="text-sm text-amber-600/70">兑换次数</p>
                </div>
              </div>

              <h4 className="font-medium text-slate-800 mb-4">获取积分</h4>
              <div className="grid grid-cols-2 gap-3 mb-8">
                {[
                  { title: '每日签到', points: '+10', icon: Calendar },
                  { title: '发布项目', points: '+500', icon: FileText },
                  { title: '完善资料', points: '+100', icon: Edit3 },
                  { title: '里程碑达成', points: '+500', icon: Award },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                      <div className="p-2 bg-white rounded-lg text-primary-500">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-700">{item.title}</p>
                        <p className="text-xs text-emerald-600">{item.points}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <h4 className="font-medium text-slate-800 mb-4">积分记录</h4>
              <div className="space-y-2">
                {[
                  { title: '创建项目', points: 500, date: '2024-01-20', type: 'earn' },
                  { title: '兑换工位1天', points: 200, date: '2024-05-10', type: 'spend' },
                  { title: '完成里程碑', points: 1000, date: '2024-03-01', type: 'earn' },
                  { title: '社区发帖', points: 50, date: '2024-06-15', type: 'earn' },
                ].map((record, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                  >
                    <span className="text-sm text-slate-700">{record.title}</span>
                    <div className="text-right">
                      <p className={cn(
                        'text-sm font-medium',
                        record.type === 'earn' ? 'text-emerald-600' : 'text-rose-600'
                      )}>
                        {record.type === 'earn' ? '+' : '-'}{record.points}
                      </p>
                      <p className="text-xs text-slate-400">{record.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

function Shield(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function Users(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function Briefcase(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  );
}

function Calendar(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </svg>
  );
}

export default Profile;
