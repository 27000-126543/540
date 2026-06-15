import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Send,
  Tag,
  Link2,
  FileText,
  HelpCircle,
  MessageSquare,
  X,
} from 'lucide-react';
import { useCommunityStore } from '@/store/useCommunityStore';
import { useProjectStore } from '@/store/useProjectStore';
import { useUserStore } from '@/store/useUserStore';
import { POST_TYPE_LABELS, PostType, FIELDS } from '@/types';
import { cn } from '@/lib/utils';

const CreatePost = () => {
  const navigate = useNavigate();
  const addPost = useCommunityStore(state => state.addPost);
  const allProjects = useProjectStore(state => state.projects);
  const currentUser = useUserStore(state => state.currentUser);

  const projects = useMemo(() => allProjects, [allProjects]);

  const [type, setType] = useState<PostType>('update');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [projectId, setProjectId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const postTypes: { id: PostType; label: string; icon: any; desc: string }[] = [
    { id: 'update', label: '项目动态', icon: FileText, desc: '分享项目进展、里程碑、融资动态' },
    { id: 'question', label: '导师问答', icon: HelpCircle, desc: '向认证导师请教创业问题' },
    { id: 'discussion', label: '行业讨论', icon: MessageSquare, desc: '探讨行业趋势、商业模式、市场机会' },
  ];

  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !tags.includes(tag) && tags.length < 5) {
      setTags([...tags, tag]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const canSubmit = title.trim() && content.trim();

  const handleSubmit = () => {
    if (!canSubmit || !currentUser) return;
    setSubmitting(true);

    const selectedProject = projects.find(p => p.id === projectId);

    addPost({
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorAvatar: currentUser.avatar,
      authorRole: currentUser.role,
      type,
      title: title.trim(),
      content: content.trim(),
      tags,
      projectId: projectId || undefined,
      projectName: selectedProject?.name,
    });

    setTimeout(() => {
      setSubmitting(false);
      navigate('/community');
    }, 600);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">发布内容</h1>
          <p className="text-slate-500 mt-1">分享你的想法、经验和问题</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">
            内容类型 <span className="text-danger-500">*</span>
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {postTypes.map(pt => {
              const Icon = pt.icon;
              return (
                <button
                  key={pt.id}
                  onClick={() => setType(pt.id)}
                  className={cn(
                    'p-4 rounded-xl border-2 text-left transition-all',
                    type === pt.id
                      ? 'border-violet-500 bg-violet-50'
                      : 'border-slate-200 hover:border-violet-300'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      'p-2 rounded-lg',
                      type === pt.id ? 'bg-violet-500 text-white' : 'bg-slate-100 text-slate-400'
                    )}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className={cn('font-medium', type === pt.id ? 'text-violet-700' : 'text-slate-700')}>
                        {pt.label}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">{pt.desc}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            标题 <span className="text-danger-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={type === 'question' ? '请描述你的问题...' : '请输入标题...'}
            maxLength={100}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 focus:bg-white transition-all"
          />
          <p className="text-xs text-slate-400 mt-1 text-right">{title.length}/100</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            正文 <span className="text-danger-500">*</span>
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              type === 'update' ? '分享你的项目进展、成果、遇到的问题...' :
              type === 'question' ? '详细描述你的问题，方便导师给出针对性建议...' :
              '分享你的观点、观察和思考...'
            }
            rows={10}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 focus:bg-white transition-all resize-none"
          />
          <p className="text-xs text-slate-400 mt-1 text-right">{content.length} 字</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <span className="flex items-center gap-1.5">
              <Tag className="w-4 h-4" />
              标签
            </span>
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {tags.map(tag => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-3 py-1 bg-violet-50 text-violet-600 text-sm rounded-full"
              >
                #{tag}
                <button onClick={() => removeTag(tag)} className="hover:text-violet-800">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag();
                }
              }}
              placeholder="输入标签后按回车添加（最多5个）"
              maxLength={20}
              disabled={tags.length >= 5}
              className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 focus:bg-white transition-all disabled:opacity-50"
            />
            <button
              onClick={addTag}
              disabled={!tagInput.trim() || tags.length >= 5}
              className="px-4 py-2.5 bg-violet-500 text-white text-sm rounded-xl hover:bg-violet-600 transition-colors disabled:bg-slate-200 disabled:text-slate-400"
            >
              添加
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {FIELDS.slice(0, 6).map(field => (
              <button
                key={field}
                onClick={() => {
                  if (!tags.includes(field) && tags.length < 5) {
                    setTags([...tags, field]);
                  }
                }}
                disabled={tags.includes(field)}
                className={cn(
                  'px-3 py-1 text-xs rounded-full transition-colors',
                  tags.includes(field)
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-slate-50 text-slate-500 hover:bg-violet-50 hover:text-violet-600'
                )}
              >
                + {field}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <span className="flex items-center gap-1.5">
              <Link2 className="w-4 h-4" />
              关联项目（可选）
            </span>
          </label>
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 focus:bg-white transition-all"
          >
            <option value="">不关联项目</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-medium hover:bg-slate-200 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
            className={cn(
              'inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all',
              canSubmit && !submitting
                ? 'bg-gradient-to-r from-violet-600 to-purple-500 text-white hover:shadow-lg hover:shadow-violet-500/25'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            )}
          >
            <Send className="w-4 h-4" />
            {submitting ? '发布中...' : '发布内容'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreatePost;
