import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  Briefcase,
  Presentation,
  LineChart,
  PieChart,
  MessageSquare,
  Award,
  Settings,
  BarChart3,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUserStore } from '@/store/useUserStore';

const navItems = [
  { path: '/', label: '仪表盘', icon: LayoutDashboard },
  { path: '/projects', label: '项目管理', icon: FolderKanban },
  { path: '/mentors', label: '导师中心', icon: Users },
  { path: '/investors', label: '投资人', icon: Briefcase },
  { path: '/roadshows', label: '路演中心', icon: Presentation },
  { path: '/investment', label: '投资管理', icon: LineChart },
  { path: '/equity', label: '股权管理', icon: PieChart },
  { path: '/community', label: '社区板块', icon: MessageSquare },
  { path: '/points', label: '积分中心', icon: Award },
  { path: '/admin', label: '管理看板', icon: BarChart3 },
];

const Sidebar = () => {
  const currentUser = useUserStore(state => state.currentUser);

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-slate-200 flex flex-col z-30">
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-100">
        <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary-500/30">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display font-bold text-lg text-slate-800">创想孵化</h1>
          <p className="text-xs text-slate-500">创业项目管理平台</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-md shadow-primary-500/25'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )
                }
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {currentUser && (
        <div className="p-4 border-t border-slate-100">
          <NavLink
            to="/profile"
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-100"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">
                {currentUser.name}
              </p>
              <p className="text-xs text-slate-500 truncate">
                {currentUser.role === 'founder'
                  ? '创业者'
                  : currentUser.role === 'mentor'
                  ? '认证导师'
                  : currentUser.role === 'investor'
                  ? '投资人'
                  : '管理员'}
              </p>
            </div>
            <Settings className="w-4 h-4 text-slate-400" />
          </NavLink>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
