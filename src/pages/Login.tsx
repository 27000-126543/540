import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserRole } from '@/types';
import { useUserStore } from '@/store/useUserStore';
import { Sparkles, Users, Briefcase, Award, Shield, Eye, EyeOff, ArrowRight } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const login = useUserStore(state => state.login);
  const [selectedRole, setSelectedRole] = useState<UserRole>('founder');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const roleOptions = [
    { value: 'founder', label: '创业者', icon: Sparkles, description: '我有项目，寻找支持' },
    { value: 'mentor', label: '导师', icon: Users, description: '我有经验，帮助创业' },
    { value: 'investor', label: '投资人', icon: Briefcase, description: '我有资金，投资项目' },
    { value: 'admin', label: '管理员', icon: Shield, description: '平台管理运营' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email || 'demo@example.com', selectedRole);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-primary-50 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl shadow-xl p-8 lg:p-10 animate-fade-in">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl mb-4 shadow-lg">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-display font-bold text-slate-800">创想孵化平台</h1>
              <p className="text-slate-500 mt-2">让每一个创意都有机会成长</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 mb-6">
              {roleOptions.map(option => {
                const Icon = option.icon;
                const isSelected = selectedRole === option.value;
                return (
                  <button
                    key={option.value}
                    onClick={() => setSelectedRole(option.value as UserRole)}
                    className={`p-3 rounded-xl border-2 transition-all duration-300 text-left ${
                      isSelected
                        ? 'border-primary-500 bg-primary-50 shadow-md'
                        : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-2 ${
                      isSelected ? 'bg-primary-500 text-white' : 'bg-slate-100 text-slate-500'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className={`font-medium text-sm ${isSelected ? 'text-primary-700' : 'text-slate-700'}`}>
                      {option.label}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{option.description}</p>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">邮箱地址</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="请输入您的邮箱"
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">密码</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入您的密码"
                    className="input pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-primary-500 focus:ring-primary-500" />
                  <span>记住我</span>
                </label>
                <a href="#" className="text-primary-600 hover:text-primary-700">忘记密码？</a>
              </div>
              <button
                type="submit"
                className="btn btn-primary w-full justify-center group"
              >
                登录
                <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-slate-500">
                还没有账号？
                <a href="#" className="text-primary-600 hover:text-primary-700 font-medium ml-1">
                  立即注册
                </a>
              </p>
            </div>

            <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-100">
              <p className="text-sm text-amber-700">
                💡 <strong>演示提示：</strong>直接点击登录按钮，将以{roleOptions.find(r => r.value === selectedRole)?.label}身份进入系统
              </p>
            </div>
          </div>

          <div className="hidden lg:flex flex-col justify-center p-8">
            <div className="space-y-6">
              <h2 className="text-3xl font-display font-bold text-slate-800 leading-tight">
                从创意到融资<br />
                <span className="bg-gradient-to-r from-primary-500 to-primary-700 bg-clip-text text-transparent">
                  一站式创业孵化
                </span>
              </h2>
              <p className="text-slate-500 text-lg">
                汇聚优质导师、投资人和创业资源，助力早期项目快速成长。
              </p>
              
              <div className="space-y-4 mt-8">
                <div className="flex items-start gap-4 p-4 bg-white/60 backdrop-blur rounded-xl">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-primary-500 flex items-center justify-center flex-shrink-0">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800">智能匹配导师</h3>
                    <p className="text-sm text-slate-500 mt-1">根据项目领域和阶段，精准匹配行业资深导师</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 p-4 bg-white/60 backdrop-blur rounded-xl">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center flex-shrink-0">
                    <Briefcase className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800">融资全流程</h3>
                    <p className="text-sm text-slate-500 mt-1">从路演预约到合同签署，全流程线上化管理</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 p-4 bg-white/60 backdrop-blur rounded-xl">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800">里程碑激励</h3>
                    <p className="text-sm text-slate-500 mt-1">设定关键节点，达成目标触发下一轮融资</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
