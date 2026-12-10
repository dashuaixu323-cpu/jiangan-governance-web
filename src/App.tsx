import { useState } from 'react';
import { AssessmentApprovalView } from './components/AssessmentApprovalView';
import { AssessmentRulesView } from './components/AssessmentRulesView';
import { AssessmentScoringView } from './components/AssessmentScoringView';
import { AssessmentStatsView } from './components/AssessmentStatsView';
import { EvidenceAuditView } from './components/EvidenceAuditView';
import { EvidenceUploadView } from './components/EvidenceUploadView';
import { GridManageView } from './components/GridManageView';
import { HomeView } from './components/HomeView';
import { HouseholdRegistryView } from './components/HouseholdRegistryView';
import { IssueLedgerView } from './components/IssueLedgerView';
import { ModuleStubView } from './components/ModuleStubView';
import { PersonArchiveView } from './components/PersonArchiveView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { VisitLedgerView } from './components/VisitLedgerView';
import { VisitStatsView } from './components/VisitStatsView';
import { VisitTaskView } from './components/VisitTaskView';
import { VisitTrackView } from './components/VisitTrackView';
import {
  AnnualPersonAssessment,
  AssessmentBatch,
  AssessmentGrade,
  AssessmentObjection,
  AssessmentRuleVersion,
  AssessmentStatus,
  EvidenceAuditConclusion,
  EvidenceAuditSummary,
  EvidenceSubmissionItem,
  HistoricalArchiveRow,
  HistoricalDistributionRow,
  INITIAL_ANNUAL_ASSESSMENTS,
  INITIAL_ASSESSMENT_BATCHES,
  INITIAL_EVIDENCE_AUDITS,
  INITIAL_EVIDENCE_SUBMISSIONS,
  INITIAL_HISTORICAL_ARCHIVES,
  INITIAL_HISTORICAL_DISTRIBUTIONS,
  INITIAL_QUARTERLY_SCORES,
  INITIAL_RULE_VERSIONS,
  QuarterlyPersonScore,
  computeQuarterlyAggregate,
  determineAssessmentGrade,
} from './data/assessmentData';
import {
  DEFAULT_ISSUE_FILTERS,
  INITIAL_ISSUE_LEDGER,
  IssueCallbackRecord,
  IssueCategory,
  IssueFilterState,
  IssueHandleLevel,
  IssueLedgerRecord,
  IssueRiskLevel,
  computeFiveWorkdaysAfter,
} from './data/issueData';
import {
  GridBindingRecord,
  GridRecord,
  GroupId,
  HouseholdRecord,
  INITIAL_GRIDS,
  INITIAL_GRID_BINDINGS,
  INITIAL_HOUSEHOLDS,
  INITIAL_PERSONS,
  INITIAL_VISIT_RECORDS,
  INITIAL_VISIT_TASKS,
  MenuId,
  NavigationContext,
  PendingGridBindingChange,
  PersonRecord,
  ROLES,
  ROLE_VISIBLE_MENUS,
  RoleId,
  VisitRecord,
  VisitTask,
  canDispatchVisitTask,
  getParentGroup,
} from './data/platformData';

export default function App() {
  const [roleId, setRoleId] = useState<RoleId>('street_admin');
  const [navContext, setNavContext] = useState<NavigationContext>({
    menuId: 'home',
  });
  const [expandedGroups, setExpandedGroups] = useState<Record<GroupId, boolean>>({
    person_grid: true,
    visit_manage: true,
    issue_handle: true,
    assessment_manage: true,
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [persons, setPersons] = useState<PersonRecord[]>(INITIAL_PERSONS);
  const [grids, setGrids] = useState<GridRecord[]>(INITIAL_GRIDS);
  const [bindings, setBindings] = useState<GridBindingRecord[]>(INITIAL_GRID_BINDINGS);
  const [pendingChanges, setPendingChanges] = useState<PendingGridBindingChange[]>([]);
  const [households, setHouseholds] = useState<HouseholdRecord[]>(INITIAL_HOUSEHOLDS);
  const [visitTasks, setVisitTasks] = useState<VisitTask[]>(INITIAL_VISIT_TASKS);
  const [visitRecords, setVisitRecords] = useState<VisitRecord[]>(INITIAL_VISIT_RECORDS);
  const [issues, setIssues] = useState<IssueLedgerRecord[]>(INITIAL_ISSUE_LEDGER);
  const [issueFilters, setIssueFilters] = useState<IssueFilterState>(
    DEFAULT_ISSUE_FILTERS
  );

  const [ruleVersions, setRuleVersions] = useState<AssessmentRuleVersion[]>(
    INITIAL_RULE_VERSIONS
  );
  const [assessmentBatches, setAssessmentBatches] = useState<AssessmentBatch[]>(
    INITIAL_ASSESSMENT_BATCHES
  );
  const [evidenceSubmissions, setEvidenceSubmissions] = useState<EvidenceSubmissionItem[]>(
    INITIAL_EVIDENCE_SUBMISSIONS
  );
  const [evidenceAudits, setEvidenceAudits] = useState<EvidenceAuditSummary[]>(
    INITIAL_EVIDENCE_AUDITS
  );
  const [quarterlyScores, setQuarterlyScores] = useState<QuarterlyPersonScore[]>(
    INITIAL_QUARTERLY_SCORES
  );
  const [annualAssessments, setAnnualAssessments] = useState<AnnualPersonAssessment[]>(
    INITIAL_ANNUAL_ASSESSMENTS
  );
  const [historicalArchives, setHistoricalArchives] = useState<HistoricalArchiveRow[]>(
    INITIAL_HISTORICAL_ARCHIVES
  );
  const [historicalDistributions] = useState<HistoricalDistributionRow[]>(
    INITIAL_HISTORICAL_DISTRIBUTIONS
  );

  const currentRole = ROLES.find((r) => r.id === roleId) ?? ROLES[0];

  const handleToggleGroup = (groupId: GroupId, forceExpand?: boolean) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: forceExpand !== undefined ? forceExpand : !prev[groupId],
    }));
  };

  const handleNavigate = (nextCtx: NavigationContext) => {
    const allowedMenus = new Set(ROLE_VISIBLE_MENUS[roleId]);
    if (nextCtx.menuId !== 'home' && !allowedMenus.has(nextCtx.menuId)) {
      return;
    }
    const parent = getParentGroup(nextCtx.menuId);
    if (parent) {
      setExpandedGroups((prev) => ({
        ...prev,
        [parent.id]: true,
      }));
    }
    setNavContext(nextCtx);
  };

  const handleSelectMenu = (menuId: MenuId) => {
    handleNavigate({ menuId });
  };

  const handleChangeRole = (nextRoleId: RoleId) => {
    setRoleId(nextRoleId);
    setIssueFilters(DEFAULT_ISSUE_FILTERS);
    const allowedMenus = new Set(ROLE_VISIBLE_MENUS[nextRoleId]);
    if (!allowedMenus.has(navContext.menuId)) {
      setNavContext({ menuId: 'home' });
    } else {
      setNavContext({ menuId: navContext.menuId });
    }
  };

  const handleSavePerson = (person: PersonRecord, isNew: boolean) => {
    setPersons((prev) =>
      isNew
        ? [person, ...prev]
        : prev.map((p) => (p.personId === person.personId ? person : p))
    );
  };

  const handleBatchImportPersons = (imported: PersonRecord[]) => {
    setPersons((prev) => [...imported, ...prev]);
  };

  const handleUpdateGrid = (updated: GridRecord) => {
    setGrids((prev) =>
      prev.map((g) => (g.gridId === updated.gridId ? updated : g))
    );
  };

  const executeBindingMutation = (
    gridId: string,
    gridCode: string,
    personId: string,
    personName: string,
    actionType: '新增绑定' | '调整绑定' | '解除绑定',
    targetRole?: '主责' | '协办'
  ) => {
    setBindings((prev) => {
      let next = [...prev];
      if (actionType === '新增绑定' && targetRole) {
        if (targetRole === '主责') {
          next = next.map((b) =>
            b.gridId === gridId ? { ...b, responsibilityRole: '协办' } : b
          );
        }
        next.push({
          bindingId: `B-${Date.now()}`,
          gridId,
          personId,
          responsibilityRole: targetRole,
        });
      } else if (actionType === '调整绑定' && targetRole) {
        if (targetRole === '主责') {
          next = next.map((b) =>
            b.gridId === gridId ? { ...b, responsibilityRole: '协办' } : b
          );
        }
        next = next.map((b) =>
          b.gridId === gridId && b.personId === personId
            ? { ...b, responsibilityRole: targetRole }
            : b
        );
      } else if (actionType === '解除绑定') {
        next = next.filter(
          (b) => !(b.gridId === gridId && b.personId === personId)
        );
      }
      return next;
    });

    if (actionType === '新增绑定' || (actionType === '调整绑定' && targetRole === '主责')) {
      setPersons((prev) =>
        prev.map((p) =>
          p.personId === personId ? { ...p, contactGrid: gridCode } : p
        )
      );
      if (targetRole === '主责') {
        setGrids((prev) =>
          prev.map((g) =>
            g.gridId === gridId ? { ...g, primaryWorkerName: personName } : g
          )
        );
      }
    } else if (actionType === '解除绑定') {
      setPersons((prev) =>
        prev.map((p) =>
          p.personId === personId && p.contactGrid === gridCode
            ? { ...p, contactGrid: '—' }
            : p
        )
      );
    }
  };

  const handleApplyBindingChange = (
    change: Omit<PendingGridBindingChange, 'changeId' | 'submittedAt' | 'status'>,
    immediate: boolean
  ) => {
    if (immediate) {
      executeBindingMutation(
        change.gridId,
        change.gridCode,
        change.personId,
        change.personName,
        change.actionType,
        change.targetRole
      );
      return;
    }

    const newPending: PendingGridBindingChange = {
      ...change,
      changeId: `PBC-${Date.now()}`,
      submittedAt: new Date().toISOString().slice(0, 10),
      status: '待街道管理员审核',
    };
    setPendingChanges((prev) => [newPending, ...prev]);
  };

  const handleReviewPendingChange = (changeId: string, approved: boolean) => {
    const target = pendingChanges.find((c) => c.changeId === changeId);
    if (!target) return;
    setPendingChanges((prev) =>
      prev.map((c) =>
        c.changeId === changeId
          ? { ...c, status: approved ? '已通过' : '已驳回' }
          : c
      )
    );
    if (approved) {
      executeBindingMutation(
        target.gridId,
        target.gridCode,
        target.personId,
        target.personName,
        target.actionType,
        target.targetRole
      );
    }
  };

  const handleSaveHousehold = (record: HouseholdRecord, isNew: boolean) => {
    setHouseholds((prev) =>
      isNew
        ? [record, ...prev]
        : prev.map((h) => (h.houseId === record.houseId ? record : h))
    );
  };

  const handleCreateVisitTasks = (newTasks: VisitTask[]) => {
    const normalized = canDispatchVisitTask(roleId)
      ? newTasks
      : newTasks.map((t) => ({
          ...t,
          dispatchStatus: '待下发' as const,
          confirmedBy: undefined,
          confirmedAt: undefined,
        }));
    setVisitTasks((prev) => [...normalized, ...prev]);
  };

  const handleDispatchVisitTask = (taskId: string, confirmedBy: string) => {
    if (!canDispatchVisitTask(roleId)) return;
    setVisitTasks((prev) =>
      prev.map((t) =>
        t.taskId === taskId
          ? {
              ...t,
              dispatchStatus: '已下发',
              confirmedBy,
              confirmedAt: new Date().toISOString().slice(0, 10),
            }
          : t
      )
    );
  };

  const handleConfirmVisitRecord = (visitId: string) => {
    setVisitRecords((prev) =>
      prev.map((vr) =>
        vr.visitId === visitId
          ? {
              ...vr,
              visitStatus: '已确认',
              correctionStatus: '无',
              returnReason: undefined,
            }
          : vr
      )
    );
  };

  const handleReturnVisitForCorrection = (visitId: string, reason: string) => {
    setVisitRecords((prev) =>
      prev.map((vr) =>
        vr.visitId === visitId
          ? {
              ...vr,
              correctionStatus: '待补正',
              returnReason: reason,
            }
          : vr
      )
    );
  };

  const handleResubmitVisitRecord = (visitId: string, updatedSummary: string) => {
    setVisitRecords((prev) =>
      prev.map((vr) =>
        vr.visitId === visitId
          ? {
              ...vr,
              visitStatus: '已完成',
              correctionStatus: '已重提',
              summary: updatedSummary || vr.summary,
              submitTime: `${vr.visitDate} 18:10:00`,
            }
          : vr
      )
    );
  };

  const handleDisposeAbnormalVisit = (
    visitId: string,
    action: '确认有效' | '判定无效' | '退回补正',
    note?: string
  ) => {
    setVisitRecords((prev) =>
      prev.map((vr) => {
        if (vr.visitId !== visitId) return vr;
        if (action === '确认有效') {
          return {
            ...vr,
            visitStatus: '已确认',
            abnormalConclusion: '确认有效',
            isInvalidated: false,
          };
        }
        if (action === '判定无效') {
          return {
            ...vr,
            abnormalConclusion: '判定无效',
            isInvalidated: true,
          };
        }
        return {
          ...vr,
          correctionStatus: '待补正',
          returnReason: note,
        };
      })
    );
  };

  const getSyncTimestamp = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mi = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    return `2026-12-08 ${hh}:${mi}:${ss}`;
  };

  const syncIssueStatusToVisit = (
    sourceVisitId: string,
    issueId: string,
    handleStatus: IssueLedgerRecord['status'],
    closedDate?: string
  ) => {
    setVisitRecords((prev) =>
      prev.map((vr) => {
        if (vr.visitId !== sourceVisitId) return vr;
        return {
          ...vr,
          linkedIssues: vr.linkedIssues.map((li) =>
            li.issueId === issueId
              ? {
                  ...li,
                  handleStatus,
                  closedDate: closedDate ?? li.closedDate,
                }
              : li
          ),
        };
      })
    );
  };

  const handleDispatchIssue = (
    issueId: string,
    payload: {
      handleLevel: IssueHandleLevel;
      handlerId?: string;
      handler: string;
      deadline: string;
      note: string;
      isTransfer: boolean;
    }
  ) => {
    const target = issues.find((i) => i.issueId === issueId);
    if (!target) return;
    const syncedAt = getSyncTimestamp();
    setIssues((prev) =>
      prev.map((item) =>
        item.issueId === issueId
          ? {
              ...item,
              handleLevel: payload.handleLevel,
              handlerId: payload.handlerId,
              handler: payload.handler,
              deadline: payload.deadline,
              status: '处置中',
              miniProgramSyncedAt: syncedAt,
              handlingLogs: [
                ...item.handlingLogs,
                {
                  logId: `HL-${Date.now()}`,
                  actionType: payload.isTransfer ? '转办处置' : '分流交办',
                  timestamp: syncedAt,
                  actor: currentRole.name,
                  handleLevel: payload.handleLevel,
                  handler: payload.handler,
                  deadline: payload.deadline,
                  note:
                    payload.note ||
                    `交办至${payload.handleLevel}，承办人 ${payload.handler}。`,
                },
              ],
            }
          : item
      )
    );
    syncIssueStatusToVisit(target.sourceVisitId, issueId, '处置中');
  };

  const handleCompleteIssue = (
    issueId: string,
    payload: {
      result: string;
      closedDate: string;
    }
  ) => {
    const target = issues.find((i) => i.issueId === issueId);
    if (!target) return;
    const syncedAt = getSyncTimestamp();
    const callbackDeadline = target.requiresCallback
      ? computeFiveWorkdaysAfter(payload.closedDate)
      : undefined;
    setIssues((prev) =>
      prev.map((item) =>
        item.issueId === issueId
          ? {
              ...item,
              result: payload.result,
              closedDate: payload.closedDate,
              status: '已办结',
              callbackDeadline,
              miniProgramSyncedAt: syncedAt,
              handlingLogs: [
                ...item.handlingLogs,
                {
                  logId: `HL-${Date.now()}`,
                  actionType: '办结反馈',
                  timestamp: syncedAt,
                  actor: currentRole.name,
                  handleLevel: item.handleLevel,
                  handler: item.handler,
                  note: `${payload.result}（处理结果已回写原走访记录及小程序）`,
                },
              ],
            }
          : item
      )
    );
    syncIssueStatusToVisit(
      target.sourceVisitId,
      issueId,
      '已办结',
      payload.closedDate
    );
  };

  const handleAddIssueCallback = (
    issueId: string,
    callback: Omit<IssueCallbackRecord, 'callbackId'>
  ) => {
    const target = issues.find((i) => i.issueId === issueId);
    if (!target) return;
    const syncedAt = getSyncTimestamp();
    setIssues((prev) =>
      prev.map((item) =>
        item.issueId === issueId
          ? {
              ...item,
              status: '已回访',
              miniProgramSyncedAt: syncedAt,
              callbackRecords: [
                ...item.callbackRecords,
                {
                  ...callback,
                  callbackId: `CB-${Date.now()}`,
                },
              ],
              handlingLogs: [
                ...item.handlingLogs,
                {
                  logId: `HL-${Date.now()}`,
                  actionType: '登记回访',
                  timestamp: syncedAt,
                  actor: callback.callbackActor,
                  note: `${callback.method} · 群众评价：${callback.satisfaction}（${callback.residentFeedback}）`,
                },
              ],
            }
          : item
      )
    );
    syncIssueStatusToVisit(target.sourceVisitId, issueId, '已回访');
  };

  const handleArchiveIssue = (issueId: string) => {
    const target = issues.find((i) => i.issueId === issueId);
    if (!target) return;
    const syncedAt = getSyncTimestamp();
    const today = syncedAt.slice(0, 10);
    setIssues((prev) =>
      prev.map((item) =>
        item.issueId === issueId
          ? {
              ...item,
              status: '已归档',
              archivedBy: currentRole.name,
              archivedAt: today,
              miniProgramSyncedAt: syncedAt,
              handlingLogs: [
                ...item.handlingLogs,
                {
                  logId: `HL-${Date.now()}`,
                  actionType: '确认归档',
                  timestamp: syncedAt,
                  actor: currentRole.name,
                  note: '已完成核验归档，全流程数据同步至原走访台账。',
                },
              ],
            }
          : item
      )
    );
    syncIssueStatusToVisit(target.sourceVisitId, issueId, '已归档');
  };

  const handleReportMiniProgramIssue = (payload: {
    sourceVisitId: string;
    category: IssueCategory;
    riskLevel: IssueRiskLevel;
    description: string;
  }): IssueLedgerRecord => {
    const sourceVisit = visitRecords.find(
      (v) => v.visitId === payload.sourceVisitId
    );
    const todayCompact = '20261208';
    const existingCountToday = issues.filter((i) =>
      i.issueId.startsWith(`WT${todayCompact}`)
    ).length;
    const issueId = `WT${todayCompact}${String(existingCountToday + 1).padStart(
      3,
      '0'
    )}`;
    const discoveryDate = '2026-12-08';
    const syncedAt = getSyncTimestamp();
    const reporterPerson = persons.find(
      (p) => p.personId === currentRole.selfPersonId
    );

    const created: IssueLedgerRecord = {
      issueId,
      discoveryDate,
      sourceVisitId: sourceVisit?.visitId ?? payload.sourceVisitId,
      sourceVisitCode: sourceVisit?.visitCode ?? '××-××-202612-0001',
      sourceVisitDate: sourceVisit?.visitDate ?? discoveryDate,
      street: sourceVisit?.street ?? currentRole.streetScope ?? '××街道',
      community:
        sourceVisit?.community ?? currentRole.communityScope ?? '××社区',
      gridCode: sourceVisit?.gridCode ?? '××××',
      reporterId: reporterPerson?.personId ?? currentRole.selfPersonId ?? 'P001',
      reporterName: reporterPerson?.name ?? currentRole.name,
      category: payload.category,
      description: payload.description,
      riskLevel: payload.riskLevel,
      handler: '—',
      deadline: '—',
      closedDate: '',
      result: '',
      status: '待处置',
      sourceOrigin: '小程序上报',
      requiresCallback: true,
      handlingLogs: [
        {
          logId: `HL-${Date.now()}`,
          actionType: '小程序上报',
          timestamp: syncedAt,
          actor: reporterPerson?.name ?? currentRole.name,
          note:
            payload.riskLevel === '重大'
              ? `${payload.description}（重大风险预警：须在2小时内上报）`
              : payload.description,
        },
      ],
      callbackRecords: [],
      miniProgramSyncedAt: syncedAt,
    };

    setIssues((prev) => [created, ...prev]);
    if (sourceVisit) {
      setVisitRecords((prev) =>
        prev.map((vr) =>
          vr.visitId === sourceVisit.visitId
            ? {
                ...vr,
                linkedIssues: [
                  ...vr.linkedIssues,
                  {
                    issueId: created.issueId,
                    category: created.category,
                    description: created.description,
                    handleStatus: '待处置',
                  },
                ],
              }
            : vr
        )
      );
    }
    return created;
  };

  const handleSaveNewRuleVersion = (nextVersion: AssessmentRuleVersion) => {
    setRuleVersions((prev) => [...prev, nextVersion]);
  };

  const handleCreateBatch = (batch: AssessmentBatch) => {
    setAssessmentBatches((prev) => [batch, ...prev]);
  };

  const handleUpdateBatchStatus = (batchId: string, nextStatus: AssessmentStatus) => {
    setAssessmentBatches((prev) =>
      prev.map((b) => (b.batchId === batchId ? { ...b, status: nextStatus } : b))
    );
  };

  const handleUploadSubmissionFile = (
    submissionId: string,
    fileName: string,
    fileSize: string,
    isCorrection: boolean
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const targetItem = evidenceSubmissions.find(
      (s) => s.submissionId === submissionId
    );
    const nextSubmissions = evidenceSubmissions.map((s) => {
      if (s.submissionId !== submissionId) return s;
      const shouldLogCorrection = isCorrection || Boolean(s.returnReason);
      const nextLogs = shouldLogCorrection
        ? [
            ...(s.auditLogs ?? []),
            {
              logId: `AL-${Date.now()}`,
              type: '补正提交' as const,
              content: `已补正上传：${fileName}`,
              actor: s.personName,
              createdAt: today,
              fileName,
            },
          ]
        : s.auditLogs ?? [];
      return {
        ...s,
        fileName,
        fileSize,
        uploadedAt: today,
        status: shouldLogCorrection ? ('已补正' as const) : ('已提交' as const),
        returnReason: undefined,
        auditLogs: nextLogs,
      };
    });
    setEvidenceSubmissions(nextSubmissions);

    if (targetItem) {
      const personItems = nextSubmissions.filter(
        (s) =>
          s.batchId === targetItem.batchId && s.personId === targetItem.personId
      );
      const submittedCount = personItems.filter(
        (s) =>
          s.status !== '未提交' &&
          s.status !== '随测评延期' &&
          s.status !== '已退回' &&
          s.templateSeq <= 8
      ).length;
      setEvidenceAudits((prev) =>
        prev.map((a) =>
          a.batchId === targetItem.batchId && a.personId === targetItem.personId
            ? {
                ...a,
                submittedCount,
                missingDesc: isCorrection ? '已补正重新提交，待复审' : a.missingDesc,
                conclusion: '待审核',
              }
            : a
        )
      );
    }
  };

  const handleAuditEvidenceItem = (
    submissionId: string,
    action: 'approve' | 'return',
    reviewerName: string,
    content: string
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const targetItem = evidenceSubmissions.find(
      (s) => s.submissionId === submissionId
    );
    const nextSubmissions = evidenceSubmissions.map((s) => {
      if (s.submissionId !== submissionId) return s;
      const nextLog = {
        logId: `AL-${Date.now()}`,
        type: action === 'return' ? ('退回补正' as const) : ('审核通过' as const),
        content,
        actor: reviewerName,
        createdAt: today,
      };
      if (action === 'approve') {
        return {
          ...s,
          status: '审核通过' as const,
          returnReason: undefined,
          formalReview: '齐全、规范',
          substantiveReview: '真实、有效',
          reviewedBy: reviewerName,
          reviewedAt: today,
          auditLogs: [...(s.auditLogs ?? []), nextLog],
        };
      }
      return {
        ...s,
        status: '已退回' as const,
        returnReason: content,
        reviewedBy: reviewerName,
        reviewedAt: today,
        auditLogs: [...(s.auditLogs ?? []), nextLog],
      };
    });
    setEvidenceSubmissions(nextSubmissions);

    if (targetItem) {
      const personItems = nextSubmissions.filter(
        (s) =>
          s.batchId === targetItem.batchId && s.personId === targetItem.personId
      );
      const submittedCount = personItems.filter(
        (s) =>
          s.status !== '未提交' &&
          s.status !== '随测评延期' &&
          s.status !== '已退回' &&
          s.templateSeq <= 8
      ).length;
      setEvidenceAudits((prev) =>
        prev.map((a) => {
          if (
            a.batchId !== targetItem.batchId ||
            a.personId !== targetItem.personId
          ) {
            return a;
          }
          if (action === 'return') {
            return {
              ...a,
              submittedCount,
              missingDesc: `第${targetItem.templateSeq}项退回补正：${content}`,
              conclusion: '待审核',
            };
          }
          const clearedReturnPrefix = a.missingDesc.startsWith(
            `第${targetItem.templateSeq}项退回补正：`
          )
            ? '无'
            : a.missingDesc;
          return {
            ...a,
            submittedCount,
            missingDesc: clearedReturnPrefix,
          };
        })
      );
    }
  };

  const handleSaveAuditSummary = (
    recordId: string,
    updates: {
      missingDesc: string;
      formalReview: string;
      substantiveReview: string;
      conclusion: EvidenceAuditConclusion;
      reviewer: string;
      failReason?: string;
      returnedSubmissionIds?: string[];
    }
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const targetSummary = evidenceAudits.find((a) => a.recordId === recordId);
    let nextSubmissions = evidenceSubmissions;
    let returnedNames: string[] | undefined;

    if (
      updates.conclusion === '不通过' &&
      updates.returnedSubmissionIds &&
      updates.returnedSubmissionIds.length > 0
    ) {
      const idSet = new Set(updates.returnedSubmissionIds);
      const reasonText = updates.failReason?.trim() || updates.missingDesc;
      returnedNames = evidenceSubmissions
        .filter((s) => idSet.has(s.submissionId))
        .map((s) => s.materialName);

      nextSubmissions = evidenceSubmissions.map((s) => {
        if (!idSet.has(s.submissionId)) return s;
        return {
          ...s,
          status: '已退回' as const,
          returnReason: reasonText,
          reviewedBy: updates.reviewer,
          reviewedAt: today,
          auditLogs: [
            ...(s.auditLogs ?? []),
            {
              logId: `AL-${Date.now()}-${s.templateSeq}`,
              type: '退回补正' as const,
              content: reasonText,
              actor: updates.reviewer,
              createdAt: today,
            },
          ],
        };
      });
      setEvidenceSubmissions(nextSubmissions);
    }

    const updatedSubmittedCount = targetSummary
      ? nextSubmissions.filter(
          (s) =>
            s.batchId === targetSummary.batchId &&
            s.personId === targetSummary.personId &&
            s.status !== '未提交' &&
            s.status !== '随测评延期' &&
            s.status !== '已退回' &&
            s.templateSeq <= 8
        ).length
      : undefined;

    setEvidenceAudits((prev) =>
      prev.map((a) =>
        a.recordId === recordId
          ? {
              ...a,
              submittedCount: updatedSubmittedCount ?? a.submittedCount,
              missingDesc: updates.missingDesc,
              formalReview: updates.formalReview,
              substantiveReview: updates.substantiveReview,
              conclusion: updates.conclusion,
              reviewer: updates.reviewer,
              reviewDate: today,
              failReason:
                updates.conclusion === '不通过' ? updates.failReason : undefined,
              returnedMaterialNames:
                updates.conclusion === '不通过' ? returnedNames : undefined,
            }
          : a
      )
    );
  };

  const handleSaveQuarterlyScore = (updated: QuarterlyPersonScore) => {
    const agg = computeQuarterlyAggregate(
      updated.streetScore,
      updated.communityScore,
      updated.residentSatisfaction,
      updated.bonusList
    );
    const nextRecord: QuarterlyPersonScore = {
      ...updated,
      weightedScore: agg.weightedScore,
      bonusPoints: agg.bonusPoints,
      deductionPoints: agg.deductionPoints,
      totalScore: agg.totalScore,
      grade: agg.grade,
    };
    setQuarterlyScores((prev) =>
      prev.map((q) => (q.scoreId === nextRecord.scoreId ? nextRecord : q))
    );
  };

  const handleSaveAnnualScore = (updated: AnnualPersonAssessment) => {
    const quarterVals: number[] = [];
    if (!updated.absentQuarters.includes('q1') && updated.q1Score !== null) {
      quarterVals.push(updated.q1Score);
    }
    if (!updated.absentQuarters.includes('q2') && updated.q2Score !== null) {
      quarterVals.push(updated.q2Score);
    }
    if (!updated.absentQuarters.includes('q3') && updated.q3Score !== null) {
      quarterVals.push(updated.q3Score);
    }
    if (!updated.absentQuarters.includes('q4') && updated.q4Score !== null) {
      quarterVals.push(updated.q4Score);
    }
    const quarterAvg =
      quarterVals.length > 0
        ? Number(
            (
              quarterVals.reduce((sum, v) => sum + v, 0) / quarterVals.length
            ).toFixed(2)
          )
        : null;

    const speechEval =
      updated.leaderEvalScore !== null &&
      updated.colleagueEvalScore !== null &&
      updated.residentEvalScore !== null
        ? Number(
            (
              updated.leaderEvalScore * 0.5 +
              updated.colleagueEvalScore * 0.3 +
              updated.residentEvalScore * 0.2
            ).toFixed(2)
          )
        : null;

    const netBonus = Math.max(
      -5,
      Math.min(
        5,
        updated.annualBonusList
          .filter((b) => !b.countedInQuarter)
          .reduce((sum, b) => sum + b.score, 0)
      )
    );

    const total =
      quarterAvg !== null && speechEval !== null
        ? Number((quarterAvg * 0.7 + speechEval * 0.3 + netBonus).toFixed(2))
        : null;

    const grade = total !== null ? determineAssessmentGrade(total) : null;

    const nextRecord: AnnualPersonAssessment = {
      ...updated,
      quarterAvgScore: quarterAvg,
      speechEvalTotal: speechEval,
      annualBonusNet: netBonus,
      annualTotalScore: total,
      grade,
    };
    setAnnualAssessments((prev) =>
      prev.map((a) => (a.annualId === nextRecord.annualId ? nextRecord : a))
    );
  };

  const handleApproveQuarterly = (scoreId: string, approverName: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setQuarterlyScores((prev) =>
      prev.map((q) =>
        q.scoreId === scoreId
          ? {
              ...q,
              status: '已发布',
              approverName,
              approvedAt: today,
            }
          : q
      )
    );
  };

  const handleReturnQuarterly = (scoreId: string, reason: string) => {
    setQuarterlyScores((prev) =>
      prev.map((q) =>
        q.scoreId === scoreId
          ? {
              ...q,
              status: '评分中',
              returnReason: reason,
            }
          : q
      )
    );
  };

  const handleArchiveQuarterly = (scoreId: string) => {
    setQuarterlyScores((prev) =>
      prev.map((q) => (q.scoreId === scoreId ? { ...q, status: '已归档' } : q))
    );
  };

  const handleAddQuarterlyObjection = (
    scoreId: string,
    obj: AssessmentObjection
  ) => {
    setQuarterlyScores((prev) =>
      prev.map((q) =>
        q.scoreId === scoreId
          ? { ...q, objections: [...q.objections, obj] }
          : q
      )
    );
  };

  const handleUpdateQuarterlyObjection = (
    scoreId: string,
    objectionId: string,
    updates: Partial<AssessmentObjection>,
    adjustedGrade?: AssessmentGrade
  ) => {
    setQuarterlyScores((prev) =>
      prev.map((q) => {
        if (q.scoreId !== scoreId) return q;
        return {
          ...q,
          grade: adjustedGrade ?? q.grade,
          objections: q.objections.map((o) =>
            o.objectionId === objectionId ? { ...o, ...updates } : o
          ),
        };
      })
    );
  };

  const handleApproveAnnual = (annualId: string, approverName: string) => {
    const today = new Date().toISOString().slice(0, 10);
    const target = annualAssessments.find((a) => a.annualId === annualId);
    setAnnualAssessments((prev) =>
      prev.map((a) =>
        a.annualId === annualId
          ? {
              ...a,
              status: '已发布',
              approverName,
              approvedAt: today,
            }
          : a
      )
    );
    if (target && target.grade) {
      setHistoricalArchives((prev) =>
        prev.map((h) => {
          if (h.personId !== target.personId) return h;
          const nextYears = { ...h.years, [target.year]: target.grade! };
          const excellentCount = Object.values(nextYears).filter(
            (g) => g === '优秀'
          ).length;
          return {
            ...h,
            years: nextYears,
            excellentCount,
          };
        })
      );
    }
  };

  const handleReturnAnnual = (annualId: string, reason: string) => {
    setAnnualAssessments((prev) =>
      prev.map((a) =>
        a.annualId === annualId
          ? {
              ...a,
              status: '评分中',
              districtOpinion: `退回重算：${reason}`,
            }
          : a
      )
    );
  };

  const handleArchiveAnnual = (annualId: string) => {
    setAnnualAssessments((prev) =>
      prev.map((a) => (a.annualId === annualId ? { ...a, status: '已归档' } : a))
    );
  };

  const handleImportHistoricalArchives = (
    records: {
      year: string;
      name: string;
      idLast4: string;
      grade: AssessmentGrade;
    }[]
  ) => {
    setHistoricalArchives((prev) =>
      prev.map((row) => {
        const matches = records.filter(
          (r) => r.name === row.name && r.idLast4 === row.idLast4
        );
        if (matches.length === 0) return row;
        const nextYears = { ...row.years };
        matches.forEach((m) => {
          nextYears[m.year] = m.grade;
        });
        const excellentCount = Object.values(nextYears).filter(
          (g) => g === '优秀'
        ).length;
        return {
          ...row,
          years: nextYears,
          excellentCount,
        };
      })
    );
  };

  const renderMainContent = () => {
    if (navContext.menuId === 'home') {
      return (
        <HomeView
          role={currentRole}
          visitRecords={visitRecords}
          issues={issues}
          evidenceAudits={evidenceAudits}
          evidenceSubmissions={evidenceSubmissions}
          quarterlyScores={quarterlyScores}
          annualAssessments={annualAssessments}
          onNavigate={handleNavigate}
        />
      );
    }

    if (navContext.menuId === 'person_archive') {
      return (
        <PersonArchiveView
          role={currentRole}
          persons={persons}
          grids={grids}
          selectedPersonId={navContext.selectedPersonId}
          onSelectPersonId={(personId) =>
            setNavContext((prev) => ({ ...prev, selectedPersonId: personId }))
          }
          onSavePerson={handleSavePerson}
          onBatchImportPersons={handleBatchImportPersons}
          onOpenGrid={(gridCode) =>
            handleNavigate({
              menuId: 'grid_manage',
              prefillGridCode: gridCode,
            })
          }
          onOpenPersonAssessment={(person) =>
            handleNavigate({
              menuId: 'assessment_stats',
              activeTab: '个人考核档案',
              selectedPersonId: person.personId,
              selectedPersonName: person.name,
              filterLabel: `${person.name} · ${person.community}`,
            })
          }
        />
      );
    }

    if (navContext.menuId === 'grid_manage') {
      return (
        <GridManageView
          role={currentRole}
          grids={grids}
          persons={persons}
          bindings={bindings}
          pendingChanges={pendingChanges}
          households={households}
          selectedGridCode={navContext.prefillGridCode}
          onSelectGridCode={(gridCode) =>
            setNavContext((prev) => ({ ...prev, prefillGridCode: gridCode }))
          }
          onUpdateGrid={handleUpdateGrid}
          onApplyBindingChange={handleApplyBindingChange}
          onReviewPendingChange={handleReviewPendingChange}
          onViewHouseholds={(grid) =>
            handleNavigate({
              menuId: 'household_registry',
              prefillStreet: grid.street,
              prefillCommunity: grid.community,
              prefillGridCode: grid.gridCode,
            })
          }
          onOpenPersonDetail={(personId) =>
            handleNavigate({
              menuId: 'person_archive',
              selectedPersonId: personId,
            })
          }
        />
      );
    }

    if (navContext.menuId === 'household_registry') {
      return (
        <HouseholdRegistryView
          role={currentRole}
          households={households}
          grids={grids}
          initialStreet={navContext.prefillStreet}
          initialCommunity={navContext.prefillCommunity}
          initialGridCode={navContext.prefillGridCode}
          selectedHouseId={navContext.selectedRecordId}
          onSelectHouseId={(houseId) =>
            setNavContext((prev) => ({ ...prev, selectedRecordId: houseId }))
          }
          onSaveHousehold={handleSaveHousehold}
        />
      );
    }

    if (navContext.menuId === 'visit_task') {
      return (
        <VisitTaskView
          role={currentRole}
          tasks={visitTasks}
          grids={grids}
          persons={persons}
          households={households}
          visitRecords={visitRecords}
          selectedTaskId={navContext.selectedRecordId}
          initialFilterMode={navContext.taskFilterMode}
          initialGridCode={navContext.prefillGridCode}
          onSelectTaskId={(taskId) =>
            setNavContext((prev) => ({
              ...prev,
              selectedRecordId: taskId,
              taskFilterMode: taskId ? prev.taskFilterMode : undefined,
            }))
          }
          onCreateTasks={handleCreateVisitTasks}
          onDispatchTask={handleDispatchVisitTask}
          onOpenHouseholdDetail={(household) =>
            handleNavigate({
              menuId: 'household_registry',
              prefillStreet: household.street,
              prefillCommunity: household.community,
              prefillGridCode: household.gridCode,
              selectedRecordId: household.houseId,
            })
          }
          onOpenVisitRecord={(visitId) =>
            handleNavigate({
              menuId: 'visit_ledger',
              selectedRecordId: visitId,
            })
          }
        />
      );
    }

    if (navContext.menuId === 'visit_ledger') {
      return (
        <VisitLedgerView
          role={currentRole}
          visitRecords={visitRecords}
          selectedVisitId={navContext.selectedRecordId}
          initialQueueTab={navContext.visitQueueTab}
          initialPersonName={navContext.selectedPersonName}
          initialDateFrom={navContext.filterDateFrom}
          initialDateTo={navContext.filterDateTo}
          returnToIssueId={navContext.returnToIssueId}
          returnToVisitTrack={navContext.returnToVisitTrack}
          onSelectVisitId={(visitId) =>
            setNavContext((prev) => ({
              ...prev,
              selectedRecordId: visitId,
              returnToIssueId: visitId ? prev.returnToIssueId : undefined,
              returnToVisitTrack: visitId ? prev.returnToVisitTrack : undefined,
            }))
          }
          onReturnToIssue={(issueId) =>
            handleNavigate({
              menuId: 'issue_ledger',
              selectedRecordId: issueId,
            })
          }
          onReturnToVisitTrack={() =>
            handleNavigate({
              menuId: 'visit_track',
            })
          }
          onConfirmVisit={handleConfirmVisitRecord}
          onReturnVisitForCorrection={handleReturnVisitForCorrection}
          onResubmitVisit={handleResubmitVisitRecord}
          onDisposeAbnormalVisit={handleDisposeAbnormalVisit}
          onOpenIssueDetail={(issueId) =>
            handleNavigate({
              menuId: 'issue_ledger',
              selectedRecordId: issueId,
              filterLabel: issueId,
            })
          }
        />
      );
    }

    if (navContext.menuId === 'visit_track') {
      return (
        <VisitTrackView
          role={currentRole}
          visitRecords={visitRecords}
          grids={grids}
          persons={persons}
          onOpenVisitRecord={(visitId) =>
            handleNavigate({
              menuId: 'visit_ledger',
              selectedRecordId: visitId,
              returnToVisitTrack: true,
            })
          }
        />
      );
    }

    if (navContext.menuId === 'visit_stats') {
      return (
        <VisitStatsView
          role={currentRole}
          visitRecords={visitRecords}
          visitTasks={visitTasks}
          persons={persons}
          initialTab={
            navContext.activeTab === '网格覆盖率' ||
            navContext.selectedRecordId === 'COVERAGE-202612'
              ? '网格覆盖率'
              : '人员工作量'
          }
          onOpenPersonLedger={(personName, dateFrom, dateTo) =>
            handleNavigate({
              menuId: 'visit_ledger',
              selectedPersonName: personName,
              filterDateFrom: dateFrom,
              filterDateTo: dateTo,
            })
          }
          onOpenUncoveredHouseholds={(taskId, gridCode) =>
            handleNavigate({
              menuId: 'visit_task',
              selectedRecordId: taskId,
              taskFilterMode: '未覆盖住户',
              prefillGridCode: gridCode,
            })
          }
        />
      );
    }

    if (navContext.menuId === 'issue_ledger') {
      return (
        <IssueLedgerView
          role={currentRole}
          issues={issues}
          persons={persons}
          visitRecords={visitRecords}
          selectedIssueId={navContext.selectedRecordId}
          filters={issueFilters}
          onChangeFilters={setIssueFilters}
          onResetFilters={() => setIssueFilters(DEFAULT_ISSUE_FILTERS)}
          onSelectIssueId={(issueId) =>
            setNavContext((prev) => ({ ...prev, selectedRecordId: issueId }))
          }
          onOpenSourceVisit={(visitId, fromIssueId) =>
            handleNavigate({
              menuId: 'visit_ledger',
              selectedRecordId: visitId,
              returnToIssueId: fromIssueId,
            })
          }
          onDispatchIssue={handleDispatchIssue}
          onCompleteIssue={handleCompleteIssue}
          onAddCallback={handleAddIssueCallback}
          onArchiveIssue={handleArchiveIssue}
          onReportMiniProgramIssue={handleReportMiniProgramIssue}
        />
      );
    }

    if (navContext.menuId === 'assessment_rules') {
      return (
        <AssessmentRulesView
          role={currentRole}
          ruleVersions={ruleVersions}
          batches={assessmentBatches}
          persons={persons}
          quarterlyScores={quarterlyScores}
          initialTab={navContext.activeTab}
          onSaveNewRuleVersion={handleSaveNewRuleVersion}
          onCreateBatch={handleCreateBatch}
          onUpdateBatchStatus={handleUpdateBatchStatus}
          onJumpToModule={(menuId, batchId) =>
            handleNavigate({
              menuId,
              selectedBatchId: batchId,
            })
          }
        />
      );
    }

    if (navContext.menuId === 'evidence_upload') {
      return (
        <EvidenceUploadView
          role={currentRole}
          batches={assessmentBatches}
          persons={persons}
          submissions={evidenceSubmissions}
          visitRecords={visitRecords}
          initialFilterLabel={navContext.filterLabel}
          initialBatchId={navContext.selectedBatchId}
          onUploadSubmissionFile={handleUploadSubmissionFile}
          onNavigateModule={(menuId, options) =>
            handleNavigate({
              menuId,
              ...options,
            })
          }
        />
      );
    }

    if (navContext.menuId === 'evidence_audit') {
      return (
        <EvidenceAuditView
          role={currentRole}
          batches={assessmentBatches}
          auditSummaries={evidenceAudits}
          submissions={evidenceSubmissions}
          visitRecords={visitRecords}
          issues={issues}
          initialRecordId={navContext.selectedRecordId}
          initialFilterLabel={navContext.filterLabel}
          initialBatchId={navContext.selectedBatchId}
          onAuditItem={handleAuditEvidenceItem}
          onSaveAuditSummary={handleSaveAuditSummary}
          onNavigateModule={(menuId, options) =>
            handleNavigate({
              menuId,
              ...options,
            })
          }
        />
      );
    }

    if (navContext.menuId === 'assessment_scoring') {
      return (
        <AssessmentScoringView
          role={currentRole}
          batches={assessmentBatches}
          ruleVersions={ruleVersions}
          persons={persons}
          quarterlyScores={quarterlyScores}
          annualAssessments={annualAssessments}
          submissions={evidenceSubmissions}
          visitRecords={visitRecords}
          visitTasks={visitTasks}
          initialTab={navContext.activeTab}
          initialBatchId={navContext.selectedBatchId}
          selectedRecordId={navContext.selectedRecordId}
          onSelectRecordId={(recordId) =>
            setNavContext((prev) => ({ ...prev, selectedRecordId: recordId }))
          }
          onSaveQuarterlyScore={handleSaveQuarterlyScore}
          onSaveAnnualScore={handleSaveAnnualScore}
        />
      );
    }

    if (navContext.menuId === 'assessment_approval') {
      return (
        <AssessmentApprovalView
          role={currentRole}
          batches={assessmentBatches}
          quarterlyScores={quarterlyScores}
          annualAssessments={annualAssessments}
          submissions={evidenceSubmissions}
          initialTab={navContext.activeTab}
          initialBatchId={navContext.selectedBatchId}
          onApproveQuarterly={handleApproveQuarterly}
          onReturnQuarterly={handleReturnQuarterly}
          onArchiveQuarterly={handleArchiveQuarterly}
          onAddQuarterlyObjection={handleAddQuarterlyObjection}
          onUpdateQuarterlyObjection={handleUpdateQuarterlyObjection}
          onApproveAnnual={handleApproveAnnual}
          onReturnAnnual={handleReturnAnnual}
          onArchiveAnnual={handleArchiveAnnual}
        />
      );
    }

    if (navContext.menuId === 'assessment_stats') {
      return (
        <AssessmentStatsView
          role={currentRole}
          historicalArchives={historicalArchives}
          historicalDistributions={historicalDistributions}
          annualAssessments={annualAssessments}
          quarterlyScores={quarterlyScores}
          initialTab={navContext.activeTab}
          initialSelectedPersonId={navContext.selectedPersonId}
          onImportHistoricalArchives={handleImportHistoricalArchives}
        />
      );
    }

    return (
      <ModuleStubView
        role={currentRole}
        context={navContext}
        persons={persons}
        onUpdateContext={setNavContext}
        onBackHome={() => handleSelectMenu('home')}
      />
    );
  };

  return (
    <div className="flex min-h-screen bg-[#F5F7FA] text-slate-900">
      <Sidebar
        role={currentRole}
        onChangeRole={handleChangeRole}
        activeMenu={navContext.menuId}
        expandedGroups={expandedGroups}
        onToggleGroup={handleToggleGroup}
        onSelectMenu={handleSelectMenu}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          role={currentRole}
          activeMenu={navContext.menuId}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1200px]">{renderMainContent()}</div>
        </main>
      </div>
    </div>
  );
}
