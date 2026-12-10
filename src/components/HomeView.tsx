import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  ShieldAlert,
} from 'lucide-react';
import {
  AnnualPersonAssessment,
  EvidenceAuditSummary,
  EvidenceSubmissionItem,
  QuarterlyPersonScore,
  resolveSelfPersonIdForRole,
} from '../data/assessmentData';
import { IssueLedgerRecord } from '../data/issueData';
import {
  MENU_GROUPS,
  NavigationContext,
  ROLE_TODOS,
  ROLE_VISIBLE_MENUS,
  RoleDefinition,
  TABLE16_EVIDENCE_SAMPLE,
  TABLE4_COVERAGE_SAMPLE,
  TABLE5_ISSUE_SAMPLE,
  VisitRecord,
  canRoleViewEvidenceRecord,
  getEvidenceTargetMenuForRole,
} from '../data/platformData';

interface HomeViewProps {
  role: RoleDefinition;
  visitRecords: VisitRecord[];
  issues?: IssueLedgerRecord[];
  evidenceAudits?: EvidenceAuditSummary[];
  evidenceSubmissions?: EvidenceSubmissionItem[];
  quarterlyScores?: QuarterlyPersonScore[];
  annualAssessments?: AnnualPersonAssessment[];
  onNavigate: (ctx: NavigationContext) => void;
}

const MENU_PATH_MAP = new Map(
  MENU_GROUPS.flatMap((group) =>
    group.children.map((child) => [
      child.id,
      `${group.label} / ${child.label}`,
    ])
  )
);

export const HomeView: React.FC<HomeViewProps> = ({
  role,
  visitRecords,
  issues = [],
  evidenceAudits = [],
  evidenceSubmissions = [],
  quarterlyScores = [],
  annualAssessments = [],
  onNavigate,
}) => {
  const todos = ROLE_TODOS[role.id];
  const visibleMenus = new Set(ROLE_VISIBLE_MENUS[role.id]);
  const canViewVisitStats = visibleMenus.has('visit_stats');
  const canViewIssueLedger = visibleMenus.has('issue_ledger');
  const showEvidenceRecord = canRoleViewEvidenceRecord(role.id);
  const evidenceTargetMenu = getEvidenceTargetMenuForRole(role.id);
  const selfPersonId = resolveSelfPersonIdForRole(role.id);

  const livePendingVisitCount = visitRecords.filter(
    (r) =>
      r.street === role.streetScope &&
      r.community === role.communityScope &&
      r.visitStatus === '已完成' &&
      r.correctionStatus !== '待补正'
  ).length;

  const livePendingAuditCount = evidenceAudits.filter(
    (a) => a.conclusion === '待审核'
  ).length;

  const livePendingStreetScoringCount = quarterlyScores.filter(
    (q) =>
      q.batchId === 'B-2026Q1' &&
      q.street === role.streetScope &&
      (q.status === '待评分' || q.status === '评分中')
  ).length;

  const livePendingCommunityScoringCount = quarterlyScores.filter(
    (q) =>
      q.batchId === 'B-2026Q1' &&
      q.community === role.communityScope &&
      (q.status === '待评分' || q.status === '评分中')
  ).length;

  const livePendingApprovalCount =
    quarterlyScores.filter(
      (q) =>
        q.status === '待审定' &&
        (role.id === 'district_admin' || q.street === role.streetScope)
    ).length +
    annualAssessments.filter(
      (a) =>
        a.status === '待审定' &&
        (role.id === 'district_admin' || a.street === role.streetScope)
    ).length;

  const liveSelfPendingSubmitCount = evidenceSubmissions.filter(
    (s) =>
      s.batchId === 'B-2026Q1' &&
      s.personId === selfPersonId &&
      s.status === '未提交'
  ).length;

  const liveSelfReturnedCount = evidenceSubmissions.filter(
    (s) =>
      s.batchId === 'B-2026Q1' &&
      s.personId === selfPersonId &&
      s.status === '已退回'
  ).length;

  const extraConfirmedInSampleGrid = new Set(
    visitRecords
      .filter(
        (vr) =>
          vr.gridCode === '××××' &&
          vr.visitStatus === '已确认' &&
          vr.residentConfirmType !== '未见面' &&
          !vr.isInvalidated &&
          vr.houseId !== 'H001'
      )
      .map((vr) => vr.houseId)
  ).size;

  const liveCurrentMonthVisited =
    TABLE4_COVERAGE_SAMPLE.currentMonthVisited + extraConfirmedInSampleGrid;
  const liveCumulativeVisited =
    TABLE4_COVERAGE_SAMPLE.cumulativeVisited + extraConfirmedInSampleGrid;
  const liveCoverageRate = Number(
    ((liveCumulativeVisited / TABLE4_COVERAGE_SAMPLE.targetHouseholds) * 100).toFixed(1)
  );

  const resolveLiveTodoCount = (id: string, fallback: number | null): number | null => {
    if (id === 'cs-visit') return livePendingVisitCount;
    if (id === 'sa-evidence' && evidenceAudits.length > 0) {
      return livePendingAuditCount;
    }
    if (id === 'sa-scoring' && quarterlyScores.length > 0) {
      return livePendingStreetScoringCount;
    }
    if ((id === 'cs-scoring' || id === 'cd-scoring') && quarterlyScores.length > 0) {
      return livePendingCommunityScoringCount;
    }
    if ((id === 'sa-approval' || id === 'da-approval') && (quarterlyScores.length > 0 || annualAssessments.length > 0)) {
      return livePendingApprovalCount;
    }
    if ((id === 'cm-submit' || id === 'gw-submit') && evidenceSubmissions.length > 0) {
      return liveSelfPendingSubmitCount;
    }
    if ((id === 'cm-fix' || id === 'gw-fix') && evidenceSubmissions.length > 0) {
      return liveSelfReturnedCount;
    }
    return fallback;
  };

  return (
    <div className="space-y-8">
      <section aria-labelledby="section-todos">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-blue-700" />
            <h3
              id="section-todos"
              className="text-base font-semibold text-slate-900"
            >
              待办事项
            </h3>
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            共 {todos.length} 项
          </span>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="w-16 px-4 py-3 font-semibold">序号</th>
                  <th className="px-4 py-3 font-semibold">待办事项</th>
                  <th className="px-4 py-3 font-semibold">所属模块</th>
                  <th className="px-4 py-3 font-semibold">筛选口径</th>
                  <th className="px-4 py-3 text-right font-semibold">待办数量</th>
                  <th className="px-4 py-3 font-semibold">状态</th>
                  <th className="w-28 px-4 py-3 font-semibold">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {todos.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-8 text-center text-xs text-slate-500"
                    >
                      暂无待办事项
                    </td>
                  </tr>
                ) : (
                  todos.map((item, index) => {
                    const displayCount = resolveLiveTodoCount(item.id, item.count);
                    const hasCount = displayCount !== null;
                    const statusLabel = !hasCount
                      ? '常规办理'
                      : displayCount > 0
                        ? '待办理'
                        : '无待办';

                    return (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-slate-50"
                      >
                        <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-500">
                          {String(index + 1).padStart(2, '0')}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                          {item.title}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                          {MENU_PATH_MAP.get(item.targetMenu) ?? item.targetMenu}
                          {item.targetTab ? ` · ${item.targetTab}` : ''}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                          {item.filterLabel}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {hasCount
                            ? `${displayCount} ${item.unit ?? '项'}`
                            : '—'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-medium">
                          <span
                            className={
                              statusLabel === '待办理'
                                ? 'text-amber-700'
                                : statusLabel === '无待办'
                                  ? 'text-emerald-700'
                                  : 'text-slate-600'
                            }
                          >
                            {statusLabel}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({
                                menuId: item.targetMenu,
                                filterLabel: item.filterLabel,
                                activeTab: item.targetTab,
                                visitQueueTab:
                                  item.targetMenu === 'visit_ledger' &&
                                  item.filterLabel === '待确认'
                                    ? '待确认'
                                    : undefined,
                                taskFilterMode:
                                  item.targetMenu === 'visit_task' &&
                                  (item.filterLabel === '待走访' ||
                                    item.filterLabel === '待补访')
                                    ? item.filterLabel
                                    : undefined,
                                selectedRecordId:
                                  item.targetMenu === 'visit_task'
                                    ? 'T001'
                                    : undefined,
                              })
                            }
                            className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-blue-400 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                          >
                            <span>去办理</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section aria-labelledby="section-coverage">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3
            id="section-coverage"
            className="text-base font-semibold text-slate-900"
          >
            走访覆盖率
          </h3>

          {canViewVisitStats && (
            <button
              type="button"
              onClick={() =>
                onNavigate({
                  menuId: 'visit_stats',
                  selectedRecordId: 'COVERAGE-202612',
                  activeTab: '网格覆盖率',
                })
              }
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-400 hover:text-blue-700"
            >
              <span>查看统计</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-900">
                {TABLE4_COVERAGE_SAMPLE.street} · {TABLE4_COVERAGE_SAMPLE.community} ·{' '}
                {TABLE4_COVERAGE_SAMPLE.gridCode}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>网格员 {TABLE4_COVERAGE_SAMPLE.gridWorker}</span>
            </div>
            <span className="font-mono tabular-nums text-slate-500">
              统计截止 {TABLE4_COVERAGE_SAMPLE.cutoffDate}
            </span>
          </div>

          <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            <div className="px-5 py-4">
              <div className="text-xs text-slate-500">
                {TABLE4_COVERAGE_SAMPLE.currentMonthLabel}
              </div>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
                  {liveCurrentMonthVisited}
                </span>
                <span className="text-xs text-slate-500">户</span>
              </div>
            </div>

            <div className="px-5 py-4">
              <div className="text-xs text-slate-500">累计已走访</div>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
                  {liveCumulativeVisited}
                </span>
                <span className="text-xs text-slate-500">户</span>
              </div>
            </div>

            <div className="px-5 py-4">
              <div className="text-xs text-slate-500">应走访</div>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
                  {TABLE4_COVERAGE_SAMPLE.targetHouseholds}
                </span>
                <span className="text-xs text-slate-500">户</span>
              </div>
            </div>

            <div className="px-5 py-4">
              <div className="text-xs text-slate-500">覆盖率</div>
              <div className="mt-1.5 flex items-baseline gap-1">
                <span className="font-mono text-2xl font-semibold tabular-nums text-blue-700">
                  {liveCoverageRate.toFixed(1)}%
                </span>
              </div>
              <div
                className="mt-2 h-1.5 w-full overflow-hidden rounded-sm bg-slate-100"
                role="progressbar"
                aria-valuenow={liveCoverageRate}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="覆盖率"
              >
                <div
                  className="h-full bg-blue-600"
                  style={{ width: `${liveCoverageRate}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="section-records">
        <div className="mb-3">
          <h3
            id="section-records"
            className="text-base font-semibold text-slate-900"
          >
            业务记录
          </h3>
        </div>

        <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {(() => {
            const liveIssueSample = issues.find(
              (item) => item.issueId === TABLE5_ISSUE_SAMPLE.issueId
            );
            const displayIssue = {
              issueId: liveIssueSample?.issueId ?? TABLE5_ISSUE_SAMPLE.issueId,
              category: liveIssueSample?.category ?? TABLE5_ISSUE_SAMPLE.category,
              handleLevel:
                liveIssueSample?.handleLevel ?? TABLE5_ISSUE_SAMPLE.handleLevel,
              handler: liveIssueSample?.handler ?? TABLE5_ISSUE_SAMPLE.handler,
              description:
                liveIssueSample?.description ?? TABLE5_ISSUE_SAMPLE.description,
              status: liveIssueSample?.status ?? TABLE5_ISSUE_SAMPLE.status,
              result: liveIssueSample?.result || TABLE5_ISSUE_SAMPLE.result,
            };
            return (
              <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                      走访问题
                    </span>
                    <span className="font-mono font-medium text-slate-800">
                      {displayIssue.issueId}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span>类别：{displayIssue.category}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span>处置层级：{displayIssue.handleLevel}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span>承办人：{displayIssue.handler}</span>
                  </div>

                  <p className="text-sm font-medium text-slate-900">
                    {displayIssue.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      状态：{displayIssue.status}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span>办理结果：{displayIssue.result}</span>
                  </div>
                </div>

              {canViewIssueLedger && (
                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({
                        menuId: 'issue_ledger',
                        selectedRecordId: TABLE5_ISSUE_SAMPLE.issueId,
                        filterLabel: TABLE5_ISSUE_SAMPLE.issueId,
                      })
                    }
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:border-blue-400 hover:text-blue-700"
                  >
                    <span>进入问题台账</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
            );
          })()}

          {showEvidenceRecord && (
            <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                    <FileCheck2 className="h-3.5 w-3.5 text-blue-700" />
                    佐证审核记录
                  </span>
                  <span className="font-medium text-slate-800">
                    {TABLE16_EVIDENCE_SAMPLE.personName} ·{' '}
                    {TABLE16_EVIDENCE_SAMPLE.community} ·{' '}
                    {TABLE16_EVIDENCE_SAMPLE.cycle}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-nums">
                    应报 {TABLE16_EVIDENCE_SAMPLE.requiredCount} 项、实报{' '}
                    {TABLE16_EVIDENCE_SAMPLE.submittedCount} 项
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    审核结论：{TABLE16_EVIDENCE_SAMPLE.conclusion}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span>审核人：{TABLE16_EVIDENCE_SAMPLE.reviewer}</span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono tabular-nums text-slate-500">
                    审核日期 {TABLE16_EVIDENCE_SAMPLE.reviewDate}
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({
                      menuId: evidenceTargetMenu,
                      selectedRecordId: TABLE16_EVIDENCE_SAMPLE.recordId,
                      filterLabel:
                        role.id === 'grid_worker'
                          ? '2026Q1 · 通过'
                          : '张×× · ××社区 · 2026Q1',
                    })
                  }
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:border-blue-400 hover:text-blue-700"
                >
                  <span>
                    {role.id === 'grid_worker'
                      ? '查看审核结果'
                      : '进入佐证审核'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
