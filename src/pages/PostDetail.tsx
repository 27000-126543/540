import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  MessageSquare,
  Eye,
  Share2,
  Send,
  ThumbsUp,
  Clock,
  Tag,
  TrendingUp,
  Star,
  User,
} from 'lucide-react';
import { useCommunityStore } from '@/store/useCommunityStore';
import { useUserStore } from '@/store/useUserStore';
import { POST_TYPE_LABELS } from '@/types';
import { formatDistanceToNow, format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const PostDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const posts = useCommunityStore(state => state.posts);
  const allComments = useCommunityStore(state => state.comments);
  const toggleLikePost = useCommunityStore(state => state.toggleLikePost);
  const toggleLikeComment = useCommunityStore(state => state.toggleLikeComment);
  const addComment = useCommunityStore(state => state.addComment);
  const currentUser = useUserStore(state => state.currentUser);
  
  const post = useMemo(() => 
    posts.find(p => p.id === id), 
    [posts, id]
  );
  
  const comments = useMemo(() => 
    allComments.filter(c => c.postId === id), 
    [allComments, id]
  );
  
  const hotPosts = useMemo(() => {
    return [...posts]
      .sort((a, b) => b.hotScore - a.hotScore)
      .slice(0, 5);
  }, [posts]);
  
  const [commentText, setCommentText] = useState('');

  if (!post) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <MessageSquare className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-xl font-semibold text-slate-700">帖子不存在</h2>
        <p className="text-slate-500 mt-2">该帖子可能已被删除或不存在</p>
        <button onClick={() => navigate('/community')} className="btn btn-primary mt-6">
          返回社区
        </button>
      </div>
    );
  }

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(post.id, commentText.trim());
    setCommentText('');
  };

  const postTypeColors = {
    update: 'bg-blue-100 text-blue-700',
    question: 'bg-amber-100 text-amber-700',
    discussion: 'bg-purple-100 text-purple-700',
  };

  const authorRoleLabels: Record<string, string> = {
    founder: '创业者',
    mentor: '导师',
    investor: '投资人',
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/community')}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">帖子详情</h1>
          <p className="text-sm text-slate-500 mt-1">社区讨论</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
            <div className="flex items-center gap-3 mb-4">
              <img
                src={post.authorAvatar}
                alt={post.authorName}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800">{post.authorName}</span>
                  <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                    {authorRoleLabels[post.authorRole] || post.authorRole}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {formatDistanceToNow(new Date(post.createdAt), {
                      locale: zhCN,
                      addSuffix: true,
                    })}
                  </span>
                </div>
              </div>
              <button className="btn btn-outline btn-sm">
                <User className="w-4 h-4 mr-1" />
                关注
              </button>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${postTypeColors[post.type]}`}>
                {POST_TYPE_LABELS[post.type]}
              </span>
              {post.projectId && (
                <Link
                  to={`/projects/${post.projectId}`}
                  className="px-2.5 py-1 rounded-full text-xs font-medium bg-primary-50 text-primary-600 hover:bg-primary-100 transition-colors"
                >
                  {post.projectName}
                </Link>
              )}
            </div>

            <h2 className="text-xl font-bold text-slate-800 mb-4">{post.title}</h2>
            <div className="prose prose-slate max-w-none">
              <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                {post.content}
              </p>
            </div>

            {post.images && post.images.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-4">
                {post.images.map((img, index) => (
                  <img
                    key={index}
                    src={img}
                    alt=""
                    className="w-full h-32 object-cover rounded-lg"
                  />
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2 mt-6">
              {post.tags.map(tag => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-slate-50 text-slate-600 rounded-lg text-sm"
                >
                  <Tag className="w-3.5 h-3.5" />
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between mt-6 pt-6 border-t border-slate-100">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => toggleLikePost(post.id)}
                  className={`flex items-center gap-2 transition-colors ${
                    post.isLiked ? 'text-red-500' : 'text-slate-500 hover:text-red-500'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${post.isLiked ? 'fill-current' : ''}`} />
                  <span className="text-sm font-medium">{post.likes}</span>
                </button>
                <div className="flex items-center gap-2 text-slate-500">
                  <MessageSquare className="w-5 h-5" />
                  <span className="text-sm font-medium">{post.comments}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500">
                  <Eye className="w-5 h-5" />
                  <span className="text-sm font-medium">{post.views}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500 hover:text-primary-500">
                  <Share2 className="w-5 h-5" />
                </button>
                <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500 hover:text-amber-500">
                  <Star className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              评论 <span className="text-slate-400 font-normal">({comments.length})</span>
            </h3>

            <form onSubmit={handleSubmitComment} className="mb-6">
              <div className="flex gap-3">
                <img
                  src={currentUser?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face'}
                  alt=""
                  className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                />
                <div className="flex-1">
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="写下你的评论..."
                    className="input min-h-[80px] resize-none"
                  />
                  <div className="flex justify-end mt-2">
                    <button
                      type="submit"
                      disabled={!commentText.trim()}
                      className="btn btn-primary btn-sm disabled:opacity-50"
                    >
                      <Send className="w-4 h-4 mr-1" />
                      发表评论
                    </button>
                  </div>
                </div>
              </div>
            </form>

            <div className="space-y-4">
              {comments.length > 0 ? (
                comments.map(comment => (
                  <div key={comment.id} className="flex gap-3 p-4 rounded-xl hover:bg-slate-50 transition-colors">
                    <img
                      src={comment.userAvatar}
                      alt={comment.userName}
                      className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-700">{comment.userName}</span>
                          <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-500 rounded">
                            {authorRoleLabels[comment.userRole] || comment.userRole}
                          </span>
                        </div>
                        <span className="text-xs text-slate-400">
                          {formatDistanceToNow(new Date(comment.createdAt), {
                            locale: zhCN,
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-2">{comment.content}</p>
                      <div className="flex items-center gap-4 mt-3">
                        <button
                          onClick={() => toggleLikeComment(comment.id)}
                          className={`flex items-center gap-1 text-xs transition-colors ${
                            comment.isLiked ? 'text-primary-500' : 'text-slate-400 hover:text-primary-500'
                          }`}
                        >
                          <ThumbsUp className={`w-4 h-4 ${comment.isLiked ? 'fill-current' : ''}`} />
                          <span>{comment.likes}</span>
                        </button>
                        <button className="text-xs text-slate-400 hover:text-slate-600">
                          回复
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500">暂无评论，快来抢沙发吧</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              <TrendingUp className="w-5 h-5 mr-2 inline-block text-primary-500" />
              热门讨论
            </h3>
            <div className="space-y-3">
              {hotPosts
                .filter(p => p.id !== post.id)
                .slice(0, 5)
                .map((p, index) => (
                  <Link
                    key={p.id}
                    to={`/community/post/${p.id}`}
                    className="flex gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors group"
                  >
                    <span
                      className={`flex-shrink-0 w-6 h-6 rounded flex items-center justify-center text-xs font-bold ${
                        index === 0
                          ? 'bg-red-500 text-white'
                          : index === 1
                          ? 'bg-orange-500 text-white'
                          : index === 2
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700 group-hover:text-primary-600 transition-colors line-clamp-2">
                        {p.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                        <span className="flex items-center gap-0.5">
                          <Heart className="w-3 h-3" />
                          {p.likes}
                        </span>
                        <span className="flex items-center gap-0.5">
                          <MessageSquare className="w-3 h-3" />
                          {p.comments}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">参与社区讨论</h3>
            <p className="text-white/80 text-sm mb-4">
              分享你的创业经验，与志同道合的伙伴交流成长
            </p>
            <Link
              to="/community"
              className="inline-flex items-center gap-2 bg-white text-primary-600 px-4 py-2 rounded-lg font-medium hover:bg-white/90 transition-colors"
            >
              去看看
              <ArrowLeft className="w-4 h-4 rotate-180" />
            </Link>
          </div>

          {post.projectId && (
            <Link
              to={`/projects/${post.projectId}`}
              className="block bg-white rounded-2xl border border-slate-100 shadow-soft p-6 hover:shadow-medium transition-all"
            >
              <h3 className="text-sm text-slate-500 mb-3">相关项目</h3>
              <div className="flex items-center gap-3">
                <img
                  src={post.projectId ? 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=60&h=60&fit=crop' : ''}
                  alt=""
                  className="w-12 h-12 rounded-lg object-cover"
                />
                <div>
                  <h4 className="font-semibold text-slate-800">{post.projectName}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">查看项目详情 →</p>
                </div>
              </div>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
