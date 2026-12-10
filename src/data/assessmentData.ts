import { RoleId } from './platformData';

export type AssessmentStatus = '待评分' | '评分中' | '待审定' | '已发布' | '已归档';

export type AssessmentGrade = '优秀' | '合格' | '基本合格' | '不合格';

export type EvidenceAuditConclusion = '通过' | '补正后通过' | '不通过' | '待审核';

export type EvidenceItemStatus =
  | '未提交'
  | '已提交'
  | '审核通过'
  | '已退回'
  | '已补正'
  | '随测评延期'
  | '系统自动关联';

export const ASSESSMENT_STATUSES: AssessmentStatus[] = [
  '待评分',
  '评分中',
  '待审定',
  '已发布',
  '已归档',
];

export const ASSESSMENT_GRADES: AssessmentGrade[] = [
  '优秀',
  '合格',
  '基本合格',
  '不合格',
];

export const EVIDENCE_AUDIT_CONCLUSIONS: EvidenceAuditConclusion[] = [
  '通过',
  '补正后通过',
  '不通过',
];

export interface RuleStageItem {
  seq: number;
  stage: string;
  weightText: string;
  weightValue: number | null;
  scorerSubject: string;
  basisSource: string;
  scoringMethod: string;
  deadline: string;
}

export interface BonusDeductionRuleItem {
  id: string;
  seq: number;
  category: '正向' | '负向';
  itemTitle: string;
  scoreText: string;
  minScore: number;
  maxScore: number;
  defaultScore: number;
  basis: string;
  approverSubject: string;
}

export interface GradeRuleItem {
  grade: AssessmentGrade;
  scoreRange: string;
  minScore: number;
  quotaControl: string;
  conditionText: string;
  resultUsage: string;
}

export interface AssessmentRuleVersion {
  versionId: string;
  planName: string;
  versionCode: string;
  applicableYear: string;
  cycleType: '季度考核与年度考核' | '季度考核' | '年度考核';
  effectiveStart: string;
  effectiveEnd: string;
  updatedAt: string;
  updatedBy: string;
  quarterlyRules: RuleStageItem[];
  annualRules: RuleStageItem[];
  bonusRules: BonusDeductionRuleItem[];
  gradeRules: GradeRuleItem[];
}

export interface BatchStageDeadline {
  stageName: string;
  deadlineDate: string;
}

export interface AssessmentBatch {
  batchId: string;
  batchCode: string;
  batchName: string;
  cycleType: '季度考核' | '年度考核';
  ruleVersionId: string;
  ruleVersionCode: string;
  periodStart: string;
  periodEnd: string;
  participantScope: string;
  participantIds: string[];
  stageDeadlines: BatchStageDeadline[];
  status: AssessmentStatus;
  createdBy: string;
  createdAt: string;
  publicityStart?: string;
  publicityEnd?: string;
}

export interface ScoringIndicatorTemplate {
  indicatorId: string;
  seq: number;
  categoryName: string;
  categoryMax: number;
  indicatorName: string;
  maxScore: number;
  deductionRule: string;
  autoSourceType?: 'visit_coverage' | 'visit_norm' | 'special_visit' | 'issue_count' | 'issue_close';
  linkedEvidenceSeqs: number[];
}

export interface EvidenceChecklistTemplate {
  seq: number;
  dimension: string;
  materialName: string;
  formType: string;
  sourceChannel: string;
  providerSubject: string;
  requirement: string;
  reviewerSubject: string;
  scopeCycle: '季度' | '年度';
  isAutoLinked?: boolean;
  isDeferred?: boolean;
  autoLinkType?: 'visit_export' | 'coverage_stats' | 'issue_ledger' | 'issue_callback';
  isCoreRequired?: boolean;
}

export interface EvidenceItemAuditLog {
  logId: string;
  type: '核查意见' | '审核通过' | '退回补正' | '补正提交';
  content: string;
  actor: string;
  createdAt: string;
  fileName?: string;
}

export interface EvidenceSubmissionItem {
  submissionId: string;
  batchId: string;
  personId: string;
  personName: string;
  community: string;
  templateSeq: number;
  dimension: string;
  materialName: string;
  formType: string;
  sourceChannel: string;
  providerSubject: string;
  requirement: string;
  reviewerSubject: string;
  status: EvidenceItemStatus;
  fileName?: string;
  fileSize?: string;
  uploadedAt?: string;
  linkedRefId?: string;
  linkedSummary?: string;
  formalReview?: string;
  substantiveReview?: string;
  returnReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  auditLogs?: EvidenceItemAuditLog[];
}

export interface EvidenceAuditSummary {
  recordId: string;
  batchId: string;
  personId: string;
  personName: string;
  community: string;
  cycle: string;
  requiredCount: number;
  submittedCount: number;
  missingDesc: string;
  formalReview: string;
  substantiveReview: string;
  reviewer: string;
  reviewDate: string;
  conclusion: EvidenceAuditConclusion;
  failReason?: string;
  returnedMaterialNames?: string[];
}

export interface AppliedBonusDeduction {
  applyId: string;
  ruleId: string;
  category: '正向' | '负向';
  itemTitle: string;
  score: number;
  basisText: string;
  approverSubject: string;
  evidenceRef?: string;
  countedInQuarter?: string;
}

export interface AssessmentObjection {
  objectionId: string;
  submitterName: string;
  submittedAt: string;
  content: string;
  stepStatus: '社区初核' | '街道复核' | '区级裁定' | '已办结';
  communityNote?: string;
  streetNote?: string;
  districtRuling?: string;
  adjustedGrade?: AssessmentGrade;
  resolvedAt?: string;
}

export interface QuarterlyPersonScore {
  scoreId: string;
  batchId: string;
  batchCode: string;
  personId: string;
  street: string;
  community: string;
  personName: string;
  postCategory: string;
  streetIndicatorScores: Record<string, number>;
  communitySecretaryScores: Record<string, number>;
  communityDeputyScores: Record<string, number>;
  autoConfirmedIds: string[];
  streetScore: number | null;
  communityScore: number | null;
  residentSatisfaction: number | null;
  bonusList: AppliedBonusDeduction[];
  weightedScore: number | null;
  bonusPoints: number;
  deductionPoints: number;
  totalScore: number | null;
  grade: AssessmentGrade | null;
  status: AssessmentStatus;
  streetScorerRole?: RoleId;
  streetScorerName?: string;
  communityScorerRoles: RoleId[];
  approverName?: string;
  approvedAt?: string;
  returnReason?: string;
  objections: AssessmentObjection[];
}

export interface AnnualPersonAssessment {
  annualId: string;
  batchId: string;
  year: string;
  personId: string;
  street: string;
  community: string;
  personName: string;
  gender: string;
  birthDate: string;
  politicalStatus: string;
  education: string;
  workStartDate: string;
  currentPosition: string;
  tenureStartDate: string;
  contactGrid: string;
  phone: string;
  q1Score: number | null;
  q2Score: number | null;
  q3Score: number | null;
  q4Score: number | null;
  absentQuarters: string[];
  quarterAvgScore: number | null;
  leaderEvalScore: number | null;
  colleagueEvalScore: number | null;
  residentEvalScore: number | null;
  speechEvalTotal: number | null;
  residentSurveyAvg: number | null;
  annualBonusList: AppliedBonusDeduction[];
  annualBonusNet: number;
  annualTotalScore: number | null;
  grade: AssessmentGrade | null;
  status: AssessmentStatus;
  samePostRank?: string;
  resultUsage?: string;
  personalSummary: string;
  communityOpinion: string;
  streetOpinion: string;
  districtOpinion: string;
  personalSign: string;
  signDate: string;
  signedScanFile?: string;
  streetScorerRole?: RoleId;
  approverName?: string;
  approvedAt?: string;
  objections: AssessmentObjection[];
}

export interface HistoricalArchiveRow {
  archiveId: string;
  personId: string;
  idLast4: string;
  street: string;
  community: string;
  name: string;
  gender: string;
  birthDate: string;
  politicalStatus: string;
  education: string;
  currentPosition: string;
  postCategory: string;
  tenureStartDate: string;
  contactGrid: string;
  years: Record<string, AssessmentGrade | '—'>;
  excellentCount: number;
  note: string;
  majorDeeds: string;
  fillerName: string;
  reviewerName: string;
  fillDate: string;
}

export interface HistoricalDistributionRow {
  year: string;
  street: string;
  community: string;
  postFilter: string;
  participantCount: number;
  excellentCount: number;
  qualifiedCount: number;
  basicQualifiedCount: number;
  unqualifiedCount: number;
  avgScore: number;
  secretaryAvg: number;
  deputyAvg: number;
  committeeAvg: number;
  workerAvg: number;
  note: string;
}

export const INITIAL_QUARTERLY_RULES: RuleStageItem[] = [
  {
    seq: 1,
    stage: '街道考评',
    weightText: '20',
    weightValue: 20,
    scorerSubject: '街道党工委（办事处）相关科室',
    basisSource: '系统走访数据、日常督查记录、台账核查结果',
    scoringMethod: '按逐项打分表打分，多人评分的去掉最高分、最低分后取平均',
    deadline: '季度末月 15 日前',
  },
  {
    seq: 2,
    stage: '社区考评',
    weightText: '20',
    weightValue: 20,
    scorerSubject: '社区党组织、居民委员会',
    basisSource: '系统数据、社区例会记录、任务分派单',
    scoringMethod: '按逐项打分表打分，书记与分管副职分别评分后取平均',
    deadline: '季度末月 15 日前',
  },
  {
    seq: 3,
    stage: '居民满意度',
    weightText: '60',
    weightValue: 60,
    scorerSubject: '辖区居民（随机抽样）',
    basisSource: '系统推送问卷、电话回访、入户测评',
    scoringMethod: '按折算标准计算，每名对象有效样本不少于 20 户，不足的按实际户数计',
    deadline: '季度末月 18 日前',
  },
  {
    seq: 4,
    stage: '加减分',
    weightText: '—',
    weightValue: null,
    scorerSubject: '街道考核办',
    basisSource: '表彰文件、通报批评文件、投诉核实记录',
    scoringMethod: '按加减分清单累计，单季度加减分合计不超过±5 分',
    deadline: '季度末月 18 日前',
  },
  {
    seq: 5,
    stage: '综合得分与等次',
    weightText: '—',
    weightValue: null,
    scorerSubject: '系统自动计算',
    basisSource: '前三项得分与加减分',
    scoringMethod: '综合得分＝街道×20%＋社区×20%＋居民×60%＋加减分，按等次标准评定',
    deadline: '季度末月 20 日前',
  },
];

export const INITIAL_ANNUAL_RULES: RuleStageItem[] = [
  {
    seq: 1,
    stage: '季度考核平均分',
    weightText: '70',
    weightValue: 70,
    scorerSubject: '系统自动汇总',
    basisSource: '四个季度综合得分',
    scoringMethod: '取算术平均；因产假、病假等缺考的季度不计入，按实际参评季度平均',
    deadline: '次年 1 月 10 日前',
  },
  {
    seq: 2,
    stage: '年度述职测评',
    weightText: '30',
    weightValue: 30,
    scorerSubject: '街道领导班子、社区同事、居民代表',
    basisSource: '述职报告、测评票、全年工作纪实',
    scoringMethod: '按测评票折算百分制，三类测评主体权重为 5∶3∶2',
    deadline: '次年 1 月 15 日前',
  },
  {
    seq: 3,
    stage: '年度加减分',
    weightText: '—',
    weightValue: null,
    scorerSubject: '街道考核办',
    basisSource: '全年表彰、通报、投诉、督查记录',
    scoringMethod: '与季度加减分不重复计算，年度合计不超过±5 分',
    deadline: '次年 1 月 15 日前',
  },
  {
    seq: 4,
    stage: '年度综合得分',
    weightText: '—',
    weightValue: null,
    scorerSubject: '系统自动计算',
    basisSource: '前两项得分与年度加减分',
    scoringMethod: '年度得分＝季度平均×70%＋述职测评×30%＋年度加减分',
    deadline: '次年 1 月 18 日前',
  },
  {
    seq: 5,
    stage: '等次评定与公示',
    weightText: '—',
    weightValue: null,
    scorerSubject: '街道党工委会议',
    basisSource: '得分排序、比例控制、否决情形',
    scoringMethod: '按等次标准评定，公示 5 个工作日，公示无异议后归档',
    deadline: '次年 1 月 25 日前',
  },
];

export const INITIAL_BONUS_RULES: BonusDeductionRuleItem[] = [
  {
    id: 'BD01',
    seq: 1,
    category: '正向',
    itemTitle: '获党中央、国务院或国家部委表彰',
    scoreText: '+5',
    minScore: 5,
    maxScore: 5,
    defaultScore: 5,
    basis: '表彰文件',
    approverSubject: '街道考核办',
  },
  {
    id: 'BD02',
    seq: 2,
    category: '正向',
    itemTitle: '获省委省政府、市委市政府表彰',
    scoreText: '+3',
    minScore: 3,
    maxScore: 3,
    defaultScore: 3,
    basis: '表彰文件',
    approverSubject: '街道考核办',
  },
  {
    id: 'BD03',
    seq: 3,
    category: '正向',
    itemTitle: '获区委区政府、街道表彰',
    scoreText: '+2',
    minScore: 2,
    maxScore: 2,
    defaultScore: 2,
    basis: '表彰文件',
    approverSubject: '街道考核办',
  },
  {
    id: 'BD04',
    seq: 4,
    category: '正向',
    itemTitle: '工作经验被区级以上单位推广或媒体采用',
    scoreText: '+2',
    minScore: 2,
    maxScore: 2,
    defaultScore: 2,
    basis: '推广文件、采用证明',
    approverSubject: '街道考核办',
  },
  {
    id: 'BD05',
    seq: 5,
    category: '正向',
    itemTitle: '取得社会工作者职业资格证书',
    scoreText: '+1／+2／+3',
    minScore: 1,
    maxScore: 3,
    defaultScore: 2,
    basis: '证书',
    approverSubject: '街道考核办',
  },
  {
    id: 'BD06',
    seq: 6,
    category: '正向',
    itemTitle: '承担急难险重任务表现突出',
    scoreText: '+1～+3',
    minScore: 1,
    maxScore: 3,
    defaultScore: 2,
    basis: '任务分派单、街道认定意见',
    approverSubject: '街道党工委',
  },
  {
    id: 'BD07',
    seq: 7,
    category: '负向',
    itemTitle: '被区级以上单位通报批评',
    scoreText: '-3',
    minScore: -3,
    maxScore: -3,
    defaultScore: -3,
    basis: '通报文件',
    approverSubject: '街道考核办',
  },
  {
    id: 'BD08',
    seq: 8,
    category: '负向',
    itemTitle: '被街道通报批评、约谈提醒',
    scoreText: '-2',
    minScore: -2,
    maxScore: -2,
    defaultScore: -2,
    basis: '通报、约谈记录',
    approverSubject: '街道考核办',
  },
  {
    id: 'BD09',
    seq: 9,
    category: '负向',
    itemTitle: '居民有效投诉（经核实）',
    scoreText: '-1／件',
    minScore: -5,
    maxScore: -1,
    defaultScore: -1,
    basis: '投诉核实记录',
    approverSubject: '街道考核办',
  },
  {
    id: 'BD10',
    seq: 10,
    category: '负向',
    itemTitle: '走访记录弄虚作假',
    scoreText: '-5',
    minScore: -5,
    maxScore: -5,
    defaultScore: -5,
    basis: '系统比对、抽查认定',
    approverSubject: '街道党工委',
  },
  {
    id: 'BD11',
    seq: 11,
    category: '负向',
    itemTitle: '重点人员漏管失控',
    scoreText: '-5',
    minScore: -5,
    maxScore: -5,
    defaultScore: -5,
    basis: '公安、民政等部门通报',
    approverSubject: '街道党工委',
  },
  {
    id: 'BD12',
    seq: 12,
    category: '负向',
    itemTitle: '信息迟报、漏报、错报',
    scoreText: '-1～-3',
    minScore: -3,
    maxScore: -1,
    defaultScore: -1,
    basis: '报送记录、退回记录',
    approverSubject: '街道考核办',
  },
  {
    id: 'BD13',
    seq: 13,
    category: '负向',
    itemTitle: '违反工作纪律、群众纪律',
    scoreText: '-2～-5',
    minScore: -5,
    maxScore: -2,
    defaultScore: -2,
    basis: '督查记录、处理决定',
    approverSubject: '街道党工委',
  },
];

export const INITIAL_GRADE_RULES: GradeRuleItem[] = [
  {
    grade: '优秀',
    scoreRange: '90 分及以上',
    minScore: 90,
    quotaControl: '不超过参评人数的 20%',
    conditionText: '得分排名靠前，季度考核中至少 2 次优秀，无否决情形',
    resultUsage: '绩效报酬上浮；优先推荐评优评先、后备干部；优先安排培训和疗休养',
  },
  {
    grade: '合格',
    scoreRange: '80—89 分',
    minScore: 80,
    quotaControl: '不设比例',
    conditionText: '完成岗位职责，无否决情形',
    resultUsage: '按标准发放绩效报酬；正常参加评优评先',
  },
  {
    grade: '基本合格',
    scoreRange: '70—79 分',
    minScore: 70,
    quotaControl: '不设比例',
    conditionText: '基本完成岗位职责，存在明显短板',
    resultUsage: '绩效报酬按 80%发放；由社区党组织谈话提醒，限期制定改进计划',
  },
  {
    grade: '不合格',
    scoreRange: '70 分以下',
    minScore: 0,
    quotaControl: '不设比例',
    conditionText: '未完成岗位职责，或有否决情形',
    resultUsage: '绩效报酬按 50%发放或不予发放；调整岗位、待岗培训；连续两年不合格的按程序解聘',
  },
];

export const STREET_SCORE_INDICATORS: ScoringIndicatorTemplate[] = [
  {
    indicatorId: 'ST01',
    seq: 1,
    categoryName: '政治素质与纪律作风',
    categoryMax: 20,
    indicatorName: '政治理论学习、参加组织生活',
    maxScore: 6,
    deductionRule: '无故缺席 1 次扣 2 分；学习记录不规范每次扣 1 分',
    linkedEvidenceSeqs: [1, 2],
  },
  {
    indicatorId: 'ST02',
    seq: 2,
    categoryName: '政治素质与纪律作风',
    categoryMax: 20,
    indicatorName: '遵守工作纪律和廉洁自律',
    maxScore: 7,
    deductionRule: '迟到早退 1 次扣 1 分；被提醒谈话 1 次扣 3 分',
    linkedEvidenceSeqs: [1],
  },
  {
    indicatorId: 'ST03',
    seq: 3,
    categoryName: '政治素质与纪律作风',
    categoryMax: 20,
    indicatorName: '服从街道统一调度、重大任务响应',
    maxScore: 7,
    deductionRule: '无故不服从调度 1 次扣 3 分；重大任务缺位 1 次扣 2 分',
    linkedEvidenceSeqs: [12],
  },
  {
    indicatorId: 'ST04',
    seq: 4,
    categoryName: '履职尽责',
    categoryMax: 25,
    indicatorName: '岗位职责完成情况',
    maxScore: 9,
    deductionRule: '未按期完成 1 项扣 2 分；造成返工的加倍扣分',
    linkedEvidenceSeqs: [3],
  },
  {
    indicatorId: 'ST05',
    seq: 5,
    categoryName: '履职尽责',
    categoryMax: 25,
    indicatorName: '基础信息采集与更新（人房关联准确率）',
    maxScore: 8,
    deductionRule: '抽查准确率每低于 95%一个百分点扣 0.5 分',
    linkedEvidenceSeqs: [3, 4],
  },
  {
    indicatorId: 'ST06',
    seq: 6,
    categoryName: '履职尽责',
    categoryMax: 25,
    indicatorName: '台账、报表、信息报送质量与时效',
    maxScore: 8,
    deductionRule: '迟报 1 次扣 1 分；错报 1 次扣 2 分',
    linkedEvidenceSeqs: [4],
  },
  {
    indicatorId: 'ST07',
    seq: 7,
    categoryName: '走访质效',
    categoryMax: 25,
    indicatorName: '走访覆盖率（半年全覆盖进度）',
    maxScore: 10,
    deductionRule: '按时序进度每低 5 个百分点扣 1 分',
    autoSourceType: 'visit_coverage',
    linkedEvidenceSeqs: [5, 7],
  },
  {
    indicatorId: 'ST08',
    seq: 8,
    categoryName: '走访质效',
    categoryMax: 25,
    indicatorName: '走访记录规范性与真实性',
    maxScore: 8,
    deductionRule: '要素缺项每条扣 0.5 分；无定位或照片每条扣 1 分；发现造假本项不得分',
    autoSourceType: 'visit_norm',
    linkedEvidenceSeqs: [5, 6],
  },
  {
    indicatorId: 'ST09',
    seq: 9,
    categoryName: '走访质效',
    categoryMax: 25,
    indicatorName: '重点人群走访频次与记录',
    maxScore: 7,
    deductionRule: '月度未走访 1 户扣 1 分；记录与实际不符 1 户扣 2 分',
    autoSourceType: 'special_visit',
    linkedEvidenceSeqs: [5],
  },
  {
    indicatorId: 'ST10',
    seq: 10,
    categoryName: '问题发现与处置',
    categoryMax: 15,
    indicatorName: '主动发现问题数量与质量',
    maxScore: 6,
    deductionRule: '月度有效问题数低于基准，每少 1 条扣 0.5 分',
    autoSourceType: 'issue_count',
    linkedEvidenceSeqs: [8],
  },
  {
    indicatorId: 'ST11',
    seq: 11,
    categoryName: '问题发现与处置',
    categoryMax: 15,
    indicatorName: '处置闭环率与时限',
    maxScore: 6,
    deductionRule: '超期未办结 1 件扣 1 分',
    autoSourceType: 'issue_close',
    linkedEvidenceSeqs: [8, 9],
  },
  {
    indicatorId: 'ST12',
    seq: 12,
    categoryName: '问题发现与处置',
    categoryMax: 15,
    indicatorName: '上报协同与跟踪反馈',
    maxScore: 3,
    deductionRule: '应报未报 1 件扣 1 分',
    linkedEvidenceSeqs: [8, 9],
  },
  {
    indicatorId: 'ST13',
    seq: 13,
    categoryName: '群众工作与协同',
    categoryMax: 15,
    indicatorName: '居民诉求响应',
    maxScore: 6,
    deductionRule: '超时响应 1 件扣 1 分',
    linkedEvidenceSeqs: [11],
  },
  {
    indicatorId: 'ST14',
    seq: 14,
    categoryName: '群众工作与协同',
    categoryMax: 15,
    indicatorName: '矛盾纠纷排查化解配合',
    maxScore: 5,
    deductionRule: '未按要求到场 1 次扣 2 分',
    linkedEvidenceSeqs: [11],
  },
  {
    indicatorId: 'ST15',
    seq: 15,
    categoryName: '群众工作与协同',
    categoryMax: 15,
    indicatorName: '团队协作、跨网格支援',
    maxScore: 4,
    deductionRule: '拒绝支援 1 次扣 2 分',
    linkedEvidenceSeqs: [12],
  },
];

export const COMMUNITY_SCORE_INDICATORS: ScoringIndicatorTemplate[] = [
  {
    indicatorId: 'CM01',
    seq: 1,
    categoryName: '日常管理',
    categoryMax: 15,
    indicatorName: '在岗履职（以工作轨迹为准，不强制打卡）',
    maxScore: 6,
    deductionRule: '轨迹缺失 1 个工作日扣 1 分',
    linkedEvidenceSeqs: [5],
  },
  {
    indicatorId: 'CM02',
    seq: 2,
    categoryName: '日常管理',
    categoryMax: 15,
    indicatorName: '请销假、值班值守',
    maxScore: 4,
    deductionRule: '未履行请假手续 1 次扣 2 分；值班脱岗 1 次扣 2 分',
    linkedEvidenceSeqs: [3],
  },
  {
    indicatorId: 'CM03',
    seq: 3,
    categoryName: '日常管理',
    categoryMax: 15,
    indicatorName: '参加社区例会、学习培训',
    maxScore: 5,
    deductionRule: '缺席 1 次扣 1 分',
    linkedEvidenceSeqs: [1, 2],
  },
  {
    indicatorId: 'CM04',
    seq: 4,
    categoryName: '网格基础工作',
    categoryMax: 20,
    indicatorName: '人房信息维护（新增、变更、注销）',
    maxScore: 8,
    deductionRule: '抽查差错 1 条扣 0.5 分',
    linkedEvidenceSeqs: [3, 4],
  },
  {
    indicatorId: 'CM05',
    seq: 5,
    categoryName: '网格基础工作',
    categoryMax: 20,
    indicatorName: '网格台账、网格日记',
    maxScore: 6,
    deductionRule: '缺记 1 天扣 0.5 分',
    linkedEvidenceSeqs: [6],
  },
  {
    indicatorId: 'CM06',
    seq: 6,
    categoryName: '网格基础工作',
    categoryMax: 20,
    indicatorName: '特殊人群动态管理',
    maxScore: 6,
    deductionRule: '台账与系统不一致 1 人扣 1 分',
    autoSourceType: 'special_visit',
    linkedEvidenceSeqs: [5],
  },
  {
    indicatorId: 'CM07',
    seq: 7,
    categoryName: '走访任务',
    categoryMax: 25,
    indicatorName: '走访计划完成率',
    maxScore: 10,
    deductionRule: '每低 5 个百分点扣 1 分',
    autoSourceType: 'visit_coverage',
    linkedEvidenceSeqs: [5, 7],
  },
  {
    indicatorId: 'CM08',
    seq: 8,
    categoryName: '走访任务',
    categoryMax: 25,
    indicatorName: '走访记录完整率',
    maxScore: 8,
    deductionRule: '每低 5 个百分点扣 1 分',
    autoSourceType: 'visit_norm',
    linkedEvidenceSeqs: [5, 6],
  },
  {
    indicatorId: 'CM09',
    seq: 9,
    categoryName: '走访任务',
    categoryMax: 25,
    indicatorName: '居民知晓率、见面率',
    maxScore: 7,
    deductionRule: '抽查每低 5 个百分点扣 1 分',
    linkedEvidenceSeqs: [5, 6],
  },
  {
    indicatorId: 'CM10',
    seq: 10,
    categoryName: '问题处置',
    categoryMax: 20,
    indicatorName: '社区自办事项办结率',
    maxScore: 8,
    deductionRule: '每低 5 个百分点扣 1 分',
    autoSourceType: 'issue_close',
    linkedEvidenceSeqs: [8],
  },
  {
    indicatorId: 'CM11',
    seq: 11,
    categoryName: '问题处置',
    categoryMax: 20,
    indicatorName: '上报事项跟踪反馈',
    maxScore: 6,
    deductionRule: '未反馈 1 件扣 1 分',
    linkedEvidenceSeqs: [8, 9],
  },
  {
    indicatorId: 'CM12',
    seq: 12,
    categoryName: '问题处置',
    categoryMax: 20,
    indicatorName: '回访与满意度',
    maxScore: 6,
    deductionRule: '未回访 1 件扣 1 分；回访不满意 1 件扣 1 分',
    linkedEvidenceSeqs: [9],
  },
  {
    indicatorId: 'CM13',
    seq: 13,
    categoryName: '协作与专项任务',
    categoryMax: 20,
    indicatorName: '社区中心工作、专项任务',
    maxScore: 8,
    deductionRule: '未按要求完成 1 项扣 2 分',
    linkedEvidenceSeqs: [12],
  },
  {
    indicatorId: 'CM14',
    seq: 14,
    categoryName: '协作与专项任务',
    categoryMax: 20,
    indicatorName: '与社区民警、物业、业委会、社会组织协同',
    maxScore: 6,
    deductionRule: '配合不到位 1 次扣 2 分',
    linkedEvidenceSeqs: [11, 12],
  },
  {
    indicatorId: 'CM15',
    seq: 15,
    categoryName: '协作与专项任务',
    categoryMax: 20,
    indicatorName: '材料报送与数据填报',
    maxScore: 6,
    deductionRule: '迟报 1 次扣 1 分；错报 1 次扣 2 分',
    linkedEvidenceSeqs: [4],
  },
];

export const EVIDENCE_CHECKLIST_TEMPLATES: EvidenceChecklistTemplate[] = [
  {
    seq: 1,
    dimension: '政治素质与纪律作风',
    materialName: '组织生活签到表、主题党日记录',
    formType: '系统导出／扫描件',
    sourceChannel: '党建系统',
    providerSubject: '本人',
    requirement: '按季度归档，合并为一个 PDF',
    reviewerSubject: '社区书记',
    scopeCycle: '季度',
    isCoreRequired: true,
  },
  {
    seq: 2,
    dimension: '政治素质与纪律作风',
    materialName: '学习笔记、心得体会',
    formType: '照片／扫描件',
    sourceChannel: '本人提交',
    providerSubject: '本人',
    requirement: '每季度不少于 1 篇',
    reviewerSubject: '社区副书记',
    scopeCycle: '季度',
    isCoreRequired: true,
  },
  {
    seq: 3,
    dimension: '履职尽责',
    materialName: '岗位职责清单、月度工作计划与总结',
    formType: 'PDF',
    sourceChannel: '社区',
    providerSubject: '本人',
    requirement: '本人签字确认',
    reviewerSubject: '社区书记',
    scopeCycle: '季度',
    isCoreRequired: true,
  },
  {
    seq: 4,
    dimension: '履职尽责',
    materialName: '报表报送回执、信息采用通知',
    formType: '截图／扫描件',
    sourceChannel: '街道各科室',
    providerSubject: '本人',
    requirement: '注明报送时间',
    reviewerSubject: '街道联系科室',
    scopeCycle: '季度',
    isCoreRequired: true,
  },
  {
    seq: 5,
    dimension: '走访质效',
    materialName: '走访记录导出表（含定位、照片、居民确认）',
    formType: '系统导出 XLSX／PDF',
    sourceChannel: '考核系统',
    providerSubject: '系统自动',
    requirement: '按网格、按月导出',
    reviewerSubject: '街道考核办',
    scopeCycle: '季度',
    isAutoLinked: true,
    autoLinkType: 'visit_export',
    isCoreRequired: true,
  },
  {
    seq: 6,
    dimension: '走访质效',
    materialName: '走访登记台账（签字版）',
    formType: 'PDF',
    sourceChannel: '社区',
    providerSubject: '本人',
    requirement: '与系统数据核对一致',
    reviewerSubject: '社区书记',
    scopeCycle: '季度',
    isCoreRequired: true,
  },
  {
    seq: 7,
    dimension: '走访质效',
    materialName: '覆盖率统计截图',
    formType: '截图',
    sourceChannel: '考核系统',
    providerSubject: '系统自动',
    requirement: '注明统计时点',
    reviewerSubject: '街道考核办',
    scopeCycle: '季度',
    isAutoLinked: true,
    autoLinkType: 'coverage_stats',
    isCoreRequired: true,
  },
  {
    seq: 8,
    dimension: '问题处置',
    materialName: '问题处置台账、转办单、办结回复',
    formType: 'PDF',
    sourceChannel: '考核系统／街道',
    providerSubject: '承办人',
    requirement: '一案一档',
    reviewerSubject: '街道考核办',
    scopeCycle: '季度',
    isAutoLinked: true,
    autoLinkType: 'issue_ledger',
    isCoreRequired: true,
  },
  {
    seq: 9,
    dimension: '问题处置',
    materialName: '回访记录、群众评价',
    formType: '系统记录',
    sourceChannel: '考核系统',
    providerSubject: '承办人',
    requirement: '办结后 5 个工作日内',
    reviewerSubject: '社区书记',
    scopeCycle: '季度',
    isAutoLinked: true,
    autoLinkType: 'issue_callback',
  },
  {
    seq: 10,
    dimension: '群众工作',
    materialName: '居民满意度测评问卷及汇总表',
    formType: '系统导出／扫描件',
    sourceChannel: '考核系统',
    providerSubject: '社区',
    requirement: '原始问卷留存备查',
    reviewerSubject: '街道考核办',
    scopeCycle: '季度',
    isDeferred: true,
  },
  {
    seq: 11,
    dimension: '群众工作',
    materialName: '诉求办理记录、表扬信（如有）',
    formType: '照片／扫描件',
    sourceChannel: '12345 平台／社区',
    providerSubject: '本人',
    requirement: '隐去居民个人信息',
    reviewerSubject: '社区书记',
    scopeCycle: '季度',
  },
  {
    seq: 12,
    dimension: '重点任务',
    materialName: '专项工作方案、任务分派单、完成情况通报',
    formType: 'PDF',
    sourceChannel: '街道',
    providerSubject: '本人',
    requirement: '一项一档',
    reviewerSubject: '街道联系科室',
    scopeCycle: '季度',
  },
  {
    seq: 13,
    dimension: '加减分',
    materialName: '表彰文件、通报批评文件、媒体采用证明、职业资格证书',
    formType: '扫描件',
    sourceChannel: '发文单位',
    providerSubject: '本人',
    requirement: '原件核验后归档',
    reviewerSubject: '街道考核办',
    scopeCycle: '季度',
  },
  {
    seq: 14,
    dimension: '年度考核',
    materialName: '个人年度总结、述职报告、测评表、考核登记表',
    formType: 'PDF／纸质',
    sourceChannel: '本人／街道',
    providerSubject: '本人',
    requirement: '签字盖章齐全',
    reviewerSubject: '街道党工委',
    scopeCycle: '年度',
  },
];

export const INITIAL_RULE_VERSIONS: AssessmentRuleVersion[] = [
  {
    versionId: 'RV-1.0',
    planName: '江岸区社区工作者考核评价方案',
    versionCode: 'V1.0',
    applicableYear: '2026',
    cycleType: '季度考核与年度考核',
    effectiveStart: '2026-01-01',
    effectiveEnd: '2026-12-31',
    updatedAt: '2025-12-20',
    updatedBy: '区级管理员',
    quarterlyRules: INITIAL_QUARTERLY_RULES,
    annualRules: INITIAL_ANNUAL_RULES,
    bonusRules: INITIAL_BONUS_RULES,
    gradeRules: INITIAL_GRADE_RULES,
  },
];

export const INITIAL_ASSESSMENT_BATCHES: AssessmentBatch[] = [
  {
    batchId: 'B-2026Q1',
    batchCode: '2026Q1',
    batchName: '2026年第一季度社区工作者考核',
    cycleType: '季度考核',
    ruleVersionId: 'RV-1.0',
    ruleVersionCode: 'V1.0',
    periodStart: '2026-01-01',
    periodEnd: '2026-03-31',
    participantScope: '全区在岗社区工作者（含××街道、××二街道共 6 人）',
    participantIds: ['P001', 'P002', 'P003', 'P004', 'P005', 'P006'],
    stageDeadlines: [
      { stageName: '佐证材料报送', deadlineDate: '2026-04-05' },
      { stageName: '佐证材料审核', deadlineDate: '2026-04-10' },
      { stageName: '街道与社区考评', deadlineDate: '2026-04-15' },
      { stageName: '结果审定与公示', deadlineDate: '2026-04-25' },
    ],
    status: '评分中',
    createdBy: '区级管理员',
    createdAt: '2026-03-25',
    publicityStart: '2026-04-20',
    publicityEnd: '2026-04-26',
  },
  {
    batchId: 'B-2026Q2',
    batchCode: '2026Q2',
    batchName: '2026年第二季度社区工作者考核',
    cycleType: '季度考核',
    ruleVersionId: 'RV-1.0',
    ruleVersionCode: 'V1.0',
    periodStart: '2026-04-01',
    periodEnd: '2026-06-30',
    participantScope: '全区在岗社区工作者（含××街道、××二街道共 6 人）',
    participantIds: ['P001', 'P002', 'P003', 'P004', 'P005', 'P006'],
    stageDeadlines: [
      { stageName: '佐证材料报送', deadlineDate: '2026-07-05' },
      { stageName: '佐证材料审核', deadlineDate: '2026-07-10' },
      { stageName: '街道与社区考评', deadlineDate: '2026-07-15' },
      { stageName: '结果审定与公示', deadlineDate: '2026-07-25' },
    ],
    status: '待评分',
    createdBy: '区级管理员',
    createdAt: '2026-06-20',
  },
  {
    batchId: 'B-2026Y',
    batchCode: '2026Y',
    batchName: '2026年度社区工作者综合考核',
    cycleType: '年度考核',
    ruleVersionId: 'RV-1.0',
    ruleVersionCode: 'V1.0',
    periodStart: '2026-01-01',
    periodEnd: '2026-12-31',
    participantScope: '全区在岗社区工作者（含××街道、××二街道共 6 人）',
    participantIds: ['P001', 'P002', 'P003', 'P004', 'P005', 'P006'],
    stageDeadlines: [
      { stageName: '季度考核平均分汇总', deadlineDate: '2027-01-10' },
      { stageName: '年度述职测评与加减分', deadlineDate: '2027-01-15' },
      { stageName: '年度综合得分核算', deadlineDate: '2027-01-18' },
      { stageName: '等次评定与公示归档', deadlineDate: '2027-01-25' },
    ],
    status: '评分中',
    createdBy: '区级管理员',
    createdAt: '2026-12-01',
  },
  {
    batchId: 'B-2025Y',
    batchCode: '2025Y',
    batchName: '2025年度社区工作者综合考核',
    cycleType: '年度考核',
    ruleVersionId: 'RV-1.0',
    ruleVersionCode: 'V1.0',
    periodStart: '2025-01-01',
    periodEnd: '2025-12-31',
    participantScope: '全区在岗社区工作者（含××街道、××二街道共 6 人）',
    participantIds: ['P001', 'P002', 'P003', 'P004', 'P005', 'P006'],
    stageDeadlines: [
      { stageName: '季度考核平均分汇总', deadlineDate: '2026-01-10' },
      { stageName: '年度述职测评与加减分', deadlineDate: '2026-01-15' },
      { stageName: '年度综合得分核算', deadlineDate: '2026-01-18' },
      { stageName: '等次评定与公示归档', deadlineDate: '2026-01-25' },
    ],
    status: '已归档',
    createdBy: '区级管理员',
    createdAt: '2025-12-20',
    publicityStart: '2026-01-19',
    publicityEnd: '2026-01-25',
  },
];

function buildDefaultEvidenceItemsForPerson(
  batchId: string,
  personId: string,
  personName: string,
  community: string,
  cycleType: '季度考核' | '年度考核',
  overrides: Record<number, Partial<EvidenceSubmissionItem>> = {}
): EvidenceSubmissionItem[] {
  const templates = EVIDENCE_CHECKLIST_TEMPLATES.filter((t) =>
    cycleType === '年度考核' ? t.scopeCycle === '年度' : t.scopeCycle === '季度'
  );
  return templates.map((tpl) => {
    let defaultStatus: EvidenceItemStatus = '未提交';
    let fileName: string | undefined;
    let fileSize: string | undefined;
    let uploadedAt: string | undefined;
    let linkedRefId: string | undefined;
    let linkedSummary: string | undefined;

    if (tpl.isDeferred) {
      defaultStatus = '随测评延期';
    } else if (tpl.isAutoLinked) {
      defaultStatus = '系统自动关联';
      uploadedAt = '2026-04-02';
      if (tpl.autoLinkType === 'visit_export') {
        linkedRefId = 'T001';
        linkedSummary = '系统已自动同步已确认入户/电话走访记录及水印定位照片';
      } else if (tpl.autoLinkType === 'coverage_stats') {
        linkedRefId = 'COVERAGE-202612';
        linkedSummary = '系统已自动生成本网格走访覆盖率统计报表';
      } else if (tpl.autoLinkType === 'issue_ledger') {
        linkedRefId = 'WT20261205001';
        linkedSummary = '关联走访发现问题台账：楼道堆放杂物、消防通道被占用（已办结）';
      } else if (tpl.autoLinkType === 'issue_callback') {
        linkedRefId = 'WT20261205001';
        linkedSummary = '关联问题办结后 5 个工作日内群众回访与满意度记录';
      }
    }

    const patch = overrides[tpl.seq] ?? {};
    return {
      submissionId: `SUB-${batchId}-${personId}-${tpl.seq}`,
      batchId,
      personId,
      personName,
      community,
      templateSeq: tpl.seq,
      dimension: tpl.dimension,
      materialName: tpl.materialName,
      formType: tpl.formType,
      sourceChannel: tpl.sourceChannel,
      providerSubject: tpl.providerSubject,
      requirement: tpl.requirement,
      reviewerSubject: tpl.reviewerSubject,
      status: patch.status ?? defaultStatus,
      fileName: patch.fileName ?? fileName,
      fileSize: patch.fileSize ?? fileSize,
      uploadedAt: patch.uploadedAt ?? uploadedAt,
      linkedRefId: patch.linkedRefId ?? linkedRefId,
      linkedSummary: patch.linkedSummary ?? linkedSummary,
      formalReview: patch.formalReview,
      substantiveReview: patch.substantiveReview,
      returnReason: patch.returnReason,
      reviewedBy: patch.reviewedBy,
      reviewedAt: patch.reviewedAt,
      auditLogs: patch.auditLogs ?? [],
    };
  });
}

export const INITIAL_EVIDENCE_SUBMISSIONS: EvidenceSubmissionItem[] = [
  ...buildDefaultEvidenceItemsForPerson('B-2026Q1', 'P001', '张××', '××社区', '季度考核', {
    1: {
      status: '审核通过',
      fileName: '张××_2026Q1_组织生活签到与主题党日记录.pdf',
      fileSize: '1.8 MB',
      uploadedAt: '2026-04-03',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-04-08',
    },
    2: {
      status: '审核通过',
      fileName: '张××_2026Q1_学习笔记与心得体会.pdf',
      fileSize: '2.4 MB',
      uploadedAt: '2026-04-03',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-04-08',
    },
    3: {
      status: '审核通过',
      fileName: '张××_2026Q1_岗位职责清单及月度工作总结.pdf',
      fileSize: '1.2 MB',
      uploadedAt: '2026-04-04',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-04-08',
    },
    4: {
      status: '审核通过',
      fileName: '张××_2026Q1_报表报送回执汇编.pdf',
      fileSize: '960 KB',
      uploadedAt: '2026-04-04',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-04-08',
    },
    6: {
      status: '审核通过',
      fileName: '张××_2026Q1_走访登记台账签字版.pdf',
      fileSize: '3.1 MB',
      uploadedAt: '2026-04-05',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-04-08',
    },
    8: {
      status: '审核通过',
      fileName: 'WT20261205001_问题处置转办与办结档.pdf',
      fileSize: '1.5 MB',
      uploadedAt: '2026-04-05',
      linkedRefId: 'WT20261205001',
      linkedSummary: '问题台账 WT20261205001：楼道堆放杂物、消防通道被占用（已办结）',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-04-08',
    },
    9: {
      linkedRefId: 'WT20261204001',
      linkedSummary: '回访记录 WT20261204001：入户回访（满意）',
    },
    13: {
      status: '审核通过',
      fileName: '区委区政府先进网格员表彰文件.pdf',
      fileSize: '1.1 MB',
      uploadedAt: '2026-04-05',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-04-08',
    },
  }),
  ...buildDefaultEvidenceItemsForPerson('B-2026Q1', 'P002', '王××', '××社区', '季度考核', {
    1: {
      status: '审核通过',
      fileName: '王××_2026Q1_组织生活签到表.pdf',
      fileSize: '1.4 MB',
      uploadedAt: '2026-04-03',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-04-08',
    },
    2: {
      status: '审核通过',
      fileName: '王××_2026Q1_学习心得.pdf',
      fileSize: '1.6 MB',
      uploadedAt: '2026-04-03',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-04-08',
    },
    3: {
      status: '审核通过',
      fileName: '王××_2026Q1_履职工作总结.pdf',
      fileSize: '1.1 MB',
      uploadedAt: '2026-04-04',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-04-08',
    },
    6: {
      status: '已补正',
      fileName: '王××_2026Q1_走访签字台账补正版.pdf',
      fileSize: '2.2 MB',
      uploadedAt: '2026-04-07',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-04-08',
      auditLogs: [
        {
          logId: 'AL-P002-6-1',
          type: '退回补正',
          content: '第3页缺少居民签字及核对日期',
          actor: '社区书记',
          createdAt: '2026-04-06',
        },
        {
          logId: 'AL-P002-6-2',
          type: '补正提交',
          content: '已补正上传：王××_2026Q1_走访签字台账补正版.pdf',
          actor: '王××',
          createdAt: '2026-04-07',
          fileName: '王××_2026Q1_走访签字台账补正版.pdf',
        },
        {
          logId: 'AL-P002-6-3',
          type: '核查意见',
          content: '复审已补齐签字及日期，与系统台账一致',
          actor: '李××',
          createdAt: '2026-04-08',
        },
      ],
    },
    7: {
      status: '未提交',
      linkedRefId: undefined,
      linkedSummary: undefined,
      uploadedAt: undefined,
    },
    8: {
      linkedRefId: 'WT20261206002',
      linkedSummary: '问题台账 WT20261206002：特殊人员连续两日未接听随访电话（处置中）',
    },
    9: {
      status: '未提交',
      linkedRefId: undefined,
      linkedSummary: undefined,
      uploadedAt: undefined,
    },
    13: {
      status: '审核通过',
      fileName: '王××_2026Q1_月度专项报表迟报通报批评文件.pdf',
      fileSize: '840 KB',
      uploadedAt: '2026-04-06',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-04-08',
    },
  }),
  ...buildDefaultEvidenceItemsForPerson('B-2026Q1', 'P004', '陈××', '××社区', '季度考核', {
    1: {
      status: '审核通过',
      fileName: '陈××_2026Q1_组织生活签到表.pdf',
      fileSize: '1.3 MB',
      uploadedAt: '2026-04-03',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-04-07',
    },
    2: {
      status: '审核通过',
      fileName: '陈××_2026Q1_学习笔记.pdf',
      fileSize: '1.9 MB',
      uploadedAt: '2026-04-03',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-04-07',
    },
    3: {
      status: '审核通过',
      fileName: '陈××_2026Q1_岗位职责及工作总结.pdf',
      fileSize: '1.2 MB',
      uploadedAt: '2026-04-04',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-04-07',
    },
    4: {
      status: '已退回',
      fileName: '陈××_报表截图.png',
      fileSize: '420 KB',
      uploadedAt: '2026-04-04',
      formalReview: '不规范',
      substantiveReview: '待补充',
      returnReason: '报表回执未注明报送时间及街道签收科室，请补正后重新提交',
      reviewedBy: '李××',
      reviewedAt: '2026-04-07',
      auditLogs: [
        {
          logId: 'AL-P004-4-1',
          type: '退回补正',
          content: '报表回执未注明报送时间及街道签收科室，请补正后重新提交',
          actor: '李××',
          createdAt: '2026-04-07',
        },
      ],
    },
    6: {
      status: '已提交',
      fileName: '陈××_2026Q1_走访登记台账签字版.pdf',
      fileSize: '2.0 MB',
      uploadedAt: '2026-04-06',
    },
    8: {
      linkedRefId: 'WT20261205002',
      linkedSummary: '问题台账 WT20261205002：申请寒假社区公益托管班名额（处置中）',
    },
    9: {
      status: '未提交',
      linkedRefId: undefined,
      linkedSummary: undefined,
      uploadedAt: undefined,
    },
  }),
  ...buildDefaultEvidenceItemsForPerson('B-2026Q2', 'P001', '张××', '××社区', '季度考核', {
    1: {
      status: '审核通过',
      fileName: '张××_2026Q2_组织生活签到与主题党日记录.pdf',
      fileSize: '1.7 MB',
      uploadedAt: '2026-06-22',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '李××',
      reviewedAt: '2026-06-25',
    },
    2: {
      status: '已提交',
      fileName: '张××_2026Q2_学习笔记照片.pdf',
      fileSize: '2.1 MB',
      uploadedAt: '2026-06-26',
    },
    3: {
      status: '已提交',
      fileName: '张××_2026Q2_月度工作计划与总结.pdf',
      fileSize: '1.3 MB',
      uploadedAt: '2026-06-26',
    },
    9: {
      linkedRefId: 'WT20261204001',
      linkedSummary: '回访记录 WT20261204001：入户回访（满意）',
    },
  }),
  ...buildDefaultEvidenceItemsForPerson('B-2026Y', 'P001', '张××', '××社区', '年度考核', {
    14: {
      status: '已提交',
      fileName: '张××_2026年度个人总结与述职报告.pdf',
      fileSize: '2.6 MB',
      uploadedAt: '2026-12-20',
    },
  }),
  ...buildDefaultEvidenceItemsForPerson('B-2026Y', 'P002', '王××', '××社区', '年度考核', {
    14: {
      status: '审核通过',
      fileName: '王××_2026年度述职报告及考核登记表.pdf',
      fileSize: '2.9 MB',
      uploadedAt: '2026-12-19',
      formalReview: '齐全、规范',
      substantiveReview: '真实、有效',
      reviewedBy: '街道党工委',
      reviewedAt: '2026-12-21',
    },
  }),
];

export const INITIAL_EVIDENCE_AUDITS: EvidenceAuditSummary[] = [
  {
    recordId: 'EV-2026Q1-001',
    batchId: 'B-2026Q1',
    personId: 'P001',
    personName: '张××',
    community: '××社区',
    cycle: '2026Q1',
    requiredCount: 8,
    submittedCount: 8,
    missingDesc: '无',
    formalReview: '齐全、规范',
    substantiveReview: '真实、有效',
    reviewer: '李××',
    reviewDate: '2026-04-08',
    conclusion: '通过',
  },
  {
    recordId: 'EV-2026Q1-002',
    batchId: 'B-2026Q1',
    personId: 'P002',
    personName: '王××',
    community: '××社区',
    cycle: '2026Q1',
    requiredCount: 8,
    submittedCount: 6,
    missingDesc: '缺报表报送回执、覆盖率统计截图',
    formalReview: '基本齐全',
    substantiveReview: '真实、有效',
    reviewer: '李××',
    reviewDate: '2026-04-08',
    conclusion: '补正后通过',
  },
  {
    recordId: 'EV-2026Q1-004',
    batchId: 'B-2026Q1',
    personId: 'P004',
    personName: '陈××',
    community: '××社区',
    cycle: '2026Q1',
    requiredCount: 8,
    submittedCount: 7,
    missingDesc: '第4项报表回执退回补正',
    formalReview: '待补正',
    substantiveReview: '待复审',
    reviewer: '李××',
    reviewDate: '2026-04-07',
    conclusion: '待审核',
  },
  {
    recordId: 'EV-2026Q2-001',
    batchId: 'B-2026Q2',
    personId: 'P001',
    personName: '张××',
    community: '××社区',
    cycle: '2026Q2',
    requiredCount: 8,
    submittedCount: 6,
    missingDesc: '缺第4项、第6项',
    formalReview: '齐全、规范',
    substantiveReview: '真实、有效',
    reviewer: '—',
    reviewDate: '—',
    conclusion: '待审核',
  },
];

function createFullIndicatorMap(
  templates: ScoringIndicatorTemplate[],
  totalTarget: number
): Record<string, number> {
  const result: Record<string, number> = {};
  const maxTotal = templates.reduce((sum, item) => sum + item.maxScore, 0);
  let remainingDiff = Number((maxTotal - totalTarget).toFixed(2));

  templates.forEach((tpl, idx) => {
    if (remainingDiff <= 0 || idx === templates.length - 1) {
      const deduct = idx === templates.length - 1 ? Math.min(tpl.maxScore, Math.max(0, remainingDiff)) : 0;
      result[tpl.indicatorId] = Number((tpl.maxScore - deduct).toFixed(2));
      remainingDiff = Number((remainingDiff - deduct).toFixed(2));
    } else {
      const stepDeduct = idx % 2 === 0 ? Math.min(1, remainingDiff, tpl.maxScore) : Math.min(0.5, remainingDiff, tpl.maxScore);
      result[tpl.indicatorId] = Number((tpl.maxScore - stepDeduct).toFixed(2));
      remainingDiff = Number((remainingDiff - stepDeduct).toFixed(2));
    }
  });
  return result;
}

export function sumIndicatorScores(scores: Record<string, number>): number {
  return Number(
    Object.values(scores)
      .reduce((sum, v) => sum + (Number.isFinite(v) ? v : 0), 0)
      .toFixed(2)
  );
}

export function determineAssessmentGrade(score: number): AssessmentGrade {
  if (score >= 90) return '优秀';
  if (score >= 80) return '合格';
  if (score >= 70) return '基本合格';
  return '不合格';
}

export function computeQuarterlyAggregate(
  streetScore: number | null,
  communityScore: number | null,
  residentSatisfaction: number | null,
  bonusList: AppliedBonusDeduction[]
): {
  weightedScore: number | null;
  bonusPoints: number;
  deductionPoints: number;
  totalScore: number | null;
  grade: AssessmentGrade | null;
} {
  let rawBonus = 0;
  let rawDeduction = 0;
  for (const item of bonusList) {
    if (item.score >= 0) rawBonus += item.score;
    else rawDeduction += item.score;
  }
  const netRaw = rawBonus + rawDeduction;
  const clampedNet = Math.max(-5, Math.min(5, netRaw));

  if (
    streetScore === null ||
    communityScore === null ||
    residentSatisfaction === null
  ) {
    return {
      weightedScore: null,
      bonusPoints: Number(rawBonus.toFixed(2)),
      deductionPoints: Number(rawDeduction.toFixed(2)),
      totalScore: null,
      grade: null,
    };
  }

  const weighted = Number(
    (streetScore * 0.2 + communityScore * 0.2 + residentSatisfaction * 0.6).toFixed(2)
  );
  const total = Number((weighted + clampedNet).toFixed(2));
  return {
    weightedScore: weighted,
    bonusPoints: Number(rawBonus.toFixed(2)),
    deductionPoints: Number(rawDeduction.toFixed(2)),
    totalScore: total,
    grade: determineAssessmentGrade(total),
  };
}

export const INITIAL_QUARTERLY_SCORES: QuarterlyPersonScore[] = [
  {
    scoreId: 'QS-2026Q1-P001',
    batchId: 'B-2026Q1',
    batchCode: '2026Q1',
    personId: 'P001',
    street: '××街道',
    community: '××社区',
    personName: '张××',
    postCategory: '干事（网格员）',
    streetIndicatorScores: createFullIndicatorMap(STREET_SCORE_INDICATORS, 92),
    communitySecretaryScores: createFullIndicatorMap(COMMUNITY_SCORE_INDICATORS, 91),
    communityDeputyScores: createFullIndicatorMap(COMMUNITY_SCORE_INDICATORS, 90),
    autoConfirmedIds: ['ST07', 'ST08', 'ST09', 'ST10', 'ST11', 'CM06', 'CM07', 'CM08', 'CM10'],
    streetScore: 92.0,
    communityScore: 90.5,
    residentSatisfaction: 88.6,
    bonusList: [
      {
        applyId: 'AB-001',
        ruleId: 'BD03',
        category: '正向',
        itemTitle: '获区委区政府、街道表彰',
        score: 2,
        basisText: '区委区政府先进网格员表彰文件',
        approverSubject: '街道考核办',
        evidenceRef: 'SUB-B-2026Q1-P001-13',
      },
    ],
    weightedScore: 89.56,
    bonusPoints: 2,
    deductionPoints: 0,
    totalScore: 91.56,
    grade: '优秀',
    status: '待审定',
    streetScorerRole: 'street_admin',
    streetScorerName: '李××（街道管理员）',
    communityScorerRoles: ['community_secretary', 'community_deputy'],
    objections: [],
  },
  {
    scoreId: 'QS-2026Q1-P002',
    batchId: 'B-2026Q1',
    batchCode: '2026Q1',
    personId: 'P002',
    street: '××街道',
    community: '××社区',
    personName: '王××',
    postCategory: '社区副书记',
    streetIndicatorScores: createFullIndicatorMap(STREET_SCORE_INDICATORS, 94),
    communitySecretaryScores: createFullIndicatorMap(COMMUNITY_SCORE_INDICATORS, 93),
    communityDeputyScores: createFullIndicatorMap(COMMUNITY_SCORE_INDICATORS, 93),
    autoConfirmedIds: ['ST07', 'ST08', 'ST11', 'CM07', 'CM08', 'CM10'],
    streetScore: 94.0,
    communityScore: 93.0,
    residentSatisfaction: 91.2,
    bonusList: [
      {
        applyId: 'AB-002',
        ruleId: 'BD12',
        category: '负向',
        itemTitle: '信息迟报、漏报、错报',
        score: -1,
        basisText: '月度专项报表迟报退回记录',
        approverSubject: '街道考核办',
        evidenceRef: 'SUB-B-2026Q1-P002-13',
      },
    ],
    weightedScore: 91.92,
    bonusPoints: 0,
    deductionPoints: -1,
    totalScore: 90.92,
    grade: '优秀',
    status: '待审定',
    streetScorerRole: 'street_admin',
    streetScorerName: '李××（街道管理员）',
    communityScorerRoles: ['community_secretary'],
    objections: [],
  },
  {
    scoreId: 'QS-2026Q1-P003',
    batchId: 'B-2026Q1',
    batchCode: '2026Q1',
    personId: 'P003',
    street: '××街道',
    community: '××社区',
    personName: '赵××',
    postCategory: '社区书记',
    streetIndicatorScores: createFullIndicatorMap(STREET_SCORE_INDICATORS, 91),
    communitySecretaryScores: createFullIndicatorMap(COMMUNITY_SCORE_INDICATORS, 90),
    communityDeputyScores: createFullIndicatorMap(COMMUNITY_SCORE_INDICATORS, 90),
    autoConfirmedIds: ['ST07', 'ST11'],
    streetScore: 91.0,
    communityScore: 90.0,
    residentSatisfaction: 87.5,
    bonusList: [],
    weightedScore: 88.7,
    bonusPoints: 0,
    deductionPoints: 0,
    totalScore: 88.7,
    grade: '合格',
    status: '已发布',
    streetScorerRole: 'district_admin',
    streetScorerName: '考核复核专员',
    communityScorerRoles: ['community_deputy'],
    approverName: '区级管理员',
    approvedAt: '2026-04-20',
    objections: [],
  },
  {
    scoreId: 'QS-2026Q1-P004',
    batchId: 'B-2026Q1',
    batchCode: '2026Q1',
    personId: 'P004',
    street: '××街道',
    community: '××社区',
    personName: '陈××',
    postCategory: '两委委员',
    streetIndicatorScores: createFullIndicatorMap(STREET_SCORE_INDICATORS, 88),
    communitySecretaryScores: createFullIndicatorMap(COMMUNITY_SCORE_INDICATORS, 89),
    communityDeputyScores: createFullIndicatorMap(COMMUNITY_SCORE_INDICATORS, 87),
    autoConfirmedIds: ['ST07', 'ST08'],
    streetScore: 88.0,
    communityScore: 88.0,
    residentSatisfaction: null,
    bonusList: [],
    weightedScore: null,
    bonusPoints: 0,
    deductionPoints: 0,
    totalScore: null,
    grade: null,
    status: '评分中',
    streetScorerRole: 'street_admin',
    streetScorerName: '李××（街道管理员）',
    communityScorerRoles: ['community_secretary', 'community_deputy'],
    objections: [],
  },
  {
    scoreId: 'QS-2026Q1-P005',
    batchId: 'B-2026Q1',
    batchCode: '2026Q1',
    personId: 'P005',
    street: '××街道',
    community: '××东社区',
    personName: '周××',
    postCategory: '干事（网格员）',
    streetIndicatorScores: createFullIndicatorMap(STREET_SCORE_INDICATORS, 86),
    communitySecretaryScores: createFullIndicatorMap(COMMUNITY_SCORE_INDICATORS, 85),
    communityDeputyScores: createFullIndicatorMap(COMMUNITY_SCORE_INDICATORS, 85),
    autoConfirmedIds: ['ST07', 'ST08'],
    streetScore: 86.0,
    communityScore: 85.0,
    residentSatisfaction: 84.5,
    bonusList: [],
    weightedScore: 84.9,
    bonusPoints: 0,
    deductionPoints: 0,
    totalScore: 84.9,
    grade: '合格',
    status: '待审定',
    streetScorerRole: 'community_secretary',
    streetScorerName: '街道考核复核组',
    communityScorerRoles: ['community_secretary'],
    objections: [],
  },
  {
    scoreId: 'QS-2026Q1-P006',
    batchId: 'B-2026Q1',
    batchCode: '2026Q1',
    personId: 'P006',
    street: '××二街道',
    community: '××三社区',
    personName: '刘××',
    postCategory: '干事（网格员）',
    streetIndicatorScores: createFullIndicatorMap(STREET_SCORE_INDICATORS, 89),
    communitySecretaryScores: createFullIndicatorMap(COMMUNITY_SCORE_INDICATORS, 88),
    communityDeputyScores: createFullIndicatorMap(COMMUNITY_SCORE_INDICATORS, 88),
    autoConfirmedIds: ['ST07'],
    streetScore: 89.0,
    communityScore: 88.0,
    residentSatisfaction: 86.0,
    bonusList: [],
    weightedScore: 87.0,
    bonusPoints: 0,
    deductionPoints: 0,
    totalScore: 87.0,
    grade: '合格',
    status: '待审定',
    streetScorerRole: 'district_admin',
    streetScorerName: '××二街道考核办',
    communityScorerRoles: ['community_secretary'],
    objections: [],
  },
  {
    scoreId: 'QS-2026Q2-P001',
    batchId: 'B-2026Q2',
    batchCode: '2026Q2',
    personId: 'P001',
    street: '××街道',
    community: '××社区',
    personName: '张××',
    postCategory: '干事（网格员）',
    streetIndicatorScores: createFullIndicatorMap(STREET_SCORE_INDICATORS, 91),
    communitySecretaryScores: createFullIndicatorMap(COMMUNITY_SCORE_INDICATORS, 90),
    communityDeputyScores: createFullIndicatorMap(COMMUNITY_SCORE_INDICATORS, 90),
    autoConfirmedIds: ['ST07'],
    streetScore: 91.0,
    communityScore: 90.0,
    residentSatisfaction: null,
    bonusList: [],
    weightedScore: null,
    bonusPoints: 0,
    deductionPoints: 0,
    totalScore: null,
    grade: null,
    status: '待评分',
    communityScorerRoles: [],
    objections: [],
  },
];

export const INITIAL_ANNUAL_ASSESSMENTS: AnnualPersonAssessment[] = [
  {
    annualId: 'AN-2025Y-P002',
    batchId: 'B-2025Y',
    year: '2025',
    personId: 'P002',
    street: '××街道',
    community: '××社区',
    personName: '王××',
    gender: '女',
    birthDate: '1990.11',
    politicalStatus: '中共党员',
    education: '本科',
    workStartDate: '2016.07',
    currentPosition: '社区党委副书记',
    tenureStartDate: '2021.09',
    contactGrid: '0102',
    phone: '138****0002',
    q1Score: 91.2,
    q2Score: 90.5,
    q3Score: 92.4,
    q4Score: 91.9,
    absentQuarters: [],
    quarterAvgScore: 91.5,
    leaderEvalScore: 92.0,
    colleagueEvalScore: 91.0,
    residentEvalScore: 90.0,
    speechEvalTotal: 91.3,
    residentSurveyAvg: 90.8,
    annualBonusList: [
      {
        applyId: 'AB-2025-P002',
        ruleId: 'BD04',
        category: '正向',
        itemTitle: '工作经验被区级以上单位推广或媒体采用',
        score: 2,
        basisText: '区社会工作部网格协商经验推广文件',
        approverSubject: '街道考核办',
      },
    ],
    annualBonusNet: 2,
    annualTotalScore: 93.44,
    grade: '优秀',
    status: '已归档',
    samePostRank: '第 1 / 12 名',
    resultUsage: '绩效报酬上浮；优先推荐区级评优评先',
    personalSummary:
      '2025年协助抓好社区网格治理和民生诉求办理，全年统筹推进重点群体动态管理与矛盾调处46起，分管0102网格实现半年住户走访全覆盖，配合完成防汛值守与安全生产专项排查，群众满意度保持在90分以上。',
    communityOpinion: '该同志履职认真、担当作为，同意评定为优秀等次。',
    streetOpinion: '经街道党工委会议研究，同意评定为优秀等次。',
    districtOpinion: '符合优秀比例控制及评定条件，予以核准归档。',
    personalSign: '王××',
    signDate: '2026-01-22',
    signedScanFile: '王××_2025年度考核登记表签字扫描件.pdf',
    approverName: '区级管理员',
    approvedAt: '2026-01-25',
    objections: [],
  },
  {
    annualId: 'AN-2025Y-P001',
    batchId: 'B-2025Y',
    year: '2025',
    personId: 'P001',
    street: '××街道',
    community: '××社区',
    personName: '张××',
    gender: '男',
    birthDate: '1988.04',
    politicalStatus: '中共党员',
    education: '本科',
    workStartDate: '2018.07',
    currentPosition: '社区干事（网格员）',
    tenureStartDate: '2022.07',
    contactGrid: '××××',
    phone: '138****0001',
    q1Score: 89.8,
    q2Score: 91.2,
    q3Score: 90.6,
    q4Score: 91.4,
    absentQuarters: [],
    quarterAvgScore: 90.75,
    leaderEvalScore: 90.0,
    colleagueEvalScore: 91.0,
    residentEvalScore: 89.5,
    speechEvalTotal: 90.2,
    residentSurveyAvg: 89.4,
    annualBonusList: [
      {
        applyId: 'AB-2025-P001',
        ruleId: 'BD05',
        category: '正向',
        itemTitle: '取得社会工作者职业资格证书',
        score: 2,
        basisText: '中级社会工作师职业资格证书',
        approverSubject: '街道考核办',
      },
    ],
    annualBonusNet: 2,
    annualTotalScore: 92.59,
    grade: '优秀',
    status: '已归档',
    samePostRank: '第 2 / 28 名',
    resultUsage: '绩效报酬上浮；优先安排骨干培训',
    personalSummary:
      '2025年负责××××网格1180户住户日常走访与基础台账维护，累计开展入户走访760余户，发现并推动整改楼道杂物清理、路灯维修等隐患问题32件，全部按时完成闭环回访，无漏管失控情况。',
    communityOpinion: '网格基础工作扎实，走访质量高，同意评定为优秀等次。',
    streetOpinion: '同意评定为优秀等次，予以公示。',
    districtOpinion: '审核无误，准予归档。',
    personalSign: '张××',
    signDate: '2026-01-21',
    signedScanFile: '张××_2025年度考核登记表签字扫描件.pdf',
    approverName: '区级管理员',
    approvedAt: '2026-01-25',
    objections: [],
  },
  {
    annualId: 'AN-2026Y-P001',
    batchId: 'B-2026Y',
    year: '2026',
    personId: 'P001',
    street: '××街道',
    community: '××社区',
    personName: '张××',
    gender: '男',
    birthDate: '1988.04',
    politicalStatus: '中共党员',
    education: '本科',
    workStartDate: '2018.07',
    currentPosition: '社区干事（网格员）',
    tenureStartDate: '2022.07',
    contactGrid: '××××',
    phone: '138****0001',
    q1Score: 91.56,
    q2Score: 90.4,
    q3Score: 91.2,
    q4Score: 90.8,
    absentQuarters: [],
    quarterAvgScore: 90.99,
    leaderEvalScore: 91.0,
    colleagueEvalScore: 92.0,
    residentEvalScore: 89.5,
    speechEvalTotal: 91.0,
    residentSurveyAvg: 89.1,
    annualBonusList: [
      {
        applyId: 'AB-2026Y-P001-1',
        ruleId: 'BD03',
        category: '正向',
        itemTitle: '获区委区政府、街道表彰',
        score: 2,
        basisText: '区委区政府先进网格员表彰文件',
        approverSubject: '街道考核办',
        countedInQuarter: '2026Q1',
      },
      {
        applyId: 'AB-2026Y-P001-2',
        ruleId: 'BD06',
        category: '正向',
        itemTitle: '承担急难险重任务表现突出',
        score: 2,
        basisText: '夏季防汛排涝突击任务街道认定意见',
        approverSubject: '街道党工委',
      },
    ],
    annualBonusNet: 2,
    annualTotalScore: 92.99,
    grade: '优秀',
    status: '待审定',
    samePostRank: '第 1 / 28 名',
    resultUsage: '绩效报酬上浮；优先推荐评优评先、后备干部',
    personalSummary:
      '2026年持续深化责任网格精治工作，统筹完成住户底册动态更新与半年全覆盖走访任务，及时排查并协同办结消防通道占用等安全隐患，积极参与防汛应急突击工作。',
    communityOpinion: '全年履职成效显著，建议评定为优秀等次。',
    streetOpinion: '核查年度述职与加减分不重复项无误，呈报审定。',
    districtOpinion: '待区级复核审定。',
    personalSign: '张××',
    signDate: '2026-12-22',
    streetScorerRole: 'street_admin',
    objections: [],
  },
  {
    annualId: 'AN-2026Y-P002',
    batchId: 'B-2026Y',
    year: '2026',
    personId: 'P002',
    street: '××街道',
    community: '××社区',
    personName: '王××',
    gender: '女',
    birthDate: '1990.11',
    politicalStatus: '中共党员',
    education: '本科',
    workStartDate: '2016.07',
    currentPosition: '社区党委副书记',
    tenureStartDate: '2021.09',
    contactGrid: '0102',
    phone: '138****0002',
    q1Score: 90.92,
    q2Score: 91.6,
    q3Score: 90.8,
    q4Score: 91.0,
    absentQuarters: [],
    quarterAvgScore: 91.08,
    leaderEvalScore: 92.0,
    colleagueEvalScore: 91.5,
    residentEvalScore: 90.5,
    speechEvalTotal: 91.55,
    residentSurveyAvg: 91.2,
    annualBonusList: [],
    annualBonusNet: 0,
    annualTotalScore: 91.22,
    grade: '优秀',
    status: '待审定',
    samePostRank: '第 1 / 12 名',
    resultUsage: '绩效报酬上浮；优先推荐评优评先',
    personalSummary:
      '2026年认真履行社区党委副书记职责，抓实党建引领基层治理与社区重点事项闭环处置，统筹指导网格日常走访质效提升。',
    communityOpinion: '组织协调能力强，建议评定为优秀等次。',
    streetOpinion: '经街道初核，拟定优秀等次。',
    districtOpinion: '待区级复核审定。',
    personalSign: '王××',
    signDate: '2026-12-22',
    streetScorerRole: 'district_admin',
    objections: [],
  },
];

export const INITIAL_HISTORICAL_ARCHIVES: HistoricalArchiveRow[] = [
  {
    archiveId: 'HA-001',
    personId: 'P003',
    idLast4: '0003',
    street: '××街道',
    community: '××社区',
    name: '赵××',
    gender: '男',
    birthDate: '1985.06',
    politicalStatus: '中共党员',
    education: '本科',
    currentPosition: '社区党委书记',
    postCategory: '社区书记',
    tenureStartDate: '2021.03',
    contactGrid: '—',
    years: {
      '2021': '优秀',
      '2022': '优秀',
      '2023': '合格',
      '2024': '优秀',
      '2025': '优秀',
    },
    excellentCount: 4,
    note: '',
    majorDeeds: '2021、2022、2024、2025年获街道及区级优秀社区党组织书记表彰，牵头打造社区老旧小区治理示范点。',
    fillerName: '李××',
    reviewerName: '街道党工委',
    fillDate: '2026-01-26',
  },
  {
    archiveId: 'HA-002',
    personId: 'P002',
    idLast4: '0002',
    street: '××街道',
    community: '××社区',
    name: '王××',
    gender: '女',
    birthDate: '1990.11',
    politicalStatus: '中共党员',
    education: '本科',
    currentPosition: '社区党委副书记',
    postCategory: '社区副书记',
    tenureStartDate: '2021.09',
    contactGrid: '0102',
    years: {
      '2021': '合格',
      '2022': '优秀',
      '2023': '优秀',
      '2024': '合格',
      '2025': '优秀',
    },
    excellentCount: 3,
    note: '',
    majorDeeds: '2022、2023、2025年获年度考核优秀，2025年社区网格协商工作经验获区级推广。',
    fillerName: '李××',
    reviewerName: '街道党工委',
    fillDate: '2026-01-26',
  },
  {
    archiveId: 'HA-003',
    personId: 'P001',
    idLast4: '0001',
    street: '××街道',
    community: '××社区',
    name: '张××',
    gender: '男',
    birthDate: '1988.04',
    politicalStatus: '中共党员',
    education: '本科',
    currentPosition: '社区干事（网格员）',
    postCategory: '干事（网格员）',
    tenureStartDate: '2022.07',
    contactGrid: '××××',
    years: {
      '2021': '—',
      '2022': '合格',
      '2023': '优秀',
      '2024': '合格',
      '2025': '优秀',
    },
    excellentCount: 2,
    note: '',
    majorDeeds: '2025年取得中级社会工作师职业资格证书，网格走访覆盖率与问题闭环率位居街道前列。',
    fillerName: '李××',
    reviewerName: '街道党工委',
    fillDate: '2026-01-26',
  },
  {
    archiveId: 'HA-004',
    personId: 'P004',
    idLast4: '0004',
    street: '××街道',
    community: '××社区',
    name: '陈××',
    gender: '女',
    birthDate: '1992.04',
    politicalStatus: '中共党员',
    education: '本科',
    currentPosition: '社区两委委员',
    postCategory: '两委委员',
    tenureStartDate: '2022.05',
    contactGrid: '××××',
    years: {
      '2021': '合格',
      '2022': '合格',
      '2023': '优秀',
      '2024': '合格',
      '2025': '合格',
    },
    excellentCount: 1,
    note: '',
    majorDeeds: '负责社区文化服务与老旧楼栋电梯加装协调，2023年获年度优秀。',
    fillerName: '李××',
    reviewerName: '街道党工委',
    fillDate: '2026-01-26',
  },
  {
    archiveId: 'HA-005',
    personId: 'P005',
    idLast4: '0005',
    street: '××街道',
    community: '××东社区',
    name: '周××',
    gender: '女',
    birthDate: '1995.02',
    politicalStatus: '群众',
    education: '大专',
    currentPosition: '社区干事（网格员）',
    postCategory: '干事（网格员）',
    tenureStartDate: '2022.07',
    contactGrid: '0201',
    years: {
      '2021': '—',
      '2022': '合格',
      '2023': '合格',
      '2024': '基本合格',
      '2025': '合格',
    },
    excellentCount: 0,
    note: '2024 年因走访记录不规范扣分',
    majorDeeds: '2024年因走访记录不规范被扣分后完成整改，2025年恢复合格等次。',
    fillerName: '李××',
    reviewerName: '街道党工委',
    fillDate: '2026-01-26',
  },
  {
    archiveId: 'HA-006',
    personId: 'P006',
    idLast4: '0006',
    street: '××二街道',
    community: '××三社区',
    name: '刘××',
    gender: '男',
    birthDate: '1991.08',
    politicalStatus: '中共党员',
    education: '本科',
    currentPosition: '社区干事（网格员）',
    postCategory: '干事（网格员）',
    tenureStartDate: '2023.01',
    contactGrid: '0301',
    years: {
      '2021': '—',
      '2022': '—',
      '2023': '合格',
      '2024': '优秀',
      '2025': '合格',
    },
    excellentCount: 1,
    note: '',
    majorDeeds: '2024年冬季困难家庭帮扶专项排查工作突出，获街道表彰。',
    fillerName: '区级专员',
    reviewerName: '区委社会工作部',
    fillDate: '2026-01-26',
  },
];

export const INITIAL_HISTORICAL_DISTRIBUTIONS: HistoricalDistributionRow[] = [
  {
    year: '2025',
    street: '××街道',
    community: '全部社区',
    postFilter: '全部岗位',
    participantCount: 68,
    excellentCount: 13,
    qualifiedCount: 50,
    basicQualifiedCount: 4,
    unqualifiedCount: 1,
    avgScore: 86.8,
    secretaryAvg: 89.4,
    deputyAvg: 88.2,
    committeeAvg: 86.5,
    workerAvg: 85.9,
    note: '优秀占比 19.1%，符合不超过 20% 比例控制要求',
  },
  {
    year: '2024',
    street: '××街道',
    community: '全部社区',
    postFilter: '全部岗位',
    participantCount: 66,
    excellentCount: 13,
    qualifiedCount: 48,
    basicQualifiedCount: 5,
    unqualifiedCount: 0,
    avgScore: 86.1,
    secretaryAvg: 88.9,
    deputyAvg: 87.6,
    committeeAvg: 85.8,
    workerAvg: 85.2,
    note: '优秀占比 19.7%',
  },
  {
    year: '2023',
    street: '××街道',
    community: '全部社区',
    postFilter: '全部岗位',
    participantCount: 64,
    excellentCount: 12,
    qualifiedCount: 49,
    basicQualifiedCount: 3,
    unqualifiedCount: 0,
    avgScore: 85.9,
    secretaryAvg: 88.4,
    deputyAvg: 87.3,
    committeeAvg: 85.7,
    workerAvg: 85.0,
    note: '优秀占比 18.8%',
  },
  {
    year: '2022',
    street: '××街道',
    community: '全部社区',
    postFilter: '全部岗位',
    participantCount: 61,
    excellentCount: 12,
    qualifiedCount: 46,
    basicQualifiedCount: 3,
    unqualifiedCount: 0,
    avgScore: 85.4,
    secretaryAvg: 88.1,
    deputyAvg: 86.9,
    committeeAvg: 85.2,
    workerAvg: 84.6,
    note: '优秀占比 19.7%',
  },
  {
    year: '2021',
    street: '××街道',
    community: '全部社区',
    postFilter: '全部岗位',
    participantCount: 58,
    excellentCount: 11,
    qualifiedCount: 44,
    basicQualifiedCount: 3,
    unqualifiedCount: 0,
    avgScore: 84.9,
    secretaryAvg: 87.8,
    deputyAvg: 86.4,
    committeeAvg: 84.8,
    workerAvg: 84.1,
    note: '优秀占比 19.0%',
  },
];

export function resolveSelfPersonIdForRole(roleId: RoleId): string {
  if (roleId === 'grid_worker') return 'P001';
  if (roleId === 'community_deputy') return 'P002';
  if (roleId === 'community_secretary') return 'P003';
  if (roleId === 'committee_member') return 'P004';
  return 'P001';
}

export function canEditAssessmentRules(roleId: RoleId): boolean {
  return roleId === 'district_admin';
}

export function canAuditEvidence(roleId: RoleId): boolean {
  return roleId === 'street_admin';
}

export function canEditStreetScore(roleId: RoleId): boolean {
  return roleId === 'street_admin';
}

export function canEditCommunityScore(roleId: RoleId): boolean {
  return roleId === 'community_secretary' || roleId === 'community_deputy';
}

export function canApproveAssessment(roleId: RoleId): boolean {
  return roleId === 'district_admin' || roleId === 'street_admin';
}

export function canExportAssessmentStats(roleId: RoleId): boolean {
  return (
    roleId === 'district_admin' ||
    roleId === 'street_admin' ||
    roleId === 'community_secretary'
  );
}
