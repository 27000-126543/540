import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Filter,
  Plus,
  Heart,
  Eye,
  TrendingUp,
  Users,
  ChevronDown,
  FolderKanban,
} from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';
import { STAGE_LABELS, STATUS_LABELS, FIELDS, ProjectStage, ProjectStatus } from '@/types';
import { cn } from '@/lib/utils';

const Projects = () => {
  const [search, setSearch] = useState('');
  const [fieldFilter, setFieldFilter] = useState<string>('all');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);

  const allProjects = useProjectStore(state => state.projects);
  
  const projects = useMemo(() => {
    let filtered = [...allProjects];
    
    if (fieldFilter !== 'all') {
      filtered = filtered.filter(p => p.field === fieldFilter);
    }
    if (stageFilter !== 'all') {
      filtered = filtered.filter(p => p.stage === stageFilter);
    }
    if (statusFilter !== 'all') {
      filtered = filtered.filter(p => p.status === statusFilter);
    }
    if (search) {
      const lowerSearch = search.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(lowerSearch) ||
        p.description.toLowerCase().includes(lowerSearch) ||
        p.tags.some(tag => tag.toLowerCase().includes(lowerSearch))
      );
    }
    
    return filtered;
  }, [allProjects, fieldFilter, stageFilter, statusFilter, search]);

  const fundingProgress = (raised: number, goal: number) => {
    return Math.min((raised / goal) * 100, 100);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">项目管理</h1>
          <p className="text-slate-500 mt-1">共 {projects.length} 个创业项目</p>
        </div>
        <Link
          to="/projects/create"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary-500/25 transition-all hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5" />
          创建项目
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-5">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="搜索项目名称、描述、标签..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 focus:bg-white transition-all"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              'flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-all',
              showFilters
                ? 'bg-primary-50 border-primary-200 text-primary-600'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            )}
          >
            <Filter className="w-4 h-4" />
            筛选
            <ChevronDown
              className={cn('w-4 h-4 transition-transform', showFilters && 'rotate-180')}
            />
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">领域</label>
              <select
                value={fieldFilter}
                onChange={(e) => setFieldFilter(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              >
                <option value="all">全部领域</option>
                {FIELDS.map((field) => (
                  <option key={field} value={field}>
                    {field}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">阶段</label>
              <select
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              >
                <option value="all">全部阶段</option>
                {Object.entries(STAGE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">状态</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              >
                <option value="all">全部状态</option>
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {projects.map((project, index) => (
          <Link
            key={project.id}
            to={`/projects/${project.id}`}
            className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden group hover:shadow-medium hover:-translate-y-1 transition-all duration-300 animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="relative h-44 overflow-hidden">
              <img
                src={project.coverImage}
                alt={project.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <div className="absolute top-3 left-3 flex gap-2">
                <span className="badge bg-white/90 text-primary-600 backdrop-blur-sm">
                  {project.field}
                </span>
                <span
                  className={cn(
                    'badge backdrop-blur-sm',
                    project.status === 'funding'
                      ? 'bg-success-500/90 text-white'
                      : project.status === 'active'
                      ? 'bg-primary-500/90 text-white'
                      : 'bg-slate-500/90 text-white'
                  )}
                >
                  {STATUS_LABELS[project.status]}
                </span>
              </div>
              <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium text-slate-600">
                <Eye className="w-3.5 h-3.5" />
                {project.views.toLocaleString()}
              </div>
              <div className="absolute bottom-3 left-4 right-4">
                <h3 className="text-lg font-bold text-white group-hover:text-primary-200 transition-colors">
                  {project.name}
                </h3>
              </div>
            </div>

            <div className="p-5">
              <p className="text-sm text-slate-500 line-clamp-2 h-10">
                {project.description}
              </p>

              <div className="flex flex-wrap gap-2 mt-3">
                {project.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs rounded-md"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">融资进度</span>
                  <span className="font-semibold text-slate-700">
                    {project.fundingRaised}/{project.fundingGoal}万
                  </span>
                </div>
                <div className="mt-2 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary-500 to-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${fundingProgress(project.fundingRaised, project.fundingGoal)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {project.teamBackground.length}人团队
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5" />
                    {project.likes}
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {projects.length === 0 && (
        <div className="text-center py-20">
          <FolderKanban className="w-16 h-16 text-slate-200 mx-auto mb-4" />
          <p className="text-slate-500">暂无匹配的项目</p>
          <Link
            to="/projects/create"
            className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-primary-600"
          >
            <Plus className="w-4 h-4" />
            创建第一个项目
          </Link>
        </div>
      )}
    </div>
  );
};

export default Projects;
