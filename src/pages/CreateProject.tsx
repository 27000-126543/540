import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  CheckCircle2,
  Lightbulb,
  Users,
  Target,
  DollarSign,
  Upload,
  X,
  Plus,
} from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';
import { useUserStore } from '@/store/useUserStore';
import { FIELDS, ProjectStage } from '@/types';
import { cn } from '@/lib/utils';

const CreateProject = () => {
  const navigate = useNavigate();
  const createProject = useProjectStore((state) => state.createProject);
  const addPoints = useUserStore((state) => state.addPoints);

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    field: '',
    stage: 'idea' as ProjectStage,
    businessPlan: '',
    teamMembers: [
      { name: '', role: '', background: '', avatar: '' },
    ],
    fundingGoal: 0,
    tags: [] as string[],
    logo: '',
    coverImage: '',
  });
  const [tagInput, setTagInput] = useState('');

  const steps = [
    { id: 1, title: '基本信息', icon: Lightbulb },
    { id: 2, title: '团队介绍', icon: Users },
    { id: 3, title: '商业计划', icon: Target },
    { id: 4, title: '融资需求', icon: DollarSign },
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleTeamMemberChange = (index: number, field: string, value: string) => {
    const newMembers = [...formData.teamMembers];
    newMembers[index] = { ...newMembers[index], [field]: value };
    setFormData((prev) => ({ ...prev, teamMembers: newMembers }));
  };

  const addTeamMember = () => {
    setFormData((prev) => ({
      ...prev,
      teamMembers: [
        ...prev.teamMembers,
        { name: '', role: '', background: '', avatar: '' },
      ],
    }));
  };

  const removeTeamMember = (index: number) => {
    if (formData.teamMembers.length > 1) {
      setFormData((prev) => ({
        ...prev,
        teamMembers: prev.teamMembers.filter((_, i) => i !== index),
      }));
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData((prev) => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));
  };

  const handleSubmit = () => {
    createProject({
      name: formData.name,
      description: formData.description,
      logo: formData.logo || 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=200&h=200&fit=crop',
      coverImage: formData.coverImage || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=400&fit=crop',
      field: formData.field,
      stage: formData.stage,
      businessPlan: formData.businessPlan,
      teamBackground: formData.teamMembers.map((m, i) => ({
        ...m,
        avatar: m.avatar || `https://images.unsplash.com/photo-${1500000000000 + i * 100000}?w=50&h=50&fit=crop&crop=face`,
      })),
      fundingGoal: formData.fundingGoal,
      tags: formData.tags,
    });
    
    addPoints(500, '创建项目', '项目发布');
    navigate('/projects');
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.name && formData.description && formData.field;
      case 2:
        return formData.teamMembers.every((m) => m.name && m.role);
      case 3:
        return formData.businessPlan.length >= 50;
      case 4:
        return formData.fundingGoal > 0;
      default:
        return false;
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-600 hover:text-slate-800 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        返回项目列表
      </button>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden">
        <div className="p-6 md:p-8 border-b border-slate-100">
          <h1 className="text-2xl font-display font-bold text-slate-800">
            创建新项目
          </h1>
          <p className="text-slate-500 mt-1">
            完善项目信息，获得更精准的匹配推荐
          </p>
        </div>

        <div className="px-6 md:px-8 py-6 border-b border-slate-100">
          <div className="flex items-center justify-between">
            {steps.map((s, index) => {
              const Icon = s.icon;
              const isActive = step === s.id;
              const isCompleted = step > s.id;

              return (
                <div key={s.id} className="flex items-center">
                  <div
                    className={cn(
                      'flex items-center gap-3',
                      isActive ? 'text-primary-600' : isCompleted ? 'text-emerald-500' : 'text-slate-400'
                    )}
                  >
                    <div
                      className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center transition-all',
                        isActive
                          ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                          : isCompleted
                          ? 'bg-emerald-100'
                          : 'bg-slate-100'
                      )}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Icon className="w-5 h-5" />
                      )}
                    </div>
                    <span className="hidden sm:block text-sm font-medium">
                      {s.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={cn(
                        'w-8 sm:w-16 h-0.5 mx-2 sm:mx-4 rounded-full',
                        isCompleted ? 'bg-emerald-400' : 'bg-slate-200'
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-6 md:p-8">
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <label className="input-label">项目名称 *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="请输入项目名称"
                  className="input"
                />
              </div>

              <div>
                <label className="input-label">项目简介 *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="请简要描述您的项目（100字以内）"
                  rows={3}
                  className="input resize-none"
                />
                <p className="text-xs text-slate-400 mt-1 text-right">
                  {formData.description.length}/100
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="input-label">所属领域 *</label>
                  <select
                    value={formData.field}
                    onChange={(e) => handleInputChange('field', e.target.value)}
                    className="input"
                  >
                    <option value="">请选择领域</option>
                    {FIELDS.map((field) => (
                      <option key={field} value={field}>
                        {field}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="input-label">发展阶段</label>
                  <select
                    value={formData.stage}
                    onChange={(e) => handleInputChange('stage', e.target.value)}
                    className="input"
                  >
                    <option value="idea">创意阶段</option>
                    <option value="prototype">原型阶段</option>
                    <option value="growth">成长期</option>
                    <option value="scale">规模化</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="input-label">项目标签</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    placeholder="输入标签后按回车添加"
                    className="input flex-1"
                  />
                  <button
                    onClick={addTag}
                    className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                  >
                    添加
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-primary-50 text-primary-600 text-sm rounded-full"
                    >
                      #{tag}
                      <button
                        onClick={() => removeTag(tag)}
                        className="hover:text-primary-700"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-800">核心团队成员</h3>
                <button
                  onClick={addTeamMember}
                  className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700"
                >
                  <Plus className="w-4 h-4" />
                  添加成员
                </button>
              </div>

              {formData.teamMembers.map((member, index) => (
                <div
                  key={index}
                  className="p-4 bg-slate-50 rounded-xl relative"
                >
                  {formData.teamMembers.length > 1 && (
                    <button
                      onClick={() => removeTeamMember(index)}
                      className="absolute top-3 right-3 p-1 text-slate-400 hover:text-danger-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}

                  <p className="text-sm font-medium text-slate-700 mb-3">
                    成员 {index + 1}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="input-label">姓名 *</label>
                      <input
                        type="text"
                        value={member.name}
                        onChange={(e) => handleTeamMemberChange(index, 'name', e.target.value)}
                        placeholder="请输入姓名"
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="input-label">职位 *</label>
                      <input
                        type="text"
                        value={member.role}
                        onChange={(e) => handleTeamMemberChange(index, 'role', e.target.value)}
                        placeholder="如：CEO、CTO"
                        className="input"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="input-label">背景介绍</label>
                    <textarea
                      value={member.background}
                      onChange={(e) => handleTeamMemberChange(index, 'background', e.target.value)}
                      placeholder="请简要介绍该成员的背景经验"
                      rows={2}
                      className="input resize-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <label className="input-label">商业计划书 *</label>
                <textarea
                  value={formData.businessPlan}
                  onChange={(e) => handleInputChange('businessPlan', e.target.value)}
                  placeholder="请详细描述您的商业计划，包括市场分析、产品方案、商业模式、竞争优势等..."
                  rows={12}
                  className="input resize-none"
                />
                <p className="text-xs text-slate-400 mt-1 text-right">
                  {formData.businessPlan.length} 字（至少50字）
                </p>
              </div>

              <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                <p className="text-sm text-blue-700">
                  💡 提示：一份优秀的商业计划书能显著提升匹配成功率。建议包含：市场痛点、解决方案、目标用户、商业模式、竞争优势、财务预测等内容。
                </p>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <label className="input-label">融资目标（万元） *</label>
                <input
                  type="number"
                  value={formData.fundingGoal || ''}
                  onChange={(e) => handleInputChange('fundingGoal', Number(e.target.value))}
                  placeholder="请输入融资金额"
                  className="input"
                />
                <p className="text-xs text-slate-400 mt-1">
                  请输入您本轮计划融资的金额
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl">
                <h4 className="font-medium text-slate-700 mb-3">快速选择</h4>
                <div className="grid grid-cols-3 gap-2">
                  {[100, 300, 500, 1000, 2000, 5000].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => handleInputChange('fundingGoal', amount)}
                      className={cn(
                        'py-2 rounded-lg text-sm font-medium transition-all',
                        formData.fundingGoal === amount
                          ? 'bg-primary-500 text-white'
                          : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                      )}
                    >
                      {amount}万
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                <h4 className="font-medium text-emerald-700 mb-2">🎉 创建奖励</h4>
                <p className="text-sm text-emerald-600">
                  成功创建项目后，您将获得 <strong>500 积分</strong> 奖励，可用于兑换孵化器工位和专业咨询服务。
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 md:px-8 py-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={() => setStep(Math.max(1, step - 1))}
            disabled={step === 1}
            className={cn(
              'px-5 py-2.5 rounded-xl font-medium transition-all',
              step === 1
                ? 'text-slate-300 cursor-not-allowed'
                : 'text-slate-600 hover:bg-slate-200'
            )}
          >
            上一步
          </button>

          {step < steps.length ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
              className={cn(
                'px-6 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2',
                canProceed()
                  ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white hover:shadow-lg hover:shadow-primary-500/25'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              )}
            >
              下一步
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!canProceed()}
              className={cn(
                'px-6 py-2.5 rounded-xl font-medium transition-all',
                canProceed()
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:shadow-lg hover:shadow-emerald-500/25'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              )}
            >
              创建项目
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateProject;
