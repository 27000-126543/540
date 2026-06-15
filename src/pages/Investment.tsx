import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  ClipboardList,
  Signature,
  Clock,
  AlertTriangle,
  Upload,
  Check,
  X,
  User,
  Paperclip,
  Send,
} from 'lucide-react';
import { useInvestmentStore } from '@/store/useInvestmentStore';
import { useUserStore } from '@/store/useUserStore';
import { useProjectStore } from '@/store/useProjectStore';
import { INVESTMENT_STATUS_LABELS, InvestmentStatus, DDTaskStatus } from '@/types';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const Investment = () => {
  const navigate = useNavigate();
  const allInvestments = useInvestmentStore(state => state.investments);
  const confirmTermSheet = useInvestmentStore(state => state.confirmTermSheet);
  const updateDDTaskStatus = useInvestmentStore(state => state.updateDDTaskStatus);
  const approveDDTask = useInvestmentStore(state => state.approveDDTask);
  const signContract = useInvestmentStore(state => state.signContract);
  const allUsers = useUserStore(state => state.users);
  const currentUser = useUserStore(state => state.currentUser);
  const setCurrentUser = useUserStore(state => state.setCurrentUser);
  const allProjects = useProjectStore(state => state.projects);

  const [selectedInvestment, setSelectedInvestment] = useState(allInvestments[0]?.id || '');
  const [submittingTask, setSubmittingTask] = useState<string | null>(null);
  const [submitNote, setSubmitNote] = useState('');
  const [submitFiles, setSubmitFiles] = useState<string[]>([]);

  const investments = useMemo(() => allInvestments, [allInvestments]);
  const investment = useMemo(() => 
    investments.find(i => i.id === selectedInvestment), 
    [investments, selectedInvestment]
  );

  const project = useMemo(() => 
    allProjects.find(p => p.id === investment?.projectId),
    [allProjects, investment]
  );

  const canSignAsFounder = useMemo(() => {
    if (!currentUser || !investment || !project) return false;
    return currentUser.role === 'founder' && currentUser.id === project.founderId;
  }, [currentUser, investment, project]);

  const canSignAsInvestor = useMemo(() => {
    if (!currentUser || !investment) return false;
    return currentUser.role === 'investor' && currentUser.id === investment.investorId;
  }, [currentUser, investment]);

  const steps = [
    { id: 'intent', label: '投资意向', icon: FileText },
    { id: 'term_sheet', label: '条款清单', icon: ClipboardList },
    { id: 'due_diligence', label: '尽职调查', icon: CheckCircle2 },
    { id: 'contract', label: '合同签署', icon: Signature },
    { id: 'completed', label: '投资完成', icon: Check },
  ];

  const getStepStatus = (stepId: string) => {
    if (!investment) return 'pending';
    const stepIndex = steps.findIndex(s => s.id === stepId);
    const currentIndex = steps.findIndex(s => s.id === investment.status);
    
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'pending';
  };

  if (investments.length === 0) {
    return (
      <div className="text-center py-20">
        <FileText className="w-16 h-16 text-slate-200 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-slate-700 mb-2">暂无投资记录</h2>
        <p className="text-slate-500 mb-6">您还没有任何投资项目</p>
        <Link to="/projects" className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600">
          浏览项目
        </Link>
      </div>
    );
  }

  const founders = allUsers.filter(u => u.role === 'founder');
  const investors = allUsers.filter(u => u.role === 'investor');

  const handleSubmitTask = () => {
    if (!investment || !submittingTask) return;
    updateDDTaskStatus(investment.id, submittingTask, 'submitted', submitNote, submitFiles);
    setSubmittingTask(null);
    setSubmitNote('');
    setSubmitFiles([]);
  };

  const handleApproveTask = (taskId: string) => {
    if (!investment) return;
    approveDDTask(investment.id, taskId);
  };

  const addMockFile = () => {
    const fileName = `材料_${submitFiles.length + 1}_${Date.now()}.pdf`;
    setSubmitFiles([...submitFiles, fileName]);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-2xl font-display font-bold text-slate-800">投资管理</h1>
            <p className="text-slate-500 mt-1">共 {investments.length} 笔投资</p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-white rounded-xl border border-slate-200 p-2">
          <User className="w-4 h-4 text-slate-400 ml-2" />
          <span className="text-sm text-slate-500">当前身份：</span>
          <select
            value={currentUser?.id || ''}
            onChange={(e) => {
              const user = allUsers.find(u => u.id === e.target.value);
              if (user) setCurrentUser(user);
            }}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          >
            <optgroup label="创始人">
              {founders.map(u => (
                <option key={u.id} value={u.id}>{u.name}（创始人）</option>
              ))}
            </optgroup>
            <optgroup label="投资人">
              {investors.map(u => (
                <option key={u.id} value={u.id}>{u.name}（投资人）</option>
              ))}
            </optgroup>
          </select>
        </div>
      </div>

      {submittingTask && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg animate-fade-in">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800">提交尽职调查材料</h3>
              <button onClick={() => { setSubmittingTask(null); setSubmitNote(''); setSubmitFiles([]); }} className="p-1 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">提交说明</label>
                <textarea
                  value={submitNote}
                  onChange={(e) => setSubmitNote(e.target.value)}
                  placeholder="请简要说明本次提交的内容..."
                  rows={4}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 focus:bg-white transition-all resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">附件材料</label>
                <div className="space-y-2">
                  {submitFiles.map((file, idx) => (
                    <div key={idx} className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-lg">
                      <span className="text-sm text-slate-600 flex items-center gap-2">
                        <Paperclip className="w-4 h-4" />
                        {file}
                      </span>
                      <button onClick={() => setSubmitFiles(submitFiles.filter((_, i) => i !== idx))} className="text-slate-400 hover:text-danger-500">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={addMockFile}
                    className="w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-sm text-slate-500 hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50 transition-all flex items-center justify-center gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    添加材料文件
                  </button>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 flex gap-3 justify-end">
              <button
                onClick={() => { setSubmittingTask(null); setSubmitNote(''); setSubmitFiles([]); }}
                className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-medium hover:bg-slate-200 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSubmitTask}
                disabled={!submitNote.trim() && submitFiles.length === 0}
                className={cn(
                  'inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all',
                  submitNote.trim() || submitFiles.length > 0
                    ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white hover:shadow-lg hover:shadow-primary-500/25'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                )}
              >
                <Send className="w-4 h-4" />
                提交审核
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-3">
          {investments.map(inv => (
            <button
              key={inv.id}
              onClick={() => setSelectedInvestment(inv.id)}
              className={cn(
                'w-full p-4 rounded-xl text-left transition-all',
                selectedInvestment === inv.id
                  ? 'bg-primary-50 border-2 border-primary-200'
                  : 'bg-white border border-slate-100 hover:border-slate-200'
              )}
            >
              <p className="font-medium text-slate-800">{inv.projectName}</p>
              <p className="text-sm text-slate-500 mt-1">{inv.investorName}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-lg font-bold text-primary-600">{inv.amount}万</span>
                <span className="text-xs text-slate-400">{inv.equity}%股权</span>
              </div>
              <span className={cn(
                'badge mt-2',
                inv.status === 'completed' ? 'badge-success' :
                inv.status === 'contract' ? 'badge-primary' :
                inv.status === 'due_diligence' ? 'badge-warning' : 'badge-slate'
              )}>
                {INVESTMENT_STATUS_LABELS[inv.status]}
              </span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-3">
          {investment && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden">
              <div className="p-6 border-b border-slate-100">
                <h2 className="text-xl font-display font-bold text-slate-800">
                  {investment.projectName}
                </h2>
                <p className="text-slate-500 mt-1">
                  投资人：{investment.investorName} · 投资金额：{investment.amount}万元 · 股权：{investment.equity}%
                </p>
              </div>

              <div className="px-6 py-8 bg-slate-50">
                <div className="flex items-center justify-between">
                  {steps.map((step, index) => {
                    const Icon = step.icon;
                    const status = getStepStatus(step.id);
                    const isCompleted = status === 'completed';
                    const isCurrent = status === 'current';

                    return (
                      <div key={step.id} className="flex flex-col items-center relative flex-1">
                        <div
                          className={cn(
                            'w-12 h-12 rounded-full flex items-center justify-center z-10 transition-all',
                            isCompleted
                              ? 'bg-emerald-500 text-white'
                              : isCurrent
                              ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                              : 'bg-slate-200 text-slate-400'
                          )}
                        >
                          {isCompleted ? <Check className="w-6 h-6" /> : <Icon className="w-5 h-5" />}
                        </div>
                        <span className={cn(
                          'mt-2 text-sm font-medium text-center',
                          isCurrent ? 'text-primary-600' : isCompleted ? 'text-emerald-600' : 'text-slate-400'
                        )}>
                          {step.label}
                        </span>
                        {index < steps.length - 1 && (
                          <div
                            className={cn(
                              'absolute top-6 left-1/2 w-full h-0.5 -translate-y-1/2',
                              isCompleted ? 'bg-emerald-400' : 'bg-slate-200'
                            )}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-6">
                {investment.status === 'term_sheet' && investment.termSheet && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-slate-800">电子条款清单</h3>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-4 bg-slate-50 rounded-xl">
                        <p className="text-xs text-slate-500">投资金额</p>
                        <p className="text-xl font-bold text-slate-800 mt-1">{investment.termSheet.amount}万</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-xl">
                        <p className="text-xs text-slate-500">股权比例</p>
                        <p className="text-xl font-bold text-slate-800 mt-1">{investment.termSheet.equity}%</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-xl">
                        <p className="text-xs text-slate-500">估值</p>
                        <p className="text-xl font-bold text-slate-800 mt-1">{investment.termSheet.valuation}万</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-xl">
                        <p className="text-xs text-slate-500">董事席位</p>
                        <p className="text-xl font-bold text-slate-800 mt-1">{investment.termSheet.boardSeats}个</p>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-slate-700 mb-2">投资条款</h4>
                      <ul className="space-y-2">
                        {investment.termSheet.terms.map((term, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                            {term}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-medium text-slate-700 mb-2">前置条件</h4>
                      <ul className="space-y-2">
                        {investment.termSheet.conditions.map((cond, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                            <Clock className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                            {cond}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
                      <div className="flex-1">
                        <p className="text-sm text-slate-500">
                          创始人确认：
                          {investment.termSheet.founderConfirmed ? (
                            <span className="text-emerald-600 font-medium ml-1">已确认</span>
                          ) : (
                            <span className="text-amber-600 font-medium ml-1">待确认</span>
                          )}
                        </p>
                        <p className="text-sm text-slate-500 mt-1">
                          投资人确认：
                          {investment.termSheet.investorConfirmed ? (
                            <span className="text-emerald-600 font-medium ml-1">已确认</span>
                          ) : (
                            <span className="text-amber-600 font-medium ml-1">待确认</span>
                          )}
                        </p>
                      </div>
                      {!investment.termSheet.founderConfirmed && currentUser?.role === 'founder' && (
                        <button
                          onClick={() => confirmTermSheet(investment.id, 'founder')}
                          className="px-5 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors"
                        >
                          创始人确认
                        </button>
                      )}
                      {!investment.termSheet.investorConfirmed && currentUser?.role === 'investor' && (
                        <button
                          onClick={() => confirmTermSheet(investment.id, 'investor')}
                          className="px-5 py-2.5 bg-emerald-500 text-white rounded-xl font-medium hover:bg-emerald-600 transition-colors"
                        >
                          投资人确认
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {investment.status === 'due_diligence' && investment.dueDiligence && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-slate-800">尽职调查任务</h3>
                      <div className="text-sm text-slate-500">
                        进度：{investment.dueDiligence.tasks.filter(t => t.status === 'approved').length} / {investment.dueDiligence.tasks.length}
                      </div>
                    </div>

                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary-500 to-emerald-500 rounded-full transition-all"
                        style={{
                          width: `${(investment.dueDiligence.tasks.filter(t => t.status === 'approved').length / investment.dueDiligence.tasks.length) * 100}%`
                        }}
                      />
                    </div>

                    <div className="space-y-3">
                      {investment.dueDiligence.tasks.map(task => {
                        const isOverdue = task.status === 'overdue';
                        
                        return (
                          <div
                            key={task.id}
                            className={cn(
                              'p-4 rounded-xl border transition-all',
                              isOverdue
                                ? 'bg-danger-50 border-danger-200'
                                : task.status === 'approved'
                                ? 'bg-emerald-50 border-emerald-200'
                                : task.status === 'submitted'
                                ? 'bg-amber-50 border-amber-200'
                                : 'bg-white border-slate-200'
                            )}
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-medium text-slate-800">{task.title}</h4>
                                  <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded">
                                    {task.category}
                                  </span>
                                </div>
                                <p className="text-sm text-slate-500 mt-1">{task.description}</p>
                                <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" />
                                    截止：{task.deadline}
                                  </span>
                                  {isOverdue && (
                                    <span className="flex items-center gap-1 text-danger-600">
                                      <AlertTriangle className="w-3.5 h-3.5" />
                                      已超时
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="flex flex-col items-end gap-2">
                                <span className={cn(
                                  'badge',
                                  task.status === 'approved' ? 'badge-success' :
                                  task.status === 'submitted' ? 'badge-warning' :
                                  task.status === 'overdue' ? 'badge-danger' : 'badge-slate'
                                )}>
                                  {task.status === 'approved' ? '已通过' :
                                   task.status === 'submitted' ? '待审核' :
                                   task.status === 'overdue' ? '已超时' : '待提交'}
                                </span>
                                {(task.status === 'pending' || task.status === 'overdue') && (
                                  <button
                                    onClick={() => setSubmittingTask(task.id)}
                                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100 transition-colors"
                                  >
                                    <Upload className="w-3.5 h-3.5" />
                                    提交材料
                                  </button>
                                )}
                                {task.status === 'submitted' && currentUser?.role === 'investor' && (
                                  <button
                                    onClick={() => handleApproveTask(task.id)}
                                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    审核通过
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {(investment.status === 'contract' || investment.status === 'completed') && investment.contract && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-slate-800">电子投资合同</h3>
                      <span className={cn(
                        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium',
                        investment.contract.founderSigned && investment.contract.investorSigned
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      )}>
                        {investment.contract.founderSigned && investment.contract.investorSigned ? (
                          <><CheckCircle2 className="w-4 h-4" /> 合同已生效</>
                        ) : (
                          <><Clock className="w-4 h-4" /> 等待签署中</>
                        )}
                      </span>
                    </div>
                    
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="text-center mb-6">
                        <h4 className="text-xl font-bold text-slate-800">投资协议</h4>
                        <p className="text-sm text-slate-500 mt-1">
                          {investment.projectName} 项目投资协议
                        </p>
                        {investment.contract.signedAt && (
                          <p className="text-xs text-slate-400 mt-2">
                            生效时间：{format(new Date(investment.contract.signedAt), 'yyyy年MM月dd日 HH:mm')}
                          </p>
                        )}
                      </div>

                      <div className="space-y-4 text-sm text-slate-600">
                        <p>
                          <strong>甲方（投资方）：</strong>{investment.investorName}
                        </p>
                        <p>
                          <strong>乙方（创始方）：</strong>{investment.projectName}创始团队
                        </p>
                        <p>
                          <strong>投资金额：</strong>人民币 {investment.amount} 万元
                        </p>
                        <p>
                          <strong>股权比例：</strong>{investment.contract.equityRatio}%
                        </p>
                        <p>
                          <strong>董事会席位：</strong>{investment.contract.boardSeats} 个
                        </p>
                      </div>

                      <div className="mt-6 pt-6 border-t border-slate-200">
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {investment.contract.terms}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-8 mt-8">
                        <div className="text-center">
                          <div className={cn(
                            'h-24 border-2 border-dashed rounded-xl flex flex-col items-center justify-center mb-2',
                            investment.contract.founderSigned ? 'border-emerald-300 bg-emerald-50' : 'border-slate-300'
                          )}>
                            {investment.contract.founderSigned ? (
                              <div className="text-emerald-600">
                                <Check className="w-8 h-8 mx-auto" />
                                <p className="text-xs mt-1 font-medium">已签署</p>
                              </div>
                            ) : (
                              <span className="text-slate-400 text-sm">创始人签名</span>
                            )}
                          </div>
                          <p className="text-sm font-medium text-slate-700">创始人</p>
                          {(investment.contract.founderSignedAt || investment.contract.signedAt) && investment.contract.founderSigned && (
                            <p className="text-xs text-slate-500 mt-1">
                              签署于 {format(new Date(investment.contract.founderSignedAt || investment.contract.signedAt!), 'yyyy-MM-dd HH:mm')}
                            </p>
                          )}
                          {!investment.contract.founderSigned && (
                            <p className="text-xs text-amber-600 mt-1">等待创始人签署</p>
                          )}
                        </div>
                        <div className="text-center">
                          <div className={cn(
                            'h-24 border-2 border-dashed rounded-xl flex flex-col items-center justify-center mb-2',
                            investment.contract.investorSigned ? 'border-emerald-300 bg-emerald-50' : 'border-slate-300'
                          )}>
                            {investment.contract.investorSigned ? (
                              <div className="text-emerald-600">
                                <Check className="w-8 h-8 mx-auto" />
                                <p className="text-xs mt-1 font-medium">已签署</p>
                              </div>
                            ) : (
                              <span className="text-slate-400 text-sm">投资人签名</span>
                            )}
                          </div>
                          <p className="text-sm font-medium text-slate-700">投资人 · {investment.investorName}</p>
                          {(investment.contract.investorSignedAt || investment.contract.signedAt) && investment.contract.investorSigned && (
                            <p className="text-xs text-slate-500 mt-1">
                              签署于 {format(new Date(investment.contract.investorSignedAt || investment.contract.signedAt!), 'yyyy-MM-dd HH:mm')}
                            </p>
                          )}
                          {!investment.contract.investorSigned && (
                            <p className="text-xs text-amber-600 mt-1">等待投资人签署</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {investment.status === 'contract' && (
                      <div className="flex justify-end gap-3">
                        {!investment.contract.founderSigned && canSignAsFounder && (
                          <button
                            onClick={() => signContract(investment.id, 'founder')}
                            className="px-6 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary-500/25 transition-all"
                          >
                            创始人签署
                          </button>
                        )}
                        {!investment.contract.investorSigned && canSignAsInvestor && (
                          <button
                            onClick={() => signContract(investment.id, 'investor')}
                            className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all"
                          >
                            投资人签署
                          </button>
                        )}
                        {!investment.contract.founderSigned && !canSignAsFounder && currentUser?.role === 'founder' && (
                          <span className="text-sm text-slate-400 self-center">您不是该项目创始人，无法签署</span>
                        )}
                        {!investment.contract.investorSigned && !canSignAsInvestor && currentUser?.role === 'investor' && (
                          <span className="text-sm text-slate-400 self-center">您不是该笔投资的投资人，无法签署</span>
                        )}
                      </div>
                    )}

                    {investment.status === 'completed' && (
                      <div className="flex items-center justify-center gap-3 p-4 bg-emerald-50 rounded-xl">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        <p className="text-sm text-emerald-700 font-medium">
                          投资已完成 · 合同已生效 · 股权已登记至股东名册
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Investment;
