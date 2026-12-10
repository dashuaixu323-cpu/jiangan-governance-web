import {
  IssueHandleStatus,
  RoleDefinition,
  RoleId,
  VisitRecord,
  isVisitRecordInRoleScope,
} from './platformData';

export type IssueCategory =
  | '安全隐患'
  | '矛盾纠纷'
  | '环境卫生'
  | '民生诉求'
  | '重点人员异常'
  | '其他';

export type IssueRiskLevel = '一般' | '较重' | '重大';

export type IssueHandleLevel =
  | '网格自办'
  | '社区办理'
  | '街道转办'
  | '部门联动'
  | '区级调度';

export const ISSUE_CATEGORIES: IssueCategory[] = [
  '安全隐患',
  '矛盾纠纷',
  '环境卫生',
  '民生诉求',
  '重点人员异常',
  '其他',
];

export const ISSUE_RISK_LEVELS: IssueRiskLevel[] = ['一般', '较重', '重大'];

export const ISSUE_HANDLE_LEVELS: IssueHandleLevel[] = [
  '网格自办',
  '社区办理',
  '街道转办',
  '部门联动',
  '区级调度',
];

export interface IssueHandlingLog {
  logId: string;
  actionType: string;
  timestamp: string;
  actor: string;
  handleLevel?: IssueHandleLevel;
  handler?: string;
  deadline?: string;
  note: string;
}

export interface IssueCallbackRecord {
  callbackId: string;
  callbackDate: string;
  callbackActor: string;
  method: '电话回访' | '入户回访' | '线上回访';
  residentFeedback: string;
  satisfaction: '满意' | '基本满意' | '不满意';
  summary: string;
}

export interface IssueLedgerRecord {
  issueId: string;
  discoveryDate: string;
  sourceVisitId: string;
  sourceVisitCode: string;
  sourceVisitDate: string;
  street: string;
  community: string;
  gridCode: string;
  reporterId: string;
  reporterName: string;
  category: IssueCategory;
  description: string;
  riskLevel: IssueRiskLevel;
  handleLevel?: IssueHandleLevel;
  handlerId?: string;
  handler: string;
  deadline: string;
  closedDate: string;
  result: string;
  status: IssueHandleStatus;
  sourceOrigin: '小程序上报' | 'Web端登记';
  requiresCallback: boolean;
  callbackDeadline?: string;
  handlingLogs: IssueHandlingLog[];
  callbackRecords: IssueCallbackRecord[];
  miniProgramSyncedAt: string;
  archivedBy?: string;
  archivedAt?: string;
}

export interface IssueFilterState {
  street: string;
  community: string;
  dateFrom: string;
  dateTo: string;
  category: string;
  riskLevel: string;
  handleLevel: string;
  status: string;
  keyword: string;
  pendingCallbackOnly: boolean;
}

export const DEFAULT_ISSUE_FILTERS: IssueFilterState = {
  street: '',
  community: '',
  dateFrom: '',
  dateTo: '',
  category: '',
  riskLevel: '',
  handleLevel: '',
  status: '',
  keyword: '',
  pendingCallbackOnly: false,
};

export function computeFiveWorkdaysAfter(dateStr: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return '';
  const parts = dateStr.split('-').map(Number);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  let added = 0;
  while (added < 5) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0 && day !== 6) {
      added += 1;
    }
  }
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export const INITIAL_ISSUE_LEDGER: IssueLedgerRecord[] = [
  {
    issueId: 'WT20261205001',
    discoveryDate: '2026-12-05',
    sourceVisitId: 'VR001',
    sourceVisitCode: '××-××-202612-0001',
    sourceVisitDate: '2026-12-05',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    reporterId: 'P001',
    reporterName: '张××',
    category: '安全隐患',
    description: '楼道堆放杂物、消防通道被占用',
    riskLevel: '一般',
    handleLevel: '社区办理',
    handlerId: 'P002',
    handler: '王××',
    deadline: '2026-12-12',
    closedDate: '2026-12-08',
    result: '已清理并张贴提示',
    status: '已办结',
    sourceOrigin: '小程序上报',
    requiresCallback: true,
    callbackDeadline: '2026-12-15',
    handlingLogs: [
      {
        logId: 'HL-001',
        actionType: '小程序上报',
        timestamp: '2026-12-05 09:30:12',
        actor: '张××',
        note: '入户走访发现楼道堆放纸箱及旧家具占用消防通道，拍照上传并立账。',
      },
      {
        logId: 'HL-002',
        actionType: '分流交办',
        timestamp: '2026-12-05 10:15:00',
        actor: '赵××（社区书记）',
        handleLevel: '社区办理',
        handler: '王××',
        deadline: '2026-12-12',
        note: '交由社区党委副书记王××牵头联合清理并张贴消防安全提示。',
      },
      {
        logId: 'HL-003',
        actionType: '办结反馈',
        timestamp: '2026-12-08 15:20:00',
        actor: '王××',
        note: '已清理并张贴提示，结果同步回原走访记录及小程序端。',
      },
    ],
    callbackRecords: [],
    miniProgramSyncedAt: '2026-12-08 15:20:00',
  },
  {
    issueId: 'WT20261205002',
    discoveryDate: '2026-12-05',
    sourceVisitId: 'VR003',
    sourceVisitCode: '××-××-202612-0003',
    sourceVisitDate: '2026-12-05',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    reporterId: 'P001',
    reporterName: '张××',
    category: '民生诉求',
    description: '申请寒假社区公益托管班名额',
    riskLevel: '一般',
    handleLevel: '社区办理',
    handlerId: 'P004',
    handler: '陈××',
    deadline: '2026-12-12',
    closedDate: '',
    result: '',
    status: '处置中',
    sourceOrigin: '小程序上报',
    requiresCallback: true,
    handlingLogs: [
      {
        logId: 'HL-004',
        actionType: '小程序上报',
        timestamp: '2026-12-05 14:38:00',
        actor: '张××',
        note: '困境儿童家庭提出寒假公益托管班名额申请需求。',
      },
      {
        logId: 'HL-005',
        actionType: '分流交办',
        timestamp: '2026-12-05 16:00:00',
        actor: '赵××（社区书记）',
        handleLevel: '社区办理',
        handler: '陈××',
        deadline: '2026-12-12',
        note: '由两委委员陈××核实报名资格并统筹安排公益托管班名额。',
      },
    ],
    callbackRecords: [],
    miniProgramSyncedAt: '2026-12-05 16:00:00',
  },
  {
    issueId: 'WT20261206001',
    discoveryDate: '2026-12-06',
    sourceVisitId: 'VR002',
    sourceVisitCode: '××-××-202612-0002',
    sourceVisitDate: '2026-12-05',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    reporterId: 'P001',
    reporterName: '张××',
    category: '矛盾纠纷',
    description: '楼上装修噪音引发邻里纠纷，需协调施工时段',
    riskLevel: '较重',
    handler: '—',
    deadline: '—',
    closedDate: '',
    result: '',
    status: '待处置',
    sourceOrigin: '小程序上报',
    requiresCallback: true,
    handlingLogs: [
      {
        logId: 'HL-006',
        actionType: '小程序上报',
        timestamp: '2026-12-06 10:12:00',
        actor: '张××',
        note: '居民反映楼上周末违规装修产生持续噪音，双方情绪较激动，请求社区协调。',
      },
    ],
    callbackRecords: [],
    miniProgramSyncedAt: '2026-12-06 10:12:00',
  },
  {
    issueId: 'WT20261206002',
    discoveryDate: '2026-12-06',
    sourceVisitId: 'VR004',
    sourceVisitCode: '××-××-202612-0004',
    sourceVisitDate: '2026-12-04',
    street: '××街道',
    community: '××社区',
    gridCode: '0102',
    reporterId: 'P002',
    reporterName: '王××',
    category: '重点人员异常',
    description: '特殊人员连续两日未接听随访电话且门锁无开启痕迹',
    riskLevel: '重大',
    handleLevel: '街道转办',
    handler: '街道管理员',
    deadline: '2026-12-07',
    closedDate: '',
    result: '',
    status: '处置中',
    sourceOrigin: '小程序上报',
    requiresCallback: true,
    handlingLogs: [
      {
        logId: 'HL-007',
        actionType: '小程序上报',
        timestamp: '2026-12-06 08:40:00',
        actor: '王××',
        note: '重大风险预警：核查发现重点关注人员失联风险，已于 2 小时内上报街道。',
      },
      {
        logId: 'HL-008',
        actionType: '转办处置',
        timestamp: '2026-12-06 09:05:00',
        actor: '街道管理员',
        handleLevel: '街道转办',
        handler: '街道管理员',
        deadline: '2026-12-07',
        note: '已协同社区民警及家属上门核实人员去向。',
      },
    ],
    callbackRecords: [],
    miniProgramSyncedAt: '2026-12-06 09:05:00',
  },
  {
    issueId: 'WT20261204001',
    discoveryDate: '2026-12-04',
    sourceVisitId: 'VR001',
    sourceVisitCode: '××-××-202612-0001',
    sourceVisitDate: '2026-12-05',
    street: '××街道',
    community: '××社区',
    gridCode: '××××',
    reporterId: 'P001',
    reporterName: '张××',
    category: '环境卫生',
    description: '单元门口分类垃圾桶破损溢流',
    riskLevel: '一般',
    handleLevel: '网格自办',
    handlerId: 'P001',
    handler: '张××',
    deadline: '2026-12-06',
    closedDate: '2026-12-05',
    result: '已协同物业更换分类垃圾桶并冲洗周边地面',
    status: '已回访',
    sourceOrigin: '小程序上报',
    requiresCallback: true,
    callbackDeadline: '2026-12-12',
    handlingLogs: [
      {
        logId: 'HL-009',
        actionType: '小程序上报',
        timestamp: '2026-12-04 16:10:00',
        actor: '张××',
        note: '巡查发现单元门口垃圾桶破损溢流，登记网格自办。',
      },
      {
        logId: 'HL-010',
        actionType: '办结反馈',
        timestamp: '2026-12-05 11:30:00',
        actor: '张××',
        handleLevel: '网格自办',
        handler: '张××',
        note: '已协同物业更换垃圾桶并冲洗地面。',
      },
    ],
    callbackRecords: [
      {
        callbackId: 'CB-001',
        callbackDate: '2026-12-06',
        callbackActor: '赵××（社区书记）',
        method: '入户回访',
        residentFeedback: '单元门前已恢复整洁，新垃圾桶密封良好',
        satisfaction: '满意',
        summary: '居民对处理时效与环境改善表示满意。',
      },
    ],
    miniProgramSyncedAt: '2026-12-06 14:20:00',
  },
  {
    issueId: 'WT20261203001',
    discoveryDate: '2026-12-03',
    sourceVisitId: 'VR009',
    sourceVisitCode: '××-××-202612-0009',
    sourceVisitDate: '2026-12-06',
    street: '××街道',
    community: '××东社区',
    gridCode: '0201',
    reporterId: 'P005',
    reporterName: '周××',
    category: '其他',
    description: '空置房屋外墙雨水管松动渗水',
    riskLevel: '一般',
    handleLevel: '部门联动',
    handlerId: 'P005',
    handler: '周××',
    deadline: '2026-12-10',
    closedDate: '2026-12-06',
    result: '已联动区房管所及物业加固更换外墙雨水管',
    status: '已归档',
    sourceOrigin: 'Web端登记',
    requiresCallback: false,
    handlingLogs: [
      {
        logId: 'HL-011',
        actionType: 'Web端登记',
        timestamp: '2026-12-03 10:00:00',
        actor: '周××',
        note: '登记外墙雨水管松动渗水隐患。',
      },
      {
        logId: 'HL-012',
        actionType: '分流交办',
        timestamp: '2026-12-03 11:20:00',
        actor: '街道管理员',
        handleLevel: '部门联动',
        handler: '周××',
        deadline: '2026-12-10',
        note: '联动房管部门与物业修缮。',
      },
      {
        logId: 'HL-013',
        actionType: '办结反馈',
        timestamp: '2026-12-06 17:00:00',
        actor: '周××',
        note: '已完成加固更换并验收。',
      },
    ],
    callbackRecords: [
      {
        callbackId: 'CB-002',
        callbackDate: '2026-12-06',
        callbackActor: '街道管理员',
        method: '电话回访',
        residentFeedback: '楼下住户反映渗水现象已消除',
        satisfaction: '满意',
        summary: '确认修缮到位，予以归档。',
      },
    ],
    miniProgramSyncedAt: '2026-12-06 17:15:00',
    archivedBy: '街道管理员',
    archivedAt: '2026-12-06',
  },
  {
    issueId: 'WT20261202001',
    discoveryDate: '2026-12-02',
    sourceVisitId: 'VR010',
    sourceVisitCode: '××-××-202612-0010',
    sourceVisitDate: '2026-12-07',
    street: '××二街道',
    community: '××三社区',
    gridCode: '0301',
    reporterId: 'P006',
    reporterName: '刘××',
    category: '矛盾纠纷',
    description: '老旧小区停车位规划边界争议',
    riskLevel: '较重',
    handleLevel: '区级调度',
    handlerId: 'P006',
    handler: '刘××',
    deadline: '2026-12-15',
    closedDate: '',
    result: '',
    status: '处置中',
    sourceOrigin: 'Web端登记',
    requiresCallback: true,
    handlingLogs: [
      {
        logId: 'HL-014',
        actionType: 'Web端登记',
        timestamp: '2026-12-02 15:00:00',
        actor: '刘××',
        note: '收集居民对停车位规划边界诉求并申请区级统筹调度。',
      },
      {
        logId: 'HL-015',
        actionType: '分流交办',
        timestamp: '2026-12-03 09:30:00',
        actor: '区级管理员',
        handleLevel: '区级调度',
        handler: '刘××',
        deadline: '2026-12-15',
        note: '纳入区级住建、交管联合协调清单办理。',
      },
    ],
    callbackRecords: [],
    miniProgramSyncedAt: '2026-12-03 09:30:00',
  },
];

export function isIssueInRoleScope(
  role: RoleDefinition,
  issue: IssueLedgerRecord,
  visitRecords: VisitRecord[]
): boolean {
  if (role.id === 'district_admin') return true;
  if (role.id === 'street_admin') return issue.street === role.streetScope;
  if (role.id === 'community_secretary' || role.id === 'community_deputy') {
    return (
      issue.street === role.streetScope &&
      issue.community === role.communityScope
    );
  }
  const sourceVisit = visitRecords.find((v) => v.visitId === issue.sourceVisitId);
  if (sourceVisit && isVisitRecordInRoleScope(role, sourceVisit)) {
    return true;
  }
  if (role.id === 'committee_member') {
    return (
      issue.reporterId === role.selfPersonId ||
      issue.handlerId === role.selfPersonId ||
      Boolean(role.authorizedGridCodes?.includes(issue.gridCode))
    );
  }
  if (role.id === 'grid_worker') {
    return (
      issue.reporterId === role.selfPersonId ||
      issue.handlerId === role.selfPersonId
    );
  }
  return false;
}

export function canDispatchIssue(
  role: RoleDefinition,
  issue: IssueLedgerRecord
): boolean {
  if (issue.status !== '待处置' && issue.status !== '处置中') return false;
  if (role.id === 'district_admin') return true;
  if (role.id === 'street_admin') {
    return (
      issue.street === role.streetScope &&
      issue.handleLevel !== '区级调度'
    );
  }
  if (role.id === 'community_secretary') {
    return (
      issue.street === role.streetScope &&
      issue.community === role.communityScope &&
      (issue.status === '待处置' ||
        issue.handleLevel === '网格自办' ||
        issue.handleLevel === '社区办理')
    );
  }
  return false;
}

export function canCompleteIssue(
  role: RoleDefinition,
  issue: IssueLedgerRecord
): boolean {
  if (issue.status !== '处置中') return false;
  if (role.id === 'district_admin') {
    return issue.handleLevel === '区级调度';
  }
  if (role.id === 'street_admin') {
    return (
      issue.street === role.streetScope &&
      (issue.handleLevel === '街道转办' || issue.handleLevel === '部门联动')
    );
  }
  if (role.id === 'community_secretary') {
    return (
      issue.street === role.streetScope &&
      issue.community === role.communityScope &&
      (issue.handleLevel === '社区办理' || issue.handleLevel === '网格自办')
    );
  }
  if (role.id === 'community_deputy') {
    return (
      issue.street === role.streetScope &&
      issue.community === role.communityScope &&
      issue.handleLevel === '社区办理' &&
      issue.handlerId === 'P002'
    );
  }
  if (role.id === 'committee_member') {
    return issue.handlerId === role.selfPersonId;
  }
  if (role.id === 'grid_worker') {
    return issue.handlerId === role.selfPersonId;
  }
  return false;
}

export function canCallbackIssue(
  role: RoleDefinition,
  issue: IssueLedgerRecord
): boolean {
  if (issue.status !== '已办结') return false;
  if (role.id === 'district_admin') return true;
  if (role.id === 'street_admin') return issue.street === role.streetScope;
  if (role.id === 'community_secretary' || role.id === 'community_deputy') {
    return (
      issue.street === role.streetScope &&
      issue.community === role.communityScope
    );
  }
  return false;
}

export function canArchiveIssue(
  role: RoleDefinition,
  issue: IssueLedgerRecord
): boolean {
  const readyByStatus =
    issue.status === '已回访' ||
    (issue.status === '已办结' && !issue.requiresCallback);
  if (!readyByStatus) return false;
  if (role.id === 'district_admin') {
    return issue.handleLevel === '区级调度' || issue.status === '已回访';
  }
  if (role.id === 'street_admin') {
    return (
      issue.street === role.streetScope &&
      (issue.handleLevel === '街道转办' ||
        issue.handleLevel === '部门联动' ||
        issue.status === '已回访')
    );
  }
  if (role.id === 'community_secretary') {
    return (
      issue.street === role.streetScope &&
      issue.community === role.communityScope &&
      (issue.handleLevel === '网格自办' || issue.handleLevel === '社区办理')
    );
  }
  return false;
}

export function canReportMiniProgramIssue(roleId: RoleId): boolean {
  return roleId === 'grid_worker' || roleId === 'committee_member';
}
