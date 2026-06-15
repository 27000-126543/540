import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Heart,
  MessageSquare,
  Eye,
  Plus,
  TrendingUp,
  Flame,
  Clock,
  Tag,
} from 'lucide-react';
import { useCommunityStore } from '@/store/useCommunityStore';
import { POST_TYPE_LABELS, PostType } from '@/types';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const Community = () => {
  const [activeTab, setActiveTab] = useState<PostType | 'all'>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'hot' | 'latest'>('hot');

  const allPosts = useCommunityStore(state => state.posts);
  const toggleLikePost = useCommunityStore(state => state.toggleLikePost);
  
  const posts = useMemo(() => {
    let filtered = [...allPosts];
    
    if (activeTab !== 'all') {
      filtered = filtered.filter(p => p.type === activeTab);
    }
    
    if (search) {
      const lowerSearch = search.toLowerCase();
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(lowerSearch) ||
        p.content.toLowerCase().includes(lowerSearch) ||
        p.tags.some(t => t.toLowerCase().includes(lowerSearch))
      );
    }
    
    if (sortBy === 'hot') {
      filtered.sort((a, b) => b.hotScore - a.hotScore);
    } else {
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    
    return filtered;
  }, [allPosts, activeTab, search, sortBy]);

  const tabs = [
    { id: 'all', label: '全部' },
    { id: 'update', label: '项目动态' },
    { id: 'question', label: '导师问答' },
    { id: 'discussion', label: '行业讨论' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">社区板块</h1>
          <p className="text-slate-500 mt-1">与创业者、导师、投资人交流互动</p>
        </div>
        <Link
          to="/community/post/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-violet-500/25 transition-all hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5" />
          发布内容
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-5">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="搜索帖子、话题、用户..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 focus:bg-white transition-all"
            />
          </div>
          <div className="flex bg-slate-100 rounded-xl p-1">
            <button
              onClick={() => setSortBy('hot')}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                sortBy === 'hot' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500'
              )}
            >
              <Flame className="w-4 h-4" />
              热门
            </button>
            <button
              onClick={() => setSortBy('latest')}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                sortBy === 'latest' ? 'bg-white text-slate-700 shadow-sm' : 'text-slate-500'
              )}
            >
              <Clock className="w-4 h-4" />
              最新
            </button>
          </div>
        </div>

        <div className="flex gap-2 mt-4 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as PostType | 'all')}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all',
                activeTab === tab.id
                  ? 'bg-violet-100 text-violet-600'
                  : 'text-slate-500 hover:bg-slate-50'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {posts.map((post, index) => (
            <Link
              key={post.id}
              to={`/community/post/${post.id}`}
              className="block bg-white rounded-2xl border border-slate-100 shadow-soft p-5 hover:shadow-medium hover:-translate-y-0.5 transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-start gap-4">
                <img
                  src={post.authorAvatar}
                  alt={post.authorName}
                  className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-slate-800">{post.authorName}</span>
                    <span className="text-xs text-slate-400">
                      {post.authorRole === 'founder' ? '创业者' :
                       post.authorRole === 'mentor' ? '认证导师' :
                       post.authorRole === 'investor' ? '投资人' : '用户'}
                    </span>
                    <span className="px-2 py-0.5 bg-violet-50 text-violet-600 text-xs rounded-full">
                      {POST_TYPE_LABELS[post.type]}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-slate-800 mt-2 hover:text-violet-600 transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 line-clamp-3">
                    {post.content}
                  </p>

                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {post.tags.map(tag => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-500 text-xs rounded"
                        >
                          <Tag className="w-3 h-3" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {post.projectName && (
                    <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 text-primary-600 text-xs rounded-lg">
                      <TrendingUp className="w-3.5 h-3.5" />
                      关联项目：{post.projectName}
                    </div>
                  )}

                  <div className="flex items-center gap-6 mt-4 text-sm text-slate-400">
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        toggleLikePost(post.id);
                      }}
                      className={cn(
                        'flex items-center gap-1.5 hover:text-danger-500 transition-colors',
                        post.isLiked && 'text-danger-500'
                      )}
                    >
                      <Heart className={cn('w-4 h-4', post.isLiked && 'fill-current')} />
                      {post.likes}
                    </button>
                    <span className="flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4" />
                      {post.comments}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Eye className="w-4 h-4" />
                      {post.views}
                    </span>
                    <span className="text-xs">
                      {formatDistanceToNow(new Date(post.createdAt), {
                        addSuffix: true,
                        locale: zhCN,
                      })}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-500" />
              热门话题
            </h3>
            <div className="space-y-3">
              {['AI创业', '股权设计', '融资攻略', '产品成长', '团队管理', '商业模式'].map((topic, index) => (
                <div
                  key={topic}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <span className={cn(
                    'w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold',
                    index < 3 ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white' : 'bg-slate-100 text-slate-500'
                  )}>
                    {index + 1}
                  </span>
                  <span className="text-sm text-slate-700 flex-1">#{topic}</span>
                  <span className="text-xs text-slate-400">{Math.floor(Math.random() * 500 + 50)}讨论</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl p-6 text-white">
            <h3 className="font-semibold text-lg mb-2">加入创作者计划</h3>
            <p className="text-sm opacity-90 mb-4">
              分享你的创业经验，获得积分奖励和更多曝光
            </p>
            <button className="w-full py-2 bg-white text-violet-600 rounded-lg text-sm font-medium hover:bg-violet-50 transition-colors">
              立即加入
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
            <h3 className="font-semibold text-slate-800 mb-4">社区规范</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <span className="text-violet-500">•</span>
                尊重他人，友善交流
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500">•</span>
                分享有价值的内容
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500">•</span>
                禁止广告和垃圾信息
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500">•</span>
                保护隐私，遵守法律
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Community;
