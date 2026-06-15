export type UserRole = 'founder' | 'mentor' | 'investor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  bio: string;
  fields: string[];
  rating: number;
  ratingCount: number;
  points: number;
  company?: string;
  position?: string;
  investmentFocus?: string[];
  caseCount?: number;
  totalInvestment?: number;
  verified: boolean;
  createdAt: string;
}

export type ProjectStage = 'idea' | 'prototype' | 'growth' | 'scale';
export type ProjectStatus = 'active' | 'funding' | 'closed';

export interface TeamMember {
  name: string;
  role: string;
  avatar: string;
  background: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  logo: string;
  coverImage: string;
  field: string;
  stage: ProjectStage;
  businessPlan: string;
  teamBackground: TeamMember[];
  fundingGoal: number;
  fundingRaised: number;
  status: ProjectStatus;
  founderId: string;
  founderName: string;
  mentorIds: string[];
  investorIds: string[];
  createdAt: string;
  tags: string[];
  views: number;
  likes: number;
}

export type MilestoneStatus = 'pending' | 'in_progress' | 'completed' | 'verified';

export interface Milestone {
  id: string;
  projectId: string;
  title: string;
  description: string;
  deadline: string;
  status: MilestoneStatus;
  evidence?: string;
  evidenceFiles?: string[];
  completedAt?: string;
  reward?: string;
  order: number;
}

export interface MatchCase {
  id: string;
  title: string;
  description: string;
  result: string;
  year: number;
}

export interface Match {
  id: string;
  projectId: string;
  targetId: string;
  targetType: 'mentor' | 'investor';
  matchScore: number;
  matchReasons: string[];
  historicalCases: MatchCase[];
  createdAt: string;
}

export type RoadshowStatus = 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
export type RoadshowLocationType = 'online' | 'offline';

export interface Roadshow {
  id: string;
  projectId: string;
  projectName: string;
  hostId: string;
  hostName: string;
  hostAvatar: string;
  guestId: string;
  guestName: string;
  guestAvatar: string;
  startTime: string;
  endTime: string;
  status: RoadshowStatus;
  location: string;
  locationType: RoadshowLocationType;
  hostRating?: number;
  hostComment?: string;
  guestRating?: number;
  guestComment?: string;
  reminderSent: boolean;
}

export type InvestmentStatus = 'intent' | 'term_sheet' | 'due_diligence' | 'contract' | 'completed';

export interface TermSheet {
  id: string;
  amount: number;
  equity: number;
  valuation: number;
  boardSeats: number;
  terms: string[];
  conditions: string[];
  founderConfirmed: boolean;
  investorConfirmed: boolean;
  createdAt: string;
}

export type DDTaskStatus = 'pending' | 'submitted' | 'approved' | 'overdue';

export interface DDTask {
  id: string;
  title: string;
  description: string;
  category: string;
  deadline: string;
  status: DDTaskStatus;
  submittedAt?: string;
  attachments?: string[];
}

export interface DueDiligence {
  id: string;
  tasks: DDTask[];
  startDate: string;
  endDate: string;
  status: 'pending' | 'in_progress' | 'completed';
}

export interface Contract {
  id: string;
  equityRatio: number;
  boardSeats: number;
  terms: string;
  founderSigned: boolean;
  investorSigned: boolean;
  founderSignedAt?: string;
  investorSignedAt?: string;
  signedAt?: string;
}

export type EquityChangeType = 'invest' | 'transfer' | 'option' | 'other';

export interface EquityChangeRecord {
  id: string;
  projectId: string;
  type: EquityChangeType;
  description: string;
  userId?: string;
  userName?: string;
  beforePercentage?: number;
  afterPercentage?: number;
  beforeShares?: number;
  afterShares?: number;
  investmentId?: string;
  investmentAmount?: number;
  changedAt: string;
}

export interface Investment {
  id: string;
  projectId: string;
  projectName: string;
  investorId: string;
  investorName: string;
  investorAvatar: string;
  amount: number;
  equity: number;
  status: InvestmentStatus;
  termSheet?: TermSheet;
  dueDiligence?: DueDiligence;
  contract?: Contract;
  createdAt: string;
}

export type ShareholderType = 'founder' | 'investor' | 'employee' | 'other';

export interface Shareholder {
  id: string;
  projectId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  shares: number;
  percentage: number;
  type: ShareholderType;
  investmentAmount?: number;
}

export type PostType = 'update' | 'question' | 'discussion';

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorRole: string;
  type: PostType;
  title: string;
  content: string;
  images?: string[];
  tags: string[];
  likes: number;
  comments: number;
  views: number;
  isLiked: boolean;
  createdAt: string;
  hotScore: number;
  projectId?: string;
  projectName?: string;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userRole: string;
  content: string;
  likes: number;
  isLiked: boolean;
  createdAt: string;
  replyTo?: string;
}

export type PointRecordType = 'earn' | 'spend';

export interface PointRecord {
  id: string;
  userId: string;
  points: number;
  type: PointRecordType;
  reason: string;
  source: string;
  createdAt: string;
}

export interface ExchangeItem {
  id: string;
  name: string;
  description: string;
  points: number;
  image: string;
  category: string;
  stock: number;
}

export interface ExchangeRecord {
  id: string;
  userId: string;
  itemId: string;
  itemName: string;
  points: number;
  status: 'pending' | 'approved' | 'completed';
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'system' | 'match' | 'roadshow' | 'investment' | 'community';
  title: string;
  content: string;
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface AdminStats {
  totalProjects: number;
  totalFunding: number;
  totalUsers: number;
  matchSuccessRate: number;
  roadshowCompletionRate: number;
  mentorActivity: number;
  newUsersThisMonth: number;
  newProjectsThisMonth: number;
  fundingThisMonth: number;
  projectsByField: { field: string; count: number }[];
  fundingTrend: { month: string; amount: number }[];
  userGrowth: { month: string; count: number }[];
  industryFunding: { industry: string; amount: number }[];
  conversionRates: { stage: string; rate: number }[];
}

export interface Prediction {
  hotTracks: { track: string; score: number; trend: 'up' | 'down' | 'stable' }[];
  suggestions: string[];
  nextQuarterForecast: number;
}

export interface MonthlyReport {
  month: string;
  totalProjects: number;
  totalFunding: number;
  conversionRate: number;
  satisfaction: number;
  fundingByIndustry: { industry: string; amount: number }[];
  newUsers: number;
  completedRoadshows: number;
}

export const STAGE_LABELS: Record<ProjectStage, string> = {
  idea: '创意阶段',
  prototype: '原型阶段',
  growth: '成长期',
  scale: '规模化',
};

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  active: '活跃',
  funding: '融资中',
  closed: '已关闭',
};

export const ROADSHOW_STATUS_LABELS: Record<RoadshowStatus, string> = {
  scheduled: '已预约',
  ongoing: '进行中',
  completed: '已完成',
  cancelled: '已取消',
};

export const INVESTMENT_STATUS_LABELS: Record<InvestmentStatus, string> = {
  intent: '意向阶段',
  term_sheet: '条款清单',
  due_diligence: '尽职调查',
  contract: '合同签署',
  completed: '投资完成',
};

export const MILESTONE_STATUS_LABELS: Record<MilestoneStatus, string> = {
  pending: '待开始',
  in_progress: '进行中',
  completed: '已完成',
  verified: '已确认',
};

export const FIELDS = [
  '人工智能',
  '区块链',
  '生物科技',
  '新能源',
  '企业服务',
  '消费零售',
  '教育培训',
  '医疗健康',
  '金融科技',
  '文化娱乐',
];

export const POST_TYPE_LABELS: Record<PostType, string> = {
  update: '项目动态',
  question: '导师问答',
  discussion: '行业讨论',
};
