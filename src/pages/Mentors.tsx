import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Briefcase, Award, Calendar, Filter } from 'lucide-react';
import { useUserStore } from '@/store/useUserStore';
import { FIELDS } from '@/types';

const Mentors = () => {
  const [search, setSearch] = useState('');
  const [fieldFilter, setFieldFilter] = useState('all');
  
  const users = useUserStore(state => state.users);
  
  const mentors = useMemo(() => {
    return users.filter(user => {
      if (user.role !== 'mentor') return false;
      
      if (search) {
        const lowerSearch = search.toLowerCase();
        if (!user.name.toLowerCase().includes(lowerSearch) && 
            !user.bio.toLowerCase().includes(lowerSearch)) {
          return false;
        }
      }
      if (fieldFilter !== 'all' && !user.fields.includes(fieldFilter)) {
        return false;
      }
      return true;
    });
  }, [users, search, fieldFilter]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">导师中心</h1>
          <p className="text-slate-500 mt-1">共 {mentors.length} 位认证导师</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-5">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="搜索导师姓名、专业领域..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 focus:bg-white transition-all"
            />
          </div>
          <select
            value={fieldFilter}
            onChange={(e) => setFieldFilter(e.target.value)}
            className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 min-w-[180px]"
          >
            <option value="all">全部领域</option>
            {FIELDS.map(field => (
              <option key={field} value={field}>{field}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {mentors.map((mentor, index) => (
          <Link
            key={mentor.id}
            to={`/mentors/${mentor.id}`}
            className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden group hover:shadow-medium hover:-translate-y-1 transition-all duration-300 animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="relative h-32 bg-gradient-to-br from-primary-500 to-primary-700">
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-4 right-4 w-20 h-20 rounded-full bg-white/20" />
                <div className="absolute bottom-2 left-6 w-12 h-12 rounded-full bg-white/15" />
              </div>
              {mentor.verified && (
                <div className="absolute top-4 right-4 flex items-center gap-1 px-2.5 py-1 bg-white/90 backdrop-blur-sm rounded-full">
                  <Award className="w-3.5 h-3.5 text-primary-600" />
                  <span className="text-xs font-medium text-primary-600">认证导师</span>
                </div>
              )}
            </div>
            
            <div className="px-6 pb-6">
              <div className="-mt-10 relative z-10">
                <img
                  src={mentor.avatar}
                  alt={mentor.name}
                  className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white shadow-lg"
                />
              </div>
              
              <div className="mt-4">
                <h3 className="text-lg font-bold text-slate-800 group-hover:text-primary-600 transition-colors">
                  {mentor.name}
                </h3>
                <p className="text-sm text-slate-500 mt-0.5">
                  {mentor.company} · {mentor.position}
                </p>
              </div>

              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span className="text-sm font-semibold text-slate-700">{mentor.rating}</span>
                  <span className="text-xs text-slate-400">({mentor.ratingCount}评价)</span>
                </div>
                <div className="flex items-center gap-1 text-slate-500">
                  <Briefcase className="w-4 h-4" />
                  <span className="text-sm">{mentor.caseCount} 案例</span>
                </div>
              </div>

              <p className="text-sm text-slate-600 mt-4 line-clamp-2">
                {mentor.bio}
              </p>

              <div className="flex flex-wrap gap-1.5 mt-4">
                {mentor.fields.slice(0, 3).map(field => (
                  <span
                    key={field}
                    className="px-2.5 py-1 bg-primary-50 text-primary-600 text-xs rounded-full"
                  >
                    {field}
                  </span>
                ))}
              </div>

              <button className="w-full mt-5 py-2.5 bg-slate-50 text-slate-700 rounded-xl text-sm font-medium hover:bg-primary-50 hover:text-primary-600 transition-colors">
                查看详情
              </button>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Mentors;
