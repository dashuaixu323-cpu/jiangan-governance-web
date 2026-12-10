export type RoleId =
  | 'district_admin'
  | 'street_admin'
  | 'community_secretary'
  | 'community_deputy'
  | 'committee_member'
  | 'grid_worker';

export type MenuId =
  | 'home'
  | 'person_archive'
  | 'grid_manage'
  | 'household_registry'
  | 'visit_task'
  | 'visit_ledger'
  | 'visit_track'
  | 'visit_stats'
  | 'issue_ledger'
  | 'assessment_rules'
  | 'evidence_upload'
  | 'evidence_audit'
  | 'assessment_scoring'
  | 'assessment_approval'
  | 'assessment_stats';

export type GroupId =
  | 'person_grid'
  | 'visit_manage'
  | 'issue_handle'
  | 'assessment_manage';

export type PagePermissionAction =
  | '查看'
  | '编辑'
  | '维护'
  | '上传'
  | '审核'
  | '打分'
  | '审定'
  | '公示'
  | '导出'
  | '导入'
  | '下发';

export type HouseCategory =
  | '常住户'
  | '流动户'
  | '出租户'
  | '空户'
  | '单位用房';

export type SpecialPopulationTag =
  | '独居老人'
  | '高龄老人'
  | '残疾人'
  | '低保及特困'
  | '困境儿童'
  | '严重精神障碍患者'
  | '社区矫正及安置帮教对象'
  | '其他';

export const HOUSE_CATEGORIES: HouseCategory[] = [
  '常住户',
  '流动户',
  '出租户',
  '空户',
  '单位用房',
];

export const SPECIAL_POPULATION_TAGS: SpecialPopulationTag[] = [
  '独居老人',
  '高龄老人',
  '残疾人',
  '低保及特困',
  '困境儿童',
  '严重精神障碍患者',
  '社区矫正及安置帮教对象',
  '其他',
];

export interface RoleDefinition {
  id: RoleId;
  name: string;
  dataScope: string;
  streetScope?: string;
  communityScope?: string;
  authorizedGridCodes?: string[];
  selfPersonId?: string;
}

export interface SecondaryMenuItem {
  id: MenuId;
  label: string;
  groupId: GroupId;
  mergedTabs?: string[];
}

export interface PrimaryMenuGroup {
  id: GroupId;
  label: string;
  children: SecondaryMenuItem[];
}

export interface TodoItem {
  id: string;
  title: string;
  count: number | null;
  unit?: string;
  targetMenu: MenuId;
  filterLabel: string;
  targetTab?: string;
}

export interface CoverageSample {
  street: string;
  community: string;
  gridCode: string;
  gridWorker: string;
  cutoffDate: string;
  targetHouseholds: number;
  currentMonthVisited: number;
  currentMonthLabel: string;
  cumulativeVisited: number;
  coverageRate: number;
}

export interface IssueRecord {
  issueId: string;
  category: string;
  description: string;
  handleLevel: string;
  handler: string;
  status: string;
  result: string;
}

export interface EvidenceAuditRecord {
  recordId: string;
  personName: string;
  community: string;
  cycle: string;
  requiredCount: number;
  submittedCount: number;
  conclusion: string;
  reviewer: string;
  reviewDate: string;
}

export interface CareerHistoryItem {
  id: string;
  eventType: string;
  occurDate: string;
  effectiveDate: string;
  beforeContent: string;
  afterContent: string;
  approver: string;
  approveDate: string;
  attachment: string;
}

export interface CapabilityItem {
  trainingHours?: string;
  trainingProject?: string;
  trainingOrganizer?: string;
  trainingPeriod?: string;
  awardName?: string;
}

export interface PersonRecord {
  personId: string;
  personCode: string;
  name: string;
  idCard?: string;
  gender?: string;
  birthDate?: string;
  politicalStatus?: string;
  education?: string;
  phone?: string;
  workStartDate?: string;
  postCategory: string;
  currentPosition: string;
  street: string;
  community: string;
  contactGrid: string;
  tenureStartDate: string;
  workStatus: string;
  careerHistory: CareerHistoryItem[];
  capability?: CapabilityItem;
}

export interface GridRecord {
  gridId: string;
  gridCode: string;
  name: string;
  street: string;
  community: string;
  boundary: string;
  householdCount: number;
  primaryWorkerName: string;
}

export interface GridBindingRecord {
  bindingId: string;
  gridId: string;
  personId: string;
  responsibilityRole: '主责' | '协办';
}

export interface PendingGridBindingChange {
  changeId: string;
  gridId: string;
  gridCode: string;
  gridName: string;
  personId: string;
  personName: string;
  actionType: '新增绑定' | '调整绑定' | '解除绑定';
  targetRole?: '主责' | '协办';
  applicantRole: string;
  submittedAt: string;
  status: '待街道管理员审核' | '已通过' | '已驳回';
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  gender: string;
  phone?: string;
}

export interface HouseholdRecord {
  houseId: string;
  houseCode: string;
  street: string;
  community: string;
  gridCode: string;
  neighborhood: string;
  building: string;
  unit: string;
  room: string;
  address: string;
  householderName: string;
  householderPhone?: string;
  houseCategory: HouseCategory;
  landlordContactable?: '可联' | '不可联';
  landlordPhone?: string;
  memberCount: number;
  specialTags: SpecialPopulationTag[];
  familyMembers: FamilyMember[];
}

export type VisitWay = '入户走访' | '电话走访' | '线上联系' | '楼栋座谈';

export type VisitReason = '日常走访' | '专项排查' | '诉求响应' | '回访';

export type VisitRecordStatus = '计划' | '进行中' | '已完成' | '已确认' | '异常';

export type IssueHandleStatus = '待处置' | '处置中' | '已办结' | '已回访' | '已归档';

export type ResidentConfirmType = '签字确认' | '当面口头确认' | '线上确认' | '未见面';

export type UnvisitedReason =
  | '外出未归'
  | '长期空置'
  | '拒访'
  | '房屋出租无法联系'
  | '其他';

export const VISIT_WAYS: VisitWay[] = [
  '入户走访',
  '电话走访',
  '线上联系',
  '楼栋座谈',
];

export const VISIT_REASONS: VisitReason[] = [
  '日常走访',
  '专项排查',
  '诉求响应',
  '回访',
];

export const VISIT_RECORD_STATUSES: VisitRecordStatus[] = [
  '计划',
  '进行中',
  '已完成',
  '已确认',
  '异常',
];

export const ISSUE_HANDLE_STATUSES: IssueHandleStatus[] = [
  '待处置',
  '处置中',
  '已办结',
  '已回访',
  '已归档',
];

export const RESIDENT_CONFIRM_TYPES: ResidentConfirmType[] = [
  '签字确认',
  '当面口头确认',
  '线上确认',
  '未见面',
];

export const UNVISITED_REASONS: UnvisitedReason[] = [
  '外出未归',
  '长期空置',
  '拒访',
  '房屋出租无法联系',
  '其他',
];

export interface VisitGeoPoint {
  lat: number;
  lng: number;
  collectedAt: string;
  mapX: number;
  mapY: number;
}

export interface VisitPhotoMaterial {
  id: string;
  title: string;
  watermarkTime: string;
  watermarkCoords: string;
  watermarkWorker: string;
  watermarkAddress: string;
  tone: 'corridor' | 'door' | 'living' | 'sign';
}

export interface VisitLinkedIssue {
  issueId: string;
  category: string;
  description: string;
  handleStatus: IssueHandleStatus;
  closedDate?: string;
}

export interface VisitRecord {
  visitId: string;
  visitCode: string;
  taskId?: string;
  street: string;
  community: string;
  gridCode: string;
  workerId: string;
  workerName: string;
  visitDate: string;
  visitWay: VisitWay;
  visitReason: VisitReason;
  houseId: string;
  houseCode: string;
  householderName: string;
  address: string;
  houseCategory: HouseCategory;
  specialTags: SpecialPopulationTag[];
  visitStatus: VisitRecordStatus;
  residentConfirmType: ResidentConfirmType;
  unmetReason?: UnvisitedReason;
  unmetDetail?: string;
  summary: string;
  startPoint?: VisitGeoPoint;
  endPoint?: VisitGeoPoint;
  isOfflineDeferred?: boolean;
  actualEndTime?: string;
  submitTime?: string;
  photos: VisitPhotoMaterial[];
  audioDuration?: string;
  audioLabel?: string;
  linkedIssues: VisitLinkedIssue[];
  correctionStatus?: '无' | '待补正' | '已重提' | '待补充材料';
  returnReason?: string;
  abnormalBasis?: string;
  abnormalConclusion?: '待处理' | '确认有效' | '判定无效';
  isInvalidated?: boolean;
}

export interface VisitTaskHouseholdItem {
  houseId: string;
  lastVisitDate?: string;
  lastVisitId?: string;
  taskState: '待走访' | '待补访' | '已走访';
  unvisitedReason?: UnvisitedReason;
  unmetReasonDetail?: string;
}

export interface VisitTask {
  taskId: string;
  taskName: string;
  street: string;
  community: string;
  gridCode: string;
  primaryWorkerId: string;
  primaryWorkerName: string;
  startDate: string;
  endDate: string;
  targetHouseholds: number;
  baseVisitedHouseholds: number;
  dispatchStatus: '待下发' | '已下发';
  createdByRole?: string;
  confirmedBy?: string;
  confirmedAt?: string;
  householdItems: VisitTaskHouseholdItem[];
}

export interface GridCoverageBaseline {
  street: string;
  community: string;
  gridCode: string;
  gridWorkerId: string;
  gridWorkerName: string;
  jurisdictionHouseholds: number;
  targetHouseholds: number;
  currentMonthVisited: number;
  cumulativeVisited: number;
  specialTargetCount: number;
  specialVisitedCount: number;
  mainUnvisitedReason: UnvisitedReason;
  cutoffDate: string;
}

export interface NavigationContext {
  menuId: MenuId;
  filterLabel?: string;
  selectedRecordId?: string;
  activeTab?: string;
  prefillStreet?: string;
  prefillCommunity?: string;
  prefillGridCode?: string;
  selectedPersonId?: string;
  selectedPersonName?: string;
  selectedBatchId?: string;
  selectedYear?: string;
  returnToIssueId?: string;
  returnToVisitTrack?: boolean;
  visitQueueTab?: '全部' | '待确认' | '异常';
  taskFilterMode?: '待走访' | '待补访' | '未覆盖住户';
  filterDateFrom?: string;
  filterDateTo?: string;
}

export const ROLES: RoleDefinition[] = [
  {
    id: 'street_admin',
    name: '街道管理员',
    dataScope: '××街道',
    streetScope: '××街道',
  },
  {
    id: 'district_admin',
    name: '区级管理员',
    dataScope: '全区',
  },
  {
    id: 'community_secretary',
    name: '社区书记',
    dataScope: '××街道 · ××社区',
    streetScope: '××街道',
    communityScope: '××社区',
  },
  {
    id: 'community_deputy',
    name: '社区副书记',
    dataScope: '××街道 · ××社区',
    streetScope: '××街道',
    communityScope: '××社区',
  },
  {
    id: 'committee_member',
    name: '两委委员',
    dataScope: '××街道 · ××社区（授权范围）',
    streetScope: '××街道',
    communityScope: '××社区',
    authorizedGridCodes: ['××××'],
    selfPersonId: 'P004',
  },
  {
    id: 'grid_worker',
    name: '干事（网格员）',
    dataScope: '××街道 · ××社区 · ××××网格 · 张××',
    streetScope: '××街道',
    communityScope: '××社区',
    authorizedGridCodes: ['××××'],
    selfPersonId: 'P001',
  },
];

export const MENU_GROUPS: PrimaryMenuGroup[] = [
  {
    id: 'person_grid',
    label: '人员与网格',
    children: [
      { id: 'person_archive', label: '人员档案', groupId: 'person_grid' },
      { id: 'grid_manage', label: '网格管理', groupId: 'person_grid' },
      { id: 'household_registry', label: '住户底册', groupId: 'person_grid' },
    ],
  },
  {
    id: 'visit_manage',
    label: '走访管理',
    children: [
      { id: 'visit_task', label: '走访任务', groupId: 'visit_manage' },
      { id: 'visit_ledger', label: '走访台账', groupId: 'visit_manage' },
      { id: 'visit_track', label: '走访轨迹', groupId: 'visit_manage' },
      { id: 'visit_stats', label: '走访统计', groupId: 'visit_manage' },
    ],
  },
  {
    id: 'issue_handle',
    label: '问题处置',
    children: [
      { id: 'issue_ledger', label: '问题台账', groupId: 'issue_handle' },
    ],
  },
  {
    id: 'assessment_manage',
    label: '考核管理',
    children: [
      {
        id: 'assessment_rules',
        label: '考核规则管理',
        groupId: 'assessment_manage',
        mergedTabs: ['考核规则', '考核批次'],
      },
      { id: 'evidence_upload', label: '佐证材料上传', groupId: 'assessment_manage' },
      { id: 'evidence_audit', label: '佐证审核', groupId: 'assessment_manage' },
      {
        id: 'assessment_scoring',
        label: '考核评分',
        groupId: 'assessment_manage',
        mergedTabs: ['季度考核', '年度考核'],
      },
      {
        id: 'assessment_approval',
        label: '考核结果审定',
        groupId: 'assessment_manage',
        mergedTabs: ['结果审定', '公示'],
      },
      {
        id: 'assessment_stats',
        label: '考核结果统计',
        groupId: 'assessment_manage',
        mergedTabs: ['个人考核档案', '汇总统计'],
      },
    ],
  },
];

export const ROLE_VISIBLE_MENUS: Record<RoleId, MenuId[]> = {
  district_admin: [
    'home',
    'person_archive',
    'grid_manage',
    'household_registry',
    'visit_task',
    'visit_ledger',
    'visit_stats',
    'assessment_rules',
    'evidence_audit',
    'assessment_scoring',
    'assessment_approval',
    'assessment_stats',
  ],
  street_admin: [
    'home',
    'person_archive',
    'grid_manage',
    'household_registry',
    'visit_task',
    'visit_ledger',
    'visit_stats',
    'assessment_rules',
    'evidence_audit',
    'assessment_scoring',
    'assessment_approval',
    'assessment_stats',
  ],
  community_secretary: [
    'home',
    'person_archive',
    'grid_manage',
    'household_registry',
    'visit_task',
    'visit_ledger',
    'visit_stats',
    'evidence_upload',
    'evidence_audit',
    'assessment_scoring',
    'assessment_stats',
  ],
  community_deputy: [
    'home',
    'person_archive',
    'grid_manage',
    'household_registry',
    'visit_task',
    'visit_ledger',
    'visit_stats',
    'evidence_upload',
    'evidence_audit',
    'assessment_scoring',
    'assessment_stats',
  ],
  committee_member: [
    'home',
    'person_archive',
    'grid_manage',
    'household_registry',
    'visit_task',
    'visit_ledger',
    'evidence_upload',
    'assessment_stats',
  ],
  grid_worker: [
    'home',
    'person_archive',
    'grid_manage',
    'household_registry',
    'visit_task',
    'visit_ledger',
    'visit_stats',
    'evidence_upload',
    'assessment_stats',
  ],
};

export interface PagePermissionMeta {
  scopeText: string;
  actions: PagePermissionAction[];
  allowedTabs?: string[];
}

export const ROLE_PAGE_PERMISSIONS: Record<RoleId, Partial<Record<MenuId, PagePermissionMeta>>> = {
  district_admin: {
    person_archive: { scopeText: '全区', actions: ['查看', '编辑', '导入', '导出'] },
    grid_manage: { scopeText: '全区', actions: ['查看', '维护', '导出'] },
    household_registry: { scopeText: '全区', actions: ['查看', '维护', '导入', '导出'] },
    visit_task: { scopeText: '全区', actions: ['查看', '下发', '导出'] },
    visit_ledger: { scopeText: '全区', actions: ['查看', '导出'] },
    visit_track: { scopeText: '全区', actions: ['查看', '导出'] },
    visit_stats: { scopeText: '全区', actions: ['查看', '导出'] },
    issue_ledger: { scopeText: '全区', actions: ['查看', '审核', '导出'] },
    assessment_rules: { scopeText: '全区', actions: ['查看', '编辑'] },
    evidence_audit: { scopeText: '全区', actions: ['查看'] },
    assessment_scoring: { scopeText: '全区', actions: ['查看'] },
    assessment_approval: { scopeText: '全区', actions: ['查看', '审定', '公示'] },
    assessment_stats: { scopeText: '全区', actions: ['查看', '导出'] },
  },
  street_admin: {
    person_archive: { scopeText: '辖区（××街道）', actions: ['查看', '编辑', '导入', '导出'] },
    grid_manage: { scopeText: '辖区（××街道）', actions: ['查看', '维护', '审核', '导出'] },
    household_registry: { scopeText: '辖区（××街道）', actions: ['查看', '维护', '导入', '导出'] },
    visit_task: { scopeText: '辖区（××街道）', actions: ['查看', '下发', '导出'] },
    visit_ledger: { scopeText: '辖区（××街道）', actions: ['查看', '审核', '导出'] },
    visit_track: { scopeText: '辖区（××街道）', actions: ['查看', '导出'] },
    visit_stats: { scopeText: '辖区（××街道）', actions: ['查看', '导出'] },
    issue_ledger: { scopeText: '辖区（××街道）', actions: ['查看', '编辑', '审核', '导出'] },
    assessment_rules: { scopeText: '辖区（××街道）', actions: ['查看'] },
    evidence_audit: { scopeText: '辖区（××街道）', actions: ['查看', '审核', '导出'] },
    assessment_scoring: { scopeText: '辖区（××街道）', actions: ['查看', '打分'] },
    assessment_approval: { scopeText: '辖区（××街道）', actions: ['查看', '审定', '公示', '导出'] },
    assessment_stats: { scopeText: '辖区（××街道）', actions: ['查看', '导出'] },
  },
  community_secretary: {
    person_archive: { scopeText: '本社区（××社区）', actions: ['查看', '编辑', '导出'] },
    grid_manage: { scopeText: '本社区（××社区）', actions: ['查看', '维护'] },
    household_registry: { scopeText: '本社区（××社区）', actions: ['查看', '维护'] },
    visit_task: { scopeText: '本社区（××社区）', actions: ['查看', '下发'] },
    visit_ledger: { scopeText: '本社区（××社区）', actions: ['查看', '审核', '导出'] },
    visit_track: { scopeText: '本社区（××社区）', actions: ['查看'] },
    visit_stats: { scopeText: '本社区（××社区）', actions: ['查看', '导出'] },
    issue_ledger: { scopeText: '本社区（××社区）', actions: ['查看', '编辑', '审核'] },
    evidence_upload: { scopeText: '本社区（××社区）', actions: ['查看', '上传', '编辑'] },
    evidence_audit: { scopeText: '本社区（××社区）', actions: ['查看', '审核'] },
    assessment_scoring: { scopeText: '本社区（××社区）', actions: ['查看', '打分'] },
    assessment_stats: { scopeText: '本社区（××社区）', actions: ['查看', '导出'] },
  },
  community_deputy: {
    person_archive: { scopeText: '本社区（××社区）', actions: ['查看'] },
    grid_manage: { scopeText: '本社区（××社区）', actions: ['查看', '维护'] },
    household_registry: { scopeText: '本社区（××社区）', actions: ['查看', '维护'] },
    visit_task: { scopeText: '本社区（××社区）', actions: ['查看'] },
    visit_ledger: { scopeText: '本社区（××社区）', actions: ['查看'] },
    visit_track: { scopeText: '本社区（××社区）', actions: ['查看'] },
    visit_stats: { scopeText: '本社区（××社区）', actions: ['查看'] },
    issue_ledger: { scopeText: '本社区（××社区）', actions: ['查看', '编辑'] },
    evidence_upload: { scopeText: '本人', actions: ['查看', '上传', '编辑'] },
    evidence_audit: { scopeText: '本社区（××社区）', actions: ['查看'] },
    assessment_scoring: { scopeText: '本社区（××社区）', actions: ['查看', '打分'] },
    assessment_stats: { scopeText: '本社区（××社区）', actions: ['查看'] },
  },
  committee_member: {
    person_archive: { scopeText: '本社区（××社区）', actions: ['查看'] },
    grid_manage: { scopeText: '授权网格', actions: ['查看', '维护'] },
    household_registry: { scopeText: '授权住户', actions: ['查看', '维护'] },
    visit_task: { scopeText: '本人及协办', actions: ['查看'] },
    visit_ledger: { scopeText: '本人及协办', actions: ['查看'] },
    issue_ledger: { scopeText: '本人及协办', actions: ['查看', '编辑'] },
    evidence_upload: { scopeText: '本人', actions: ['查看', '上传', '编辑'] },
    assessment_stats: { scopeText: '本人', actions: ['查看'], allowedTabs: ['个人考核档案'] },
  },
  grid_worker: {
    person_archive: { scopeText: '本人', actions: ['查看'] },
    grid_manage: { scopeText: '××××网格', actions: ['查看', '维护'] },
    household_registry: { scopeText: '××××网格', actions: ['查看', '维护'] },
    visit_task: { scopeText: '本人', actions: ['查看'] },
    visit_ledger: { scopeText: '本人', actions: ['查看'] },
    visit_track: { scopeText: '本人', actions: ['查看'] },
    visit_stats: { scopeText: '本人', actions: ['查看'] },
    issue_ledger: { scopeText: '本人', actions: ['查看', '编辑'] },
    evidence_upload: { scopeText: '本人', actions: ['查看', '上传', '编辑'] },
    assessment_stats: { scopeText: '本人', actions: ['查看'], allowedTabs: ['个人考核档案'] },
  },
};

export const ROLE_TODOS: Record<RoleId, TodoItem[]> = {
  district_admin: [
    {
      id: 'da-approval',
      title: '待审定结果',
      count: null,
      targetMenu: 'assessment_approval',
      filterLabel: '待审定',
      targetTab: '结果审定',
    },
    {
      id: 'da-rules',
      title: '考核规则管理',
      count: null,
      targetMenu: 'assessment_rules',
      filterLabel: '当前生效',
      targetTab: '考核规则',
    },
  ],
  street_admin: [
    {
      id: 'sa-evidence',
      title: '待审核佐证',
      count: 2,
      unit: '项',
      targetMenu: 'evidence_audit',
      filterLabel: '待审核',
    },
    {
      id: 'sa-scoring',
      title: '待街道考评',
      count: 4,
      unit: '人',
      targetMenu: 'assessment_scoring',
      filterLabel: '待街道考评',
      targetTab: '季度考核',
    },
    {
      id: 'sa-approval',
      title: '待审定结果',
      count: null,
      targetMenu: 'assessment_approval',
      filterLabel: '待审定',
      targetTab: '结果审定',
    },
  ],
  community_secretary: [
    {
      id: 'cs-visit',
      title: '待确认走访',
      count: 5,
      unit: '条',
      targetMenu: 'visit_ledger',
      filterLabel: '待确认',
    },
    {
      id: 'cs-scoring',
      title: '待社区考评',
      count: 3,
      unit: '人',
      targetMenu: 'assessment_scoring',
      filterLabel: '待社区考评',
      targetTab: '季度考核',
    },
  ],
  community_deputy: [
    {
      id: 'cd-scoring',
      title: '待社区考评',
      count: 3,
      unit: '人',
      targetMenu: 'assessment_scoring',
      filterLabel: '待社区考评',
      targetTab: '季度考核',
    },
  ],
  committee_member: [
    {
      id: 'cm-visit',
      title: '待走访',
      count: 6,
      unit: '户',
      targetMenu: 'visit_task',
      filterLabel: '待走访',
    },
    {
      id: 'cm-revisit',
      title: '待补访',
      count: null,
      targetMenu: 'visit_task',
      filterLabel: '待补访',
    },
    {
      id: 'cm-submit',
      title: '待提交佐证',
      count: 2,
      unit: '项',
      targetMenu: 'evidence_upload',
      filterLabel: '待提交',
    },
    {
      id: 'cm-fix',
      title: '待补正佐证',
      count: 1,
      unit: '项',
      targetMenu: 'evidence_upload',
      filterLabel: '待补正',
    },
  ],
  grid_worker: [
    {
      id: 'gw-visit',
      title: '待走访',
      count: 12,
      unit: '户',
      targetMenu: 'visit_task',
      filterLabel: '待走访',
    },
    {
      id: 'gw-revisit',
      title: '待补访',
      count: 1,
      unit: '户',
      targetMenu: 'visit_task',
      filterLabel: '待补访',
    },
    {
      id: 'gw-submit',
      title: '待提交佐证',
      count: 2,
      unit: '项',
      targetMenu: 'evidence_upload',
      filterLabel: '待提交',
    },
    {
      id: 'gw-fix',
      title: '待补正佐证',
      count: null,
      targetMenu: 'evidence_upload',
      filterLabel: '待补正',
    },
  ],
};

export const TABLE4_COVERAGE_SAMPLE: CoverageSample = {
  street: '××街道',
  community: '××社区',
  gridCode: '××××网格',
  gridWorker: '张××',
  cutoffDate: '2026-12-31',
  targetHouseholds: 1180,
  currentMonthVisited: 196,
  currentMonthLabel: '12月已走访',
  cumulativeVisited: 760,
  coverageRate: 64.4,
};

export const TABLE5_ISSUE_SAMPLE: IssueRecord = {
  issueId: 'WT20261205001',
  category: '安全隐患',
  description: '楼道堆放杂物、消防通道被占用',
  handleLevel: '社区办理',
  handler: '王××',
  status: '已办结',
  result: '已清理并张贴提示',
};

export const TABLE16_EVIDENCE_SAMPLE: EvidenceAuditRecord = {
  recordId: 'EV-2026Q1-001',
  personName: '张××',
  community: '××社区',
  cycle: '2026Q1',
  requiredCount: 8,
  submittedCount: 8,
  conclusion: '通过',
  reviewer: '李××',
  reviewDate: '2026-04-08',
};

export const INITIAL_PERSONS: PersonRecord[] = [
  {
    personId: 'P001',
    personCode: '01010001',
    name: '张××',
    postCategory: '干事（网格员）',
    currentPosition: '社区干事（网格员）',
    street: '××街道',
    community: '××社区',
    contactGrid: '××××',
    tenureStartDate: '2022.07',
    workStatus: '在岗',
    careerHistory: [
      {
        id: 'CH001',
        eventType: '入职',
        occurDate: '2022-07-01',
        effectiveDate: '2022-07-01',
        beforeContent: '无',
        afterContent: '××街道 · ××社区 · 社区干事（网格员）',
        approver: '李××',
        approveDate: '2022-07-01',
        attachment: '入职登记表.pdf',
      },
      {
        id: 'CH002',
        eventType: '网格调整',
        occurDate: '2024-01-10',
        effectiveDate: '2024-01-15',
        beforeContent: '未绑定主责网格',
        afterContent: '绑定主责网格：××××',
        approver: '李××',
        approveDate: '2024-01-14',
        attachment: '网格责任分工批复.pdf',
      },
    ],
  },
  {
    personId: 'P002',
    personCode: '01010002',
    name: '王××',
    gender: '女',
    birthDate: '1990.11',
    politicalStatus: '中共党员',
    education: '本科',
    phone: '138****0002',
    workStartDate: '2016.07',
    postCategory: '社区副书记',
    currentPosition: '社区党委副书记',
    street: '××街道',
    community: '××社区',
    contactGrid: '0102',
    tenureStartDate: '2021.09',
    workStatus: '在岗',
    careerHistory: [
      {
        id: 'CH003',
        eventType: '职务晋升',
        occurDate: '2021-09-01',
        effectiveDate: '2021-09-01',
        beforeContent: '社区两委委员',
        afterContent: '社区党委副书记',
        approver: '街道党工委',
        approveDate: '2021-09-01',
        attachment: '任免文件.pdf',
      },
    ],
  },
  {
    personId: 'P003',
    personCode: '01010003',
    name: '赵××',
    gender: '男',
    birthDate: '1985.06',
    politicalStatus: '中共党员',
    education: '本科',
    phone: '138****0003',
    workStartDate: '2012.08',
    postCategory: '社区书记',
    currentPosition: '社区党委书记',
    street: '××街道',
    community: '××社区',
    contactGrid: '—',
    tenureStartDate: '2021.03',
    workStatus: '在岗',
    careerHistory: [
      {
        id: 'CH004',
        eventType: '入职',
        occurDate: '2021-03-01',
        effectiveDate: '2021-03-01',
        beforeContent: '无',
        afterContent: '××街道 · ××社区 · 社区党委书记',
        approver: '街道党工委',
        approveDate: '2021-03-01',
        attachment: '任职通知.pdf',
      },
    ],
  },
  {
    personId: 'P004',
    personCode: '01010004',
    name: '陈××',
    gender: '女',
    birthDate: '1992.04',
    politicalStatus: '中共党员',
    education: '本科',
    phone: '138****0004',
    workStartDate: '2018.09',
    postCategory: '两委委员',
    currentPosition: '社区两委委员',
    street: '××街道',
    community: '××社区',
    contactGrid: '××××',
    tenureStartDate: '2022.05',
    workStatus: '在岗',
    careerHistory: [
      {
        id: 'CH005',
        eventType: '岗位变动',
        occurDate: '2022-05-01',
        effectiveDate: '2022-05-01',
        beforeContent: '社区干事',
        afterContent: '社区两委委员（协办网格：××××）',
        approver: '街道党工委',
        approveDate: '2022-05-01',
        attachment: '两委分工文件.pdf',
      },
    ],
  },
  {
    personId: 'P005',
    personCode: '01020001',
    name: '周××',
    gender: '女',
    birthDate: '1995.02',
    politicalStatus: '群众',
    education: '大专',
    phone: '138****0005',
    workStartDate: '2022.07',
    postCategory: '干事（网格员）',
    currentPosition: '社区干事（网格员）',
    street: '××街道',
    community: '××东社区',
    contactGrid: '0201',
    tenureStartDate: '2022.07',
    workStatus: '在岗',
    careerHistory: [
      {
        id: 'CH006',
        eventType: '入职',
        occurDate: '2022-07-01',
        effectiveDate: '2022-07-01',
        beforeContent: '无',
        afterContent: '××街道 · ××东社区 · 社区干事（网格员）',
        approver: '李××',
        approveDate: '2022-07-01',
        attachment: '入职登记表.pdf',
      },
    ],
  },
  {
    personId: 'P006',
    personCode: '02010001',
    name: '刘××',
    gender: '男',
    birthDate: '1991.08',
    politicalStatus: '中共党员',
    education: '本科',
    phone: '138****0006',
    workStartDate: '2019.03',
    postCategory: '干事（网格员）',
    currentPosition: '社区干事（网格员）',
    street: '××二街道',
    community: '××三社区',
    contactGrid: '0301',
    tenureStartDate: '2023.01',
    workStatus: '在岗',
    careerHistory: [
      {
        id: 'CH007',
        eventType: '入职',
        occurDate: '2023-01-01',
        effectiveDate: '2023-01-01',
        beforeContent: '无',
        afterContent: '××二街道 · ××三社区 · 社区干事（网格员）',
        approver: '区委社会工作部',
        approveDate: '2023-01-01',
        attachment: '入职批复.pdf',
      },
    ],
  },
];

export const INITIAL_GRIDS: GridRecord[] = [
  {
    gridId: 'G001',
    gridCode: '××××',
    name: '××××网格',
    street: '××街道',
    community: '××社区',
    boundary: '东至××路、南至××街、西至××巷、北至××路',
    householdCount: 1200,
    primaryWorkerName: '张××',
  },
  {
    gridId: 'G002',
    gridCode: '0102',
    name: '0102网格',
    street: '××街道',
    community: '××社区',
    boundary: '东至××巷、南至××路、西至××路、北至××街',
    householdCount: 680,
    primaryWorkerName: '王××',
  },
  {
    gridId: 'G003',
    gridCode: '0201',
    name: '0201网格',
    street: '××街道',
    community: '××东社区',
    boundary: '东至××大道、南至××路、西至××路、北至××街',
    householdCount: 850,
    primaryWorkerName: '周××',
  },
  {
    gridId: 'G004',
    gridCode: '0301',
    name: '0301网格',
    street: '××二街道',
    community: '××三社区',
    boundary: '东至××路、南至××大道、西至××街、北至××路',
    householdCount: 920,
    primaryWorkerName: '刘××',
  },
];

export const INITIAL_GRID_BINDINGS: GridBindingRecord[] = [
  {
    bindingId: 'B001',
    gridId: 'G001',
    personId: 'P001',
    responsibilityRole: '主责',
  },
  {
    bindingId: 'B002',
    gridId: 'G001',
    personId: 'P004',
    responsibilityRole: '协办',
  },
  {
    bindingId: 'B003',
    gridId: 'G002',
    personId: 'P002',
    responsibilityRole: '主责',
  },
  {
    bindingId: 'B004',
    gridId: 'G003',
    personId: 'P005',
    responsibilityRole: '主责',
  },
  {
    bindingId: 'B005',
    gridId: 'G004',
    personId: 'P006',
    responsibilityRole: '主责',
  },
];

export const INITIAL_HOUSEHOLDS: HouseholdRecord[] = [
  {
    houseId: 'H001',
    houseCode: '××××-××××',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    neighborhood: '××小区',
    building: '×栋',
    unit: '×单元',
    room: '×室',
    address: '××小区 ×栋×单元×室',
    householderName: '李××',
    householderPhone: '139****1001',
    houseCategory: '常住户',
    memberCount: 1,
    specialTags: ['独居老人'],
    familyMembers: [
      {
        id: 'FM001',
        name: '李××',
        relation: '户主',
        gender: '女',
        phone: '139****1001',
      },
    ],
  },
  {
    houseId: 'H002',
    houseCode: '0101-0102',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    neighborhood: '××小区',
    building: '×栋',
    unit: '×单元',
    room: '102室',
    address: '××小区 ×栋×单元102室',
    householderName: '吴××',
    householderPhone: '139****1002',
    houseCategory: '常住户',
    memberCount: 3,
    specialTags: ['高龄老人'],
    familyMembers: [
      {
        id: 'FM002',
        name: '吴××',
        relation: '户主',
        gender: '男',
        phone: '139****1002',
      },
      {
        id: 'FM003',
        name: '郑××',
        relation: '配偶',
        gender: '女',
      },
      {
        id: 'FM004',
        name: '吴小×',
        relation: '子女',
        gender: '男',
      },
    ],
  },
  {
    houseId: 'H003',
    houseCode: '0101-0201',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    neighborhood: '××小区',
    building: '2栋',
    unit: '1单元',
    room: '201室',
    address: '××小区 2栋1单元201室',
    householderName: '孙××',
    householderPhone: '139****1003',
    houseCategory: '出租户',
    landlordContactable: '可联',
    landlordPhone: '138****8003',
    memberCount: 2,
    specialTags: [],
    familyMembers: [
      {
        id: 'FM005',
        name: '孙××',
        relation: '户主',
        gender: '男',
        phone: '139****1003',
      },
      {
        id: 'FM006',
        name: '钱××',
        relation: '配偶',
        gender: '女',
      },
    ],
  },
  {
    houseId: 'H004',
    houseCode: '0102-0101',
    street: '××街道',
    community: '××社区',
    gridCode: '0102',
    neighborhood: '惠民苑',
    building: '3栋',
    unit: '1单元',
    room: '401室',
    address: '惠民苑 3栋1单元401室',
    householderName: '黄××',
    householderPhone: '139****1004',
    houseCategory: '流动户',
    memberCount: 2,
    specialTags: ['残疾人'],
    familyMembers: [
      {
        id: 'FM007',
        name: '黄××',
        relation: '户主',
        gender: '男',
        phone: '139****1004',
      },
      {
        id: 'FM008',
        name: '朱××',
        relation: '配偶',
        gender: '女',
      },
    ],
  },
  {
    houseId: 'H005',
    houseCode: '0201-0101',
    street: '××街道',
    community: '××东社区',
    gridCode: '0201',
    neighborhood: '东湖里',
    building: '1栋',
    unit: '2单元',
    room: '302室',
    address: '东湖里 1栋2单元302室',
    householderName: '林××',
    householderPhone: '139****1005',
    houseCategory: '空户',
    memberCount: 0,
    specialTags: [],
    familyMembers: [],
  },
  {
    houseId: 'H006',
    houseCode: '0301-0101',
    street: '××二街道',
    community: '××三社区',
    gridCode: '0301',
    neighborhood: '江景园',
    building: '5栋',
    unit: '1单元',
    room: '601室',
    address: '江景园 5栋1单元601室',
    householderName: '何××',
    householderPhone: '139****1006',
    houseCategory: '常住户',
    memberCount: 3,
    specialTags: ['低保及特困'],
    familyMembers: [
      {
        id: 'FM009',
        name: '何××',
        relation: '户主',
        gender: '女',
        phone: '139****1006',
      },
    ],
  },
  {
    houseId: 'H007',
    houseCode: '0101-0103',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    neighborhood: '××小区',
    building: '1栋',
    unit: '2单元',
    room: '301室',
    address: '××小区 1栋2单元301室',
    householderName: '周××',
    householderPhone: '139****1007',
    houseCategory: '常住户',
    memberCount: 2,
    specialTags: ['低保及特困'],
    familyMembers: [
      {
        id: 'FM010',
        name: '周××',
        relation: '户主',
        gender: '男',
        phone: '139****1007',
      },
      {
        id: 'FM011',
        name: '杨××',
        relation: '配偶',
        gender: '女',
      },
    ],
  },
  {
    houseId: 'H008',
    houseCode: '0101-0202',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    neighborhood: '××小区',
    building: '2栋',
    unit: '2单元',
    room: '502室',
    address: '××小区 2栋2单元502室',
    householderName: '徐××',
    householderPhone: '139****1008',
    houseCategory: '常住户',
    memberCount: 4,
    specialTags: ['困境儿童'],
    familyMembers: [
      {
        id: 'FM012',
        name: '徐××',
        relation: '户主',
        gender: '女',
        phone: '139****1008',
      },
    ],
  },
  {
    houseId: 'H009',
    houseCode: '0101-0301',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    neighborhood: '××小区',
    building: '3栋',
    unit: '1单元',
    room: '101室',
    address: '××小区 3栋1单元101室',
    householderName: '马××',
    householderPhone: '139****1009',
    houseCategory: '空户',
    memberCount: 0,
    specialTags: [],
    familyMembers: [],
  },
  {
    houseId: 'H010',
    houseCode: '0101-0302',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    neighborhood: '××小区',
    building: '3栋',
    unit: '1单元',
    room: '202室',
    address: '××小区 3栋1单元202室',
    householderName: '胡××',
    householderPhone: '139****1010',
    houseCategory: '常住户',
    memberCount: 2,
    specialTags: ['高龄老人'],
    familyMembers: [
      {
        id: 'FM013',
        name: '胡××',
        relation: '户主',
        gender: '男',
        phone: '139****1010',
      },
    ],
  },
  {
    houseId: 'H011',
    houseCode: '0101-0401',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    neighborhood: '××小区',
    building: '4栋',
    unit: '1单元',
    room: '102室',
    address: '××小区 4栋1单元102室',
    householderName: '朱××',
    householderPhone: '139****1011',
    houseCategory: '流动户',
    memberCount: 1,
    specialTags: ['其他'],
    familyMembers: [
      {
        id: 'FM014',
        name: '朱××',
        relation: '户主',
        gender: '女',
        phone: '139****1011',
      },
    ],
  },
  {
    houseId: 'H012',
    houseCode: '0102-0102',
    street: '××街道',
    community: '××社区',
    gridCode: '0102',
    neighborhood: '惠民苑',
    building: '3栋',
    unit: '2单元',
    room: '201室',
    address: '惠民苑 3栋2单元201室',
    householderName: '高××',
    householderPhone: '139****1012',
    houseCategory: '常住户',
    memberCount: 3,
    specialTags: [],
    familyMembers: [
      {
        id: 'FM015',
        name: '高××',
        relation: '户主',
        gender: '男',
        phone: '139****1012',
      },
    ],
  },
];

export const INITIAL_VISIT_RECORDS: VisitRecord[] = [
  {
    visitId: 'VR001',
    visitCode: '××-××-202612-0001',
    taskId: 'T001',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    workerId: 'P001',
    workerName: '张××',
    visitDate: '2026-12-05',
    visitWay: '入户走访',
    visitReason: '日常走访',
    houseId: 'H001',
    houseCode: '××××-××××',
    householderName: '李××',
    address: '××小区 ×栋×单元×室',
    houseCategory: '常住户',
    specialTags: ['独居老人'],
    visitStatus: '已确认',
    residentConfirmType: '签字确认',
    summary: '核查独居老人冬季用火用电安全，发现楼道堆放杂物并立行上报处置。',
    startPoint: {
      lat: 30.60184,
      lng: 114.28912,
      collectedAt: '2026-12-05 09:12:08',
      mapX: 24,
      mapY: 32,
    },
    endPoint: {
      lat: 30.60198,
      lng: 114.28935,
      collectedAt: '2026-12-05 09:28:41',
      mapX: 30,
      mapY: 34,
    },
    actualEndTime: '2026-12-05 09:28:41',
    submitTime: '2026-12-05 09:29:05',
    photos: [
      {
        id: 'PH001',
        title: '入户门牌与现场核查照',
        watermarkTime: '2026-12-05 09:15:22',
        watermarkCoords: '30.60186°N, 114.28918°E',
        watermarkWorker: '张××',
        watermarkAddress: '××小区 ×栋×单元×室',
        tone: 'door',
      },
      {
        id: 'PH002',
        title: '楼道堆放杂物现场照',
        watermarkTime: '2026-12-05 09:24:10',
        watermarkCoords: '30.60195°N, 114.28931°E',
        watermarkWorker: '张××',
        watermarkAddress: '××小区 ×栋×单元楼道',
        tone: 'corridor',
      },
    ],
    audioDuration: '01:42',
    audioLabel: '入户沟通与隐患核实录音.m4a',
    linkedIssues: [
      {
        issueId: 'WT20261205001',
        category: '安全隐患',
        description: '楼道堆放杂物、消防通道被占用',
        handleStatus: '已办结',
        closedDate: '2026-12-08',
      },
      {
        issueId: 'WT20261204001',
        category: '环境卫生',
        description: '单元门口分类垃圾桶破损溢流',
        handleStatus: '已回访',
        closedDate: '2026-12-05',
      },
    ],
    correctionStatus: '无',
  },
  {
    visitId: 'VR002',
    visitCode: '××-××-202612-0002',
    taskId: 'T001',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    workerId: 'P001',
    workerName: '张××',
    visitDate: '2026-12-05',
    visitWay: '入户走访',
    visitReason: '专项排查',
    houseId: 'H007',
    houseCode: '0101-0103',
    householderName: '周××',
    address: '××小区 1栋2单元301室',
    houseCategory: '常住户',
    specialTags: ['低保及特困'],
    visitStatus: '已完成',
    residentConfirmType: '当面口头确认',
    summary: '核实低保家庭近期生活物资保障及供暖情况，居民反映整体平稳。',
    startPoint: {
      lat: 30.60245,
      lng: 114.29042,
      collectedAt: '2026-12-05 10:05:14',
      mapX: 52,
      mapY: 42,
    },
    endPoint: {
      lat: 30.60259,
      lng: 114.29064,
      collectedAt: '2026-12-05 10:22:18',
      mapX: 58,
      mapY: 45,
    },
    isOfflineDeferred: true,
    actualEndTime: '2026-12-05 10:22:18',
    submitTime: '2026-12-05 11:46:05',
    photos: [
      {
        id: 'PH003',
        title: '入户慰问现场照',
        watermarkTime: '2026-12-05 10:12:40',
        watermarkCoords: '30.60251°N, 114.29050°E',
        watermarkWorker: '张××',
        watermarkAddress: '××小区 1栋2单元301室',
        tone: 'living',
      },
    ],
    audioDuration: '02:15',
    audioLabel: '低保家庭专项排查录音.m4a',
    linkedIssues: [
      {
        issueId: 'WT20261206001',
        category: '矛盾纠纷',
        description: '楼上装修噪音引发邻里纠纷，需协调施工时段',
        handleStatus: '待处置',
      },
    ],
    correctionStatus: '无',
  },
  {
    visitId: 'VR003',
    visitCode: '××-××-202612-0003',
    taskId: 'T001',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    workerId: 'P001',
    workerName: '张××',
    visitDate: '2026-12-05',
    visitWay: '入户走访',
    visitReason: '回访',
    houseId: 'H008',
    houseCode: '0101-0202',
    householderName: '徐××',
    address: '××小区 2栋2单元502室',
    houseCategory: '常住户',
    specialTags: ['困境儿童'],
    visitStatus: '已完成',
    residentConfirmType: '线上确认',
    summary: '回访困境儿童助学补贴到账情况及课后托管需求。',
    startPoint: {
      lat: 30.60312,
      lng: 114.29135,
      collectedAt: '2026-12-05 14:20:03',
      mapX: 74,
      mapY: 64,
    },
    endPoint: {
      lat: 30.60328,
      lng: 114.29158,
      collectedAt: '2026-12-05 14:35:29',
      mapX: 80,
      mapY: 68,
    },
    actualEndTime: '2026-12-05 14:35:29',
    submitTime: '2026-12-05 14:36:12',
    photos: [
      {
        id: 'PH004',
        title: '居民线上确认回执与入户照',
        watermarkTime: '2026-12-05 14:28:11',
        watermarkCoords: '30.60320°N, 114.29148°E',
        watermarkWorker: '张××',
        watermarkAddress: '××小区 2栋2单元502室',
        tone: 'sign',
      },
    ],
    linkedIssues: [
      {
        issueId: 'WT20261205002',
        category: '民生诉求',
        description: '申请寒假社区公益托管班名额',
        handleStatus: '处置中',
      },
    ],
    correctionStatus: '无',
  },
  {
    visitId: 'VR004',
    visitCode: '××-××-202612-0004',
    taskId: 'T002',
    street: '××街道',
    community: '××社区',
    gridCode: '0102',
    workerId: 'P002',
    workerName: '王××',
    visitDate: '2026-12-04',
    visitWay: '入户走访',
    visitReason: '日常走访',
    houseId: 'H004',
    houseCode: '0102-0101',
    householderName: '黄××',
    address: '惠民苑 3栋1单元401室',
    houseCategory: '流动户',
    specialTags: ['残疾人'],
    visitStatus: '已完成',
    residentConfirmType: '签字确认',
    summary: '核查残疾人无障碍设施改造使用状况并登记辅具维护需求。',
    startPoint: {
      lat: 30.60410,
      lng: 114.29210,
      collectedAt: '2026-12-04 15:10:00',
      mapX: 40,
      mapY: 48,
    },
    endPoint: {
      lat: 30.60421,
      lng: 114.29224,
      collectedAt: '2026-12-04 15:28:40',
      mapX: 46,
      mapY: 50,
    },
    actualEndTime: '2026-12-04 15:28:40',
    submitTime: '2026-12-04 15:30:02',
    photos: [
      {
        id: 'PH005',
        title: '居民签字确认现场照',
        watermarkTime: '2026-12-04 15:25:18',
        watermarkCoords: '30.60418°N, 114.29220°E',
        watermarkWorker: '王××',
        watermarkAddress: '惠民苑 3栋1单元401室',
        tone: 'sign',
      },
    ],
    linkedIssues: [],
    correctionStatus: '无',
  },
  {
    visitId: 'VR005',
    visitCode: '××-××-202612-0005',
    taskId: 'T002',
    street: '××街道',
    community: '××社区',
    gridCode: '0102',
    workerId: 'P002',
    workerName: '王××',
    visitDate: '2026-12-04',
    visitWay: '电话走访',
    visitReason: '诉求响应',
    houseId: 'H012',
    houseCode: '0102-0102',
    householderName: '高××',
    address: '惠民苑 3栋2单元201室',
    houseCategory: '常住户',
    specialTags: [],
    visitStatus: '已完成',
    residentConfirmType: '线上确认',
    summary: '电话回访小区夜间照明路灯报修诉求，居民确认已恢复亮灯。',
    actualEndTime: '2026-12-04 16:40:12',
    submitTime: '2026-12-04 16:41:00',
    photos: [],
    audioDuration: '01:08',
    audioLabel: '电话回访录音.m4a',
    linkedIssues: [],
    correctionStatus: '无',
  },
  {
    visitId: 'VR006',
    visitCode: '××-××-202612-0006',
    taskId: 'T001',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    workerId: 'P004',
    workerName: '陈××',
    visitDate: '2026-12-03',
    visitWay: '楼栋座谈',
    visitReason: '专项排查',
    houseId: 'H010',
    houseCode: '0101-0302',
    householderName: '胡××',
    address: '××小区 3栋1单元202室',
    houseCategory: '常住户',
    specialTags: ['高龄老人'],
    visitStatus: '已完成',
    residentConfirmType: '当面口头确认',
    summary: '协同开展3栋楼栋加装电梯意见征询座谈并做好高龄老人家庭记录。',
    startPoint: {
      lat: 30.60295,
      lng: 114.28990,
      collectedAt: '2026-12-03 14:00:00',
      mapX: 60,
      mapY: 36,
    },
    endPoint: {
      lat: 30.60302,
      lng: 114.29005,
      collectedAt: '2026-12-03 14:42:10',
      mapX: 64,
      mapY: 38,
    },
    actualEndTime: '2026-12-03 14:42:10',
    submitTime: '2026-12-03 14:43:20',
    photos: [
      {
        id: 'PH006',
        title: '楼栋座谈现场记录照',
        watermarkTime: '2026-12-03 14:20:00',
        watermarkCoords: '30.60299°N, 114.28998°E',
        watermarkWorker: '陈××',
        watermarkAddress: '××小区 3栋1单元202室',
        tone: 'living',
      },
    ],
    linkedIssues: [],
    correctionStatus: '无',
  },
  {
    visitId: 'VR007',
    visitCode: '××-××-202612-0007',
    taskId: 'T001',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    workerId: 'P001',
    workerName: '张××',
    visitDate: '2026-12-02',
    visitWay: '入户走访',
    visitReason: '日常走访',
    houseId: 'H002',
    houseCode: '0101-0102',
    householderName: '吴××',
    address: '××小区 ×栋×单元102室',
    houseCategory: '常住户',
    specialTags: ['高龄老人'],
    visitStatus: '已确认',
    residentConfirmType: '未见面',
    unmetReason: '外出未归',
    unmetDetail: '敲门无人应答，邻居告知随子女外出就医，已电话联系约改日补访。',
    summary: '入户未见面，已登记未见面原因并转入待补访清单。',
    startPoint: {
      lat: 30.60210,
      lng: 114.28965,
      collectedAt: '2026-12-02 10:15:00',
      mapX: 35,
      mapY: 40,
    },
    endPoint: {
      lat: 30.60214,
      lng: 114.28969,
      collectedAt: '2026-12-02 10:19:30',
      mapX: 37,
      mapY: 41,
    },
    actualEndTime: '2026-12-02 10:19:30',
    submitTime: '2026-12-02 10:20:05',
    photos: [
      {
        id: 'PH007',
        title: '单元门牌到访留痕照',
        watermarkTime: '2026-12-02 10:17:45',
        watermarkCoords: '30.60212°N, 114.28967°E',
        watermarkWorker: '张××',
        watermarkAddress: '××小区 ×栋×单元102室',
        tone: 'door',
      },
    ],
    linkedIssues: [],
    correctionStatus: '无',
  },
  {
    visitId: 'VR008',
    visitCode: '××-××-202612-0008',
    taskId: 'T001',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    workerId: 'P001',
    workerName: '张××',
    visitDate: '2026-12-01',
    visitWay: '线上联系',
    visitReason: '日常走访',
    houseId: 'H011',
    houseCode: '0101-0401',
    householderName: '朱××',
    address: '××小区 4栋1单元102室',
    houseCategory: '流动户',
    specialTags: ['其他'],
    visitStatus: '异常',
    residentConfirmType: '线上确认',
    summary: '线上联系核实租住人员变动情况，提交时触发坐标与停留时长异常预警。',
    startPoint: {
      lat: 30.60485,
      lng: 114.29320,
      collectedAt: '2026-12-01 16:05:10',
      mapX: 84,
      mapY: 22,
    },
    endPoint: {
      lat: 30.60488,
      lng: 114.29324,
      collectedAt: '2026-12-01 16:06:18',
      mapX: 85,
      mapY: 23,
    },
    actualEndTime: '2026-12-01 16:06:18',
    submitTime: '2026-12-01 16:06:40',
    photos: [],
    linkedIssues: [],
    correctionStatus: '无',
    abnormalBasis: '定位采集坐标偏移责任网格边界 165 米，且起止采集间隔 1 分 08 秒低于阈值。',
    abnormalConclusion: '待处理',
  },
  {
    visitId: 'VR009',
    visitCode: '××-××-202612-0009',
    taskId: 'T003',
    street: '××街道',
    community: '××东社区',
    gridCode: '0201',
    workerId: 'P005',
    workerName: '周××',
    visitDate: '2026-12-06',
    visitWay: '入户走访',
    visitReason: '日常走访',
    houseId: 'H005',
    houseCode: '0201-0101',
    householderName: '林××',
    address: '东湖里 1栋2单元302室',
    houseCategory: '空户',
    specialTags: [],
    visitStatus: '进行中',
    residentConfirmType: '未见面',
    summary: '正在核实房屋长期空置状态与物业登记联系信息。',
    startPoint: {
      lat: 30.60520,
      lng: 114.29410,
      collectedAt: '2026-12-06 09:30:00',
      mapX: 45,
      mapY: 50,
    },
    photos: [],
    linkedIssues: [],
    correctionStatus: '无',
  },
  {
    visitId: 'VR010',
    visitCode: '××-××-202612-0010',
    taskId: 'T004',
    street: '××二街道',
    community: '××三社区',
    gridCode: '0301',
    workerId: 'P006',
    workerName: '刘××',
    visitDate: '2026-12-07',
    visitWay: '入户走访',
    visitReason: '专项排查',
    houseId: 'H006',
    houseCode: '0301-0101',
    householderName: '何××',
    address: '江景园 5栋1单元601室',
    houseCategory: '常住户',
    specialTags: ['低保及特困'],
    visitStatus: '计划',
    residentConfirmType: '签字确认',
    summary: '计划开展冬季困难家庭帮扶专项走访。',
    photos: [],
    linkedIssues: [],
    correctionStatus: '无',
  },
];

export const INITIAL_VISIT_TASKS: VisitTask[] = [
  {
    taskId: 'T001',
    taskName: '2026年下半年住户走访全覆盖',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    primaryWorkerId: 'P001',
    primaryWorkerName: '张××',
    startDate: '2026-07-01',
    endDate: '2026-12-31',
    targetHouseholds: 1180,
    baseVisitedHouseholds: 760,
    dispatchStatus: '已下发',
    confirmedBy: '赵××',
    confirmedAt: '2026-06-28',
    householdItems: [
      {
        houseId: 'H001',
        lastVisitDate: '2026-12-05',
        lastVisitId: 'VR001',
        taskState: '已走访',
      },
      {
        houseId: 'H002',
        lastVisitDate: '2026-12-02',
        lastVisitId: 'VR007',
        taskState: '待补访',
        unvisitedReason: '外出未归',
        unmetReasonDetail: '敲门无人应答，邻居告知随子女外出就医，需择日补访。',
      },
      {
        houseId: 'H007',
        lastVisitDate: '2026-12-05',
        lastVisitId: 'VR002',
        taskState: '待走访',
        unvisitedReason: '其他',
      },
      {
        houseId: 'H008',
        lastVisitDate: '2026-12-05',
        lastVisitId: 'VR003',
        taskState: '待走访',
        unvisitedReason: '其他',
      },
      {
        houseId: 'H003',
        lastVisitDate: '2026-08-14',
        taskState: '待走访',
        unvisitedReason: '房屋出租无法联系',
      },
      {
        houseId: 'H009',
        lastVisitDate: '2026-07-20',
        taskState: '待走访',
        unvisitedReason: '长期空置',
      },
      {
        houseId: 'H010',
        lastVisitDate: '2026-12-03',
        lastVisitId: 'VR006',
        taskState: '待走访',
        unvisitedReason: '外出未归',
      },
      {
        houseId: 'H011',
        lastVisitDate: '2026-12-01',
        lastVisitId: 'VR008',
        taskState: '待走访',
        unvisitedReason: '拒访',
      },
    ],
  },
  {
    taskId: 'T002',
    taskName: '2026年下半年住户走访全覆盖',
    street: '××街道',
    community: '××社区',
    gridCode: '0102',
    primaryWorkerId: 'P002',
    primaryWorkerName: '王××',
    startDate: '2026-07-01',
    endDate: '2026-12-31',
    targetHouseholds: 665,
    baseVisitedHouseholds: 452,
    dispatchStatus: '已下发',
    confirmedBy: '赵××',
    confirmedAt: '2026-06-28',
    householdItems: [
      {
        houseId: 'H004',
        lastVisitDate: '2026-12-04',
        lastVisitId: 'VR004',
        taskState: '待走访',
        unvisitedReason: '外出未归',
      },
      {
        houseId: 'H012',
        lastVisitDate: '2026-12-04',
        lastVisitId: 'VR005',
        taskState: '待走访',
        unvisitedReason: '其他',
      },
    ],
  },
  {
    taskId: 'T003',
    taskName: '2026年下半年住户走访全覆盖',
    street: '××街道',
    community: '××东社区',
    gridCode: '0201',
    primaryWorkerId: 'P005',
    primaryWorkerName: '周××',
    startDate: '2026-07-01',
    endDate: '2026-12-31',
    targetHouseholds: 820,
    baseVisitedHouseholds: 510,
    dispatchStatus: '已下发',
    confirmedBy: '街道管理员',
    confirmedAt: '2026-06-29',
    householdItems: [
      {
        houseId: 'H005',
        lastVisitDate: '2026-12-06',
        lastVisitId: 'VR009',
        taskState: '待走访',
        unvisitedReason: '长期空置',
      },
    ],
  },
  {
    taskId: 'T004',
    taskName: '2026年下半年住户走访全覆盖',
    street: '××二街道',
    community: '××三社区',
    gridCode: '0301',
    primaryWorkerId: 'P006',
    primaryWorkerName: '刘××',
    startDate: '2026-07-01',
    endDate: '2026-12-31',
    targetHouseholds: 890,
    baseVisitedHouseholds: 580,
    dispatchStatus: '已下发',
    confirmedBy: '区级管理员',
    confirmedAt: '2026-06-29',
    householdItems: [
      {
        houseId: 'H006',
        lastVisitDate: '2026-12-07',
        lastVisitId: 'VR010',
        taskState: '待走访',
        unvisitedReason: '外出未归',
      },
    ],
  },
];

export const INITIAL_GRID_COVERAGE_BASELINES: GridCoverageBaseline[] = [
  {
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    gridWorkerId: 'P001',
    gridWorkerName: '张××',
    jurisdictionHouseholds: 1200,
    targetHouseholds: 1180,
    currentMonthVisited: 196,
    cumulativeVisited: 760,
    specialTargetCount: 86,
    specialVisitedCount: 62,
    mainUnvisitedReason: '外出未归',
    cutoffDate: '2026-12-31',
  },
  {
    street: '××街道',
    community: '××社区',
    gridCode: '0102',
    gridWorkerId: 'P002',
    gridWorkerName: '王××',
    jurisdictionHouseholds: 680,
    targetHouseholds: 665,
    currentMonthVisited: 112,
    cumulativeVisited: 452,
    specialTargetCount: 54,
    specialVisitedCount: 41,
    mainUnvisitedReason: '房屋出租无法联系',
    cutoffDate: '2026-12-31',
  },
  {
    street: '××街道',
    community: '××东社区',
    gridCode: '0201',
    gridWorkerId: 'P005',
    gridWorkerName: '周××',
    jurisdictionHouseholds: 850,
    targetHouseholds: 820,
    currentMonthVisited: 138,
    cumulativeVisited: 510,
    specialTargetCount: 68,
    specialVisitedCount: 47,
    mainUnvisitedReason: '长期空置',
    cutoffDate: '2026-12-31',
  },
  {
    street: '××二街道',
    community: '××三社区',
    gridCode: '0301',
    gridWorkerId: 'P006',
    gridWorkerName: '刘××',
    jurisdictionHouseholds: 920,
    targetHouseholds: 890,
    currentMonthVisited: 145,
    cumulativeVisited: 580,
    specialTargetCount: 72,
    specialVisitedCount: 52,
    mainUnvisitedReason: '外出未归',
    cutoffDate: '2026-12-31',
  },
];

export function getMenuLabel(menuId: MenuId): string {
  if (menuId === 'home') return '首页';
  for (const group of MENU_GROUPS) {
    const found = group.children.find((item) => item.id === menuId);
    if (found) return found.label;
  }
  return '首页';
}

export function getMenuMeta(menuId: MenuId): SecondaryMenuItem | undefined {
  for (const group of MENU_GROUPS) {
    const found = group.children.find((item) => item.id === menuId);
    if (found) return found;
  }
  return undefined;
}

export function getParentGroup(menuId: MenuId): PrimaryMenuGroup | undefined {
  return MENU_GROUPS.find((group) => group.children.some((item) => item.id === menuId));
}

export function canRoleViewEvidenceRecord(roleId: RoleId): boolean {
  return roleId !== 'committee_member';
}

export function getEvidenceTargetMenuForRole(roleId: RoleId): MenuId {
  if (roleId === 'grid_worker') {
    return 'evidence_upload';
  }
  return 'evidence_audit';
}

export function canEditPersonArchive(roleId: RoleId): boolean {
  return (
    roleId === 'district_admin' ||
    roleId === 'street_admin' ||
    roleId === 'community_secretary'
  );
}

export function canImportPersonArchive(roleId: RoleId): boolean {
  return roleId === 'district_admin' || roleId === 'street_admin';
}

export function canExportPersonArchive(roleId: RoleId): boolean {
  return (
    roleId === 'district_admin' ||
    roleId === 'street_admin' ||
    roleId === 'community_secretary'
  );
}

export function canManageGridOrHousehold(
  role: RoleDefinition,
  street: string,
  community: string,
  gridCode?: string
): boolean {
  if (role.id === 'district_admin') return true;
  if (role.id === 'street_admin') return street === role.streetScope;
  if (role.id === 'community_secretary' || role.id === 'community_deputy') {
    return street === role.streetScope && community === role.communityScope;
  }
  if (role.id === 'committee_member' || role.id === 'grid_worker') {
    if (!gridCode) return true;
    return (
      street === role.streetScope &&
      community === role.communityScope &&
      Boolean(role.authorizedGridCodes?.includes(gridCode))
    );
  }
  return false;
}

export function canExportHousehold(roleId: RoleId): boolean {
  return (
    roleId === 'district_admin' ||
    roleId === 'street_admin' ||
    roleId === 'community_secretary'
  );
}

export function maskPhoneDisplay(phone?: string): string {
  if (!phone) return '';
  if (phone.includes('*')) return phone;
  if (/^1\d{10}$/.test(phone)) {
    return `${phone.slice(0, 3)}****${phone.slice(7)}`;
  }
  return phone;
}

export function maskPersonNameDisplay(name: string): string {
  if (!name) return '';
  if (name.includes('×')) return name;
  return `${name.slice(0, 1)}××`;
}

export function parseIdCardInfo(idCard: string): {
  valid: boolean;
  birthDate?: string;
  gender?: string;
  error?: string;
} {
  const trimmed = idCard.trim().toUpperCase();
  if (!/^\d{17}[\dX]$/.test(trimmed)) {
    return { valid: false, error: '请输入 18 位有效身份证号' };
  }
  const year = Number(trimmed.slice(6, 10));
  const month = Number(trimmed.slice(10, 12));
  const day = Number(trimmed.slice(12, 14));
  const dateObj = new Date(year, month - 1, day);
  if (
    year < 1940 ||
    year > 2015 ||
    dateObj.getFullYear() !== year ||
    dateObj.getMonth() !== month - 1 ||
    dateObj.getDate() !== day
  ) {
    return { valid: false, error: '身份证号出生日期无效' };
  }
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const checkCodes = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2'];
  let sum = 0;
  for (let i = 0; i < 17; i += 1) {
    sum += Number(trimmed[i]) * weights[i];
  }
  if (checkCodes[sum % 11] !== trimmed[17]) {
    return { valid: false, error: '身份证号校验位不通过' };
  }
  const seq = Number(trimmed[16]);
  const gender = seq % 2 === 1 ? '男' : '女';
  const monthStr = String(month).padStart(2, '0');
  return {
    valid: true,
    birthDate: `${year}.${monthStr}`,
    gender,
  };
}

export function validatePhone11(phone: string): boolean {
  const trimmed = phone.trim();
  return /^1[3-9]\d{9}$/.test(trimmed) || /^1\d{2}\*{4}\d{4}$/.test(trimmed);
}

export function canCreateVisitTask(roleId: RoleId): boolean {
  return (
    roleId === 'district_admin' ||
    roleId === 'street_admin' ||
    roleId === 'community_secretary'
  );
}

export function canDispatchVisitTask(roleId: RoleId): boolean {
  return roleId === 'community_secretary';
}

export function canVerifyVisitRecord(roleId: RoleId): boolean {
  return roleId === 'community_secretary';
}

export function canDisposeAbnormalVisit(roleId: RoleId): boolean {
  return roleId === 'street_admin';
}

export function canResubmitVisitRecord(roleId: RoleId): boolean {
  return roleId === 'grid_worker' || roleId === 'committee_member';
}

export function canExportVisitStats(roleId: RoleId): boolean {
  return (
    roleId === 'district_admin' ||
    roleId === 'street_admin' ||
    roleId === 'community_secretary'
  );
}

export function isVisitRecordInRoleScope(
  role: RoleDefinition,
  record: VisitRecord
): boolean {
  if (role.id === 'district_admin') return true;
  if (role.id === 'street_admin') return record.street === role.streetScope;
  if (role.id === 'community_secretary' || role.id === 'community_deputy') {
    return (
      record.street === role.streetScope &&
      record.community === role.communityScope
    );
  }
  if (role.id === 'committee_member') {
    return (
      record.workerId === role.selfPersonId ||
      Boolean(role.authorizedGridCodes?.includes(record.gridCode))
    );
  }
  if (role.id === 'grid_worker') {
    return record.workerId === role.selfPersonId;
  }
  return false;
}

export function isVisitTaskInRoleScope(
  role: RoleDefinition,
  task: VisitTask
): boolean {
  if (role.id === 'district_admin') return true;
  if (role.id === 'street_admin') return task.street === role.streetScope;
  if (role.id === 'community_secretary' || role.id === 'community_deputy') {
    return (
      task.street === role.streetScope && task.community === role.communityScope
    );
  }
  if (role.id === 'committee_member') {
    return (
      task.primaryWorkerId === role.selfPersonId ||
      Boolean(role.authorizedGridCodes?.includes(task.gridCode))
    );
  }
  if (role.id === 'grid_worker') {
    return task.primaryWorkerId === role.selfPersonId;
  }
  return false;
}
