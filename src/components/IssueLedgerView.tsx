import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  MessageSquarePlus,
  Plus,
  Search,
  Send,
  X,
} from 'lucide-react';
import {
  ISSUE_CATEGORIES,
  ISSUE_HANDLE_LEVELS,
  ISSUE_RISK_LEVELS,
  IssueCallbackRecord,
  IssueCategory,
  IssueFilterState,
  IssueHandleLevel,
  IssueLedgerRecord,
  IssueRiskLevel,
  canArchiveIssue,
  canCallbackIssue,
  canCompleteIssue,
  canDispatchIssue,
  canReportMiniProgramIssue,
  computeFiveWorkdaysAfter,
  isIssueInRoleScope,
} from '../data/issueData';
import {
  ISSUE_HANDLE_STATUSES,
  PersonRecord,
  RoleDefinition,
  VisitRecord,
  isVisitRecordInRoleScope,
} from '../data/platformData';
import { TransientNotice, useTransientNotice } from './TransientNotice';

interface IssueLedgerViewProps {
  role: RoleDefinition;
  issues: IssueLedgerRecord[];
  persons: PersonRecord[];
  visitRecords: VisitRecord[];
  selectedIssueId?: string;
  filters: IssueFilterState;
  onChangeFilters: (next: IssueFilterState) => void;
  onResetFilters: () => void;
  onSelectIssueId: (issueId?: string) => void;
  onOpenSourceVisit: (visitId: string, fromIssueId: string) => void;
  onDispatchIssue: (
    issueId: string,
    payload: {
      handleLevel: IssueHandleLevel;
      handlerId?: string;
      handler: string;
      deadline: string;
      note: string;
      isTransfer: boolean;
    }
  ) => void;
  onCompleteIssue: (
    issueId: string,
    payload: {
      result: string;
      closedDate: string;
    }
  ) => void;
  onAddCallback: (
    issueId: string,
    callback: Omit<IssueCallbackRecord, 'callbackId'>
  ) => void;
  onArchiveIssue: (issueId: string) => void;
  onReportMiniProgramIssue: (payload: {
    sourceVisitId: string;
    category: IssueCategory;
    riskLevel: IssueRiskLevel;
    description: string;
  }) => IssueLedgerRecord;
}

export const IssueLedgerView: React.FC<IssueLedgerViewProps> = ({
  role,
  issues,
  persons,
  visitRecords,
  selectedIssueId,
  filters,
  onChangeFilters,
  onResetFilters,
  onSelectIssueId,
  onOpenSourceVisit,
  onDispatchIssue,
  onCompleteIssue,
  onAddCallback,
  onArchiveIssue,
  onReportMiniProgramIssue,
}) => {
  const [feedback, setFeedback] = useTransientNotice();

  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [dispatchLevel, setDispatchLevel] =
    useState<IssueHandleLevel>('社区办理');
  const [dispatchHandlerId, setDispatchHandlerId] = useState<string>('');
  const [dispatchHandlerName, setDispatchHandlerName] = useState<string>('');
  const [dispatchDeadline, setDispatchDeadline] = useState<string>('');
  const [dispatchNote, setDispatchNote] = useState<string>('');
  const [dispatchError, setDispatchError] = useState<string | null>(null);

  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [completeResult, setCompleteResult] = useState<string>('');
  const [completeDate, setCompleteDate] = useState<string>('2026-12-08');
  const [completeError, setCompleteError] = useState<string | null>(null);

  const [callbackModalOpen, setCallbackModalOpen] = useState(false);
  const [callbackDate, setCallbackDate] = useState<string>('2026-12-09');
  const [callbackMethod, setCallbackMethod] = useState<
    '电话回访' | '入户回访' | '线上回访'
  >('电话回访');
  const [callbackSatisfaction, setCallbackSatisfaction] = useState<
    '满意' | '基本满意' | '不满意'
  >('满意');
  const [callbackFeedback, setCallbackFeedback] = useState<string>('');
  const [callbackSummary, setCallbackSummary] = useState<string>('');
  const [callbackError, setCallbackError] = useState<string | null>(null);

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportVisitId, setReportVisitId] = useState<string>('');
  const [reportCategory, setReportCategory] =
    useState<IssueCategory>('安全隐患');
  const [reportRiskLevel, setReportRiskLevel] =
    useState<IssueRiskLevel>('一般');
  const [reportDescription, setReportDescription] = useState<string>('');
  const [reportError, setReportError] = useState<string | null>(null);

  const scopedIssues = useMemo(() => {
    return issues
      .filter((issue) => isIssueInRoleScope(role, issue, visitRecords))
      .sort((a, b) => {
        const dCmp = b.discoveryDate.localeCompare(a.discoveryDate);
        if (dCmp !== 0) return dCmp;
        return b.issueId.localeCompare(a.issueId);
      });
  }, [issues, role, visitRecords]);

  const pendingCallbackCount = useMemo(() => {
    return scopedIssues.filter(
      (i) => i.status === '已办结' && i.requiresCallback
    ).length;
  }, [scopedIssues]);

  const streetOptions = useMemo(
    () => Array.from(new Set(scopedIssues.map((i) => i.street))),
    [scopedIssues]
  );

  const communityOptions = useMemo(
    () =>
      Array.from(
        new Set(
          scopedIssues
            .filter((i) => !filters.street || i.street === filters.street)
            .map((i) => i.community)
        )
      ),
    [scopedIssues, filters.street]
  );

  const filteredIssues = useMemo(() => {
    const q = filters.keyword.trim().toLowerCase();
    return scopedIssues.filter((issue) => {
      if (
        filters.pendingCallbackOnly &&
        !(issue.status === '已办结' && issue.requiresCallback)
      ) {
        return false;
      }
      if (filters.street && issue.street !== filters.street) return false;
      if (filters.community && issue.community !== filters.community) return false;
      if (filters.dateFrom && issue.discoveryDate < filters.dateFrom) return false;
      if (filters.dateTo && issue.discoveryDate > filters.dateTo) return false;
      if (filters.category && issue.category !== filters.category) return false;
      if (filters.riskLevel && issue.riskLevel !== filters.riskLevel) return false;
      if (
        filters.handleLevel &&
        (issue.handleLevel ?? '') !== filters.handleLevel
      ) {
        return false;
      }
      if (filters.status && issue.status !== filters.status) return false;
      if (q) {
        const hitId = issue.issueId.toLowerCase().includes(q);
        const hitVisit = issue.sourceVisitCode.toLowerCase().includes(q);
        const hitDesc = issue.description.toLowerCase().includes(q);
        if (!hitId && !hitVisit && !hitDesc) return false;
      }
      return true;
    });
  }, [scopedIssues, filters]);

  const activeIssue = useMemo(() => {
    if (!selectedIssueId) return undefined;
    return scopedIssues.find((i) => i.issueId === selectedIssueId);
  }, [scopedIssues, selectedIssueId]);

  const scopedVisitsForReport = useMemo(() => {
    return visitRecords.filter((v) => isVisitRecordInRoleScope(role, v));
  }, [visitRecords, role]);

  const getStatusClass = (status: string) => {
    if (status === '已办结' || status === '已回访' || status === '已归档') {
      return 'font-medium text-emerald-700';
    }
    if (status === '处置中') return 'font-medium text-blue-700';
    return 'font-medium text-amber-700';
  };

  const getRiskClass = (risk: IssueRiskLevel) => {
    if (risk === '重大') return 'font-semibold text-red-700';
    if (risk === '较重') return 'font-medium text-amber-700';
    return 'text-slate-700';
  };

  const hasActiveFilter = Boolean(
    filters.street ||
      filters.community ||
      filters.dateFrom ||
      filters.dateTo ||
      filters.category ||
      filters.riskLevel ||
      filters.handleLevel ||
      filters.status ||
      filters.keyword ||
      filters.pendingCallbackOnly
  );

  const openDispatchModal = (issue: IssueLedgerRecord) => {
    setDispatchLevel(issue.handleLevel ?? '社区办理');
    setDispatchHandlerId(issue.handlerId ?? '');
    setDispatchHandlerName(issue.handler === '—' ? '' : issue.handler);
    setDispatchDeadline(
      issue.deadline === '—' ? '2026-12-13' : issue.deadline
    );
    setDispatchNote('');
    setDispatchError(null);
    setDispatchModalOpen(true);
  };

  const openCompleteModal = (issue: IssueLedgerRecord) => {
    setCompleteResult(issue.result || '');
    setCompleteDate(
      issue.closedDate ||
        (issue.sourceVisitDate > '2026-12-07'
          ? issue.sourceVisitDate
          : '2026-12-08')
    );
    setCompleteError(null);
    setCompleteModalOpen(true);
  };

  const openCallbackModal = (issue: IssueLedgerRecord) => {
    setCallbackDate(issue.closedDate || '2026-12-09');
    setCallbackMethod('电话回访');
    setCallbackSatisfaction('满意');
    setCallbackFeedback('');
    setCallbackSummary('');
    setCallbackError(null);
    setCallbackModalOpen(true);
  };

  if (activeIssue) {
    const allowDispatch = canDispatchIssue(role, activeIssue);
    const allowComplete = canCompleteIssue(role, activeIssue);
    const allowCallback = canCallbackIssue(role, activeIssue);
    const allowArchive = canArchiveIssue(role, activeIssue);
    const isTransfer = activeIssue.status === '处置中';
    const callbackDue =
      activeIssue.requiresCallback && activeIssue.closedDate
        ? activeIssue.callbackDeadline ||
          computeFiveWorkdaysAfter(activeIssue.closedDate)
        : '';

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => onSelectIssueId(undefined)}
              className="mt-0.5 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>返回台账</span>
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>
                  {activeIssue.street} · {activeIssue.community}
                </span>
                <span className="text-slate-300">·</span>
                <span>{activeIssue.sourceOrigin}</span>
                <span className="text-slate-300">·</span>
                <span className={getStatusClass(activeIssue.status)}>
                  {activeIssue.status}
                </span>
                <span className="text-slate-300">·</span>
                <span className="font-mono text-slate-500">
                  已同步原走访及小程序（{activeIssue.miniProgramSyncedAt}）
                </span>
              </div>
              <h2 className="mt-1 font-mono text-xl font-bold text-slate-900">
                {activeIssue.issueId}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {allowDispatch && (
              <button
                type="button"
                onClick={() => openDispatchModal(activeIssue)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-medium ${
                  isTransfer
                    ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    : 'bg-[#1D4ED8] text-white hover:bg-blue-800'
                }`}
              >
                <Send className="h-3.5 w-3.5" />
                <span>{isTransfer ? '转办' : '分流交办'}</span>
              </button>
            )}

            {allowComplete && (
              <button
                type="button"
                onClick={() => openCompleteModal(activeIssue)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>登记办理结果并办结</span>
              </button>
            )}

            {allowCallback && (
              <button
                type="button"
                onClick={() => openCallbackModal(activeIssue)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                <span>登记回访</span>
              </button>
            )}

            {allowArchive && (
              <button
                type="button"
                onClick={() => {
                  onArchiveIssue(activeIssue.issueId);
                  setFeedback(
                    `问题「${activeIssue.issueId}」已归档，状态已同步回原走访与小程序。`
                  );
                }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-emerald-600 bg-emerald-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-800"
              >
                <Archive className="h-3.5 w-3.5" />
                <span>确认归档</span>
              </button>
            )}
          </div>
        </div>

        <TransientNotice message={feedback} onClose={() => setFeedback(null)} />

        {activeIssue.riskLevel === '重大' && (
          <div className="flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50/70 px-4 py-3 text-xs font-medium text-red-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
            <span>重大风险处置要求：须在2小时内上报</span>
          </div>
        )}

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">问题信息</h3>
          </div>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 px-5 py-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-slate-500">问题编号</dt>
              <dd className="mt-1 font-mono font-medium text-slate-900">
                {activeIssue.issueId}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">发现日期</dt>
              <dd className="mt-1 font-mono tabular-nums text-slate-900">
                {activeIssue.discoveryDate}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">来源走访编号</dt>
              <dd className="mt-1 font-mono tabular-nums">
                <button
                  type="button"
                  onClick={() =>
                    onOpenSourceVisit(
                      activeIssue.sourceVisitId,
                      activeIssue.issueId
                    )
                  }
                  className="inline-flex items-center gap-1 font-medium text-blue-700 underline-offset-2 hover:underline"
                >
                  <span>{activeIssue.sourceVisitCode}</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">街道／社区</dt>
              <dd className="mt-1 text-slate-900">
                {activeIssue.street} ／ {activeIssue.community}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">问题类别</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {activeIssue.category}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">风险等级</dt>
              <dd className={`mt-1 ${getRiskClass(activeIssue.riskLevel)}`}>
                {activeIssue.riskLevel}
                {activeIssue.riskLevel === '重大' ? '（须在2小时内上报）' : ''}
              </dd>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <dt className="text-slate-500">问题描述</dt>
              <dd className="mt-1 text-slate-900">{activeIssue.description}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">办理情况</h3>
          </div>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 px-5 py-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-slate-500">处置层级</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {activeIssue.handleLevel ?? '待交办'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">承办人</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {activeIssue.handler}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">办结时限</dt>
              <dd className="mt-1 font-mono tabular-nums text-slate-900">
                {activeIssue.deadline}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">办结日期</dt>
              <dd className="mt-1 font-mono tabular-nums text-slate-900">
                {activeIssue.closedDate || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">状态</dt>
              <dd className={`mt-1 ${getStatusClass(activeIssue.status)}`}>
                {activeIssue.status}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">办理结果</dt>
              <dd className="mt-1 text-slate-900">
                {activeIssue.result || '—'}
              </dd>
            </div>
          </dl>

          <div className="border-t border-slate-100 px-5 py-4">
            <div className="mb-2.5 text-xs font-semibold text-slate-800">
              办理记录（沿用问题编号 {activeIssue.issueId}）
            </div>
            <div className="overflow-x-auto rounded border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="whitespace-nowrap px-3 py-2 font-medium">
                      环节
                    </th>
                    <th className="whitespace-nowrap px-3 py-2 font-medium">
                      时间
                    </th>
                    <th className="whitespace-nowrap px-3 py-2 font-medium">
                      经办人
                    </th>
                    <th className="whitespace-nowrap px-3 py-2 font-medium">
                      处置层级 / 承办人
                    </th>
                    <th className="px-3 py-2 font-medium">办理说明</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeIssue.handlingLogs.map((log) => (
                    <tr key={log.logId}>
                      <td className="whitespace-nowrap px-3 py-2 font-medium text-slate-900">
                        {log.actionType}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 font-mono tabular-nums text-slate-600">
                        {log.timestamp}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-slate-800">
                        {log.actor}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                        {log.handleLevel
                          ? `${log.handleLevel}${log.handler ? ` · ${log.handler}` : ''}`
                          : '—'}
                      </td>
                      <td className="px-3 py-2 text-slate-700">{log.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">回访记录</h3>
            <div className="text-xs text-slate-600">
              {activeIssue.requiresCallback
                ? callbackDue
                  ? `归档要求：办结后5个工作日内完成回访（截止 ${callbackDue}）`
                  : '归档要求：办结后5个工作日内完成回访'
                : '本事项无强制回访前置要求'}
            </div>
          </div>

          <div className="px-5 py-4">
            {activeIssue.requiresCallback &&
              activeIssue.status === '已办结' &&
              activeIssue.callbackRecords.length === 0 && (
                <div className="mb-3 rounded-md border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950">
                  本问题须完成回访并登记群众评价后方可归档。
                </div>
              )}

            {activeIssue.callbackRecords.length === 0 ? (
              <div className="text-xs text-slate-500">
                暂无回访记录、群众评价
              </div>
            ) : (
              <div className="space-y-3">
                {activeIssue.callbackRecords.map((cb) => (
                  <div
                    key={cb.callbackId}
                    className="rounded-md border border-slate-200 bg-slate-50/60 p-3.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                        <span>{cb.method}</span>
                        <span className="text-slate-300">·</span>
                        <span>回访人：{cb.callbackActor}</span>
                        <span className="text-slate-300">·</span>
                        <span className="text-emerald-700">
                          群众评价：{cb.satisfaction}
                        </span>
                      </div>
                      <span className="font-mono tabular-nums text-slate-500">
                        {cb.callbackDate}
                      </span>
                    </div>
                    <div className="mt-2 text-slate-800">
                      群众意见：{cb.residentFeedback}
                    </div>
                    {cb.summary && (
                      <div className="mt-1 text-slate-600">
                        回访记录：{cb.summary}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {dispatchModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
            <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <h3 className="text-base font-semibold text-slate-900">
                  {isTransfer ? '问题转办' : '分流交办'}
                </h3>
                <button
                  type="button"
                  onClick={() => setDispatchModalOpen(false)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const resolvedName = dispatchHandlerId
                    ? persons.find((p) => p.personId === dispatchHandlerId)
                        ?.name ?? dispatchHandlerName.trim()
                    : dispatchHandlerName.trim();
                  if (!resolvedName) {
                    setDispatchError('请选择或填写承办人');
                    return;
                  }
                  if (!dispatchDeadline) {
                    setDispatchError('请填写办结时限');
                    return;
                  }
                  if (dispatchDeadline < activeIssue.discoveryDate) {
                    setDispatchError('办结时限不得早于发现日期');
                    return;
                  }
                  onDispatchIssue(activeIssue.issueId, {
                    handleLevel: dispatchLevel,
                    handlerId: dispatchHandlerId || undefined,
                    handler: resolvedName,
                    deadline: dispatchDeadline,
                    note: dispatchNote.trim(),
                    isTransfer,
                  });
                  setDispatchModalOpen(false);
                  setFeedback(
                    `已完成${isTransfer ? '转办' : '分流交办'}（${dispatchLevel} · 承办人 ${resolvedName}），状态已更新为「处置中」。`
                  );
                }}
                className="space-y-4 px-5 py-4 text-xs"
              >
                {dispatchError && (
                  <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                    {dispatchError}
                  </div>
                )}

                <div>
                  <label className="block font-medium text-slate-700">
                    处置层级 <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={dispatchLevel}
                    onChange={(e) =>
                      setDispatchLevel(e.target.value as IssueHandleLevel)
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
                  >
                    {ISSUE_HANDLE_LEVELS.map((lv) => (
                      <option key={lv} value={lv}>
                        {lv}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-medium text-slate-700">
                      从人员档案选择承办人
                    </label>
                    <select
                      value={dispatchHandlerId}
                      onChange={(e) => {
                        const pid = e.target.value;
                        setDispatchHandlerId(pid);
                        const found = persons.find((p) => p.personId === pid);
                        if (found) setDispatchHandlerName(found.name);
                      }}
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
                    >
                      <option value="">手动填写或指定专员</option>
                      {persons.map((p) => (
                        <option key={p.personId} value={p.personId}>
                          {p.name}（{p.community} · {p.postCategory}）
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700">
                      承办人 <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={dispatchHandlerName}
                      onChange={(e) => {
                        setDispatchHandlerId('');
                        setDispatchHandlerName(e.target.value);
                      }}
                      placeholder="填写承办人姓名"
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-slate-700">
                    办结时限 <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="date"
                    value={dispatchDeadline}
                    onChange={(e) => setDispatchDeadline(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700">
                    办理意见
                  </label>
                  <textarea
                    rows={2}
                    value={dispatchNote}
                    onChange={(e) => setDispatchNote(e.target.value)}
                    placeholder="填写交办或转办要求"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setDispatchModalOpen(false)}
                    className="rounded-md border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="rounded-md bg-[#1D4ED8] px-4 py-2 font-medium text-white hover:bg-blue-800"
                  >
                    确认{isTransfer ? '转办' : '交办'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {completeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
            <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <h3 className="text-base font-semibold text-slate-900">
                  登记办理结果并办结
                </h3>
                <button
                  type="button"
                  onClick={() => setCompleteModalOpen(false)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!completeResult.trim()) {
                    setCompleteError('请填写办理结果');
                    return;
                  }
                  if (!completeDate) {
                    setCompleteError('请填写办结日期');
                    return;
                  }
                  if (completeDate < activeIssue.sourceVisitDate) {
                    setCompleteError(
                      `办结日期不得早于走访日期（${activeIssue.sourceVisitDate}）`
                    );
                    return;
                  }
                  onCompleteIssue(activeIssue.issueId, {
                    result: completeResult.trim(),
                    closedDate: completeDate,
                  });
                  setCompleteModalOpen(false);
                  setFeedback(
                    `问题「${activeIssue.issueId}」已办结，办理结果已同步至原走访记录及小程序。`
                  );
                }}
                className="space-y-4 px-5 py-4 text-xs"
              >
                {completeError && (
                  <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                    {completeError}
                  </div>
                )}

                <div>
                  <label className="block font-medium text-slate-700">
                    办结日期 <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="date"
                    value={completeDate}
                    onChange={(e) => setCompleteDate(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-slate-900"
                  />
                  <div className="mt-1 text-[11px] text-slate-500">
                    来源走访日期：{activeIssue.sourceVisitDate}
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-slate-700">
                    办理结果 <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={completeResult}
                    onChange={(e) => setCompleteResult(e.target.value)}
                    placeholder="填写具体整改及落实结果"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCompleteModalOpen(false)}
                    className="rounded-md border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="rounded-md bg-[#1D4ED8] px-4 py-2 font-medium text-white hover:bg-blue-800"
                  >
                    提交办结
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {callbackModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
            <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <h3 className="text-base font-semibold text-slate-900">
                  登记回访记录
                </h3>
                <button
                  type="button"
                  onClick={() => setCallbackModalOpen(false)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!callbackDate) {
                    setCallbackError('请填写回访日期');
                    return;
                  }
                  if (
                    activeIssue.closedDate &&
                    callbackDate < activeIssue.closedDate
                  ) {
                    setCallbackError('回访日期不得早于办结日期');
                    return;
                  }
                  if (!callbackFeedback.trim()) {
                    setCallbackError('请填写群众评价意见');
                    return;
                  }
                  onAddCallback(activeIssue.issueId, {
                    callbackDate,
                    callbackActor: role.name,
                    method: callbackMethod,
                    residentFeedback: callbackFeedback.trim(),
                    satisfaction: callbackSatisfaction,
                    summary: callbackSummary.trim(),
                  });
                  setCallbackModalOpen(false);
                  setFeedback(
                    `已登记回访记录，问题「${activeIssue.issueId}」状态更新为「已回访」。`
                  );
                }}
                className="space-y-4 px-5 py-4 text-xs"
              >
                {callbackError && (
                  <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                    {callbackError}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700">
                      回访日期 <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="date"
                      value={callbackDate}
                      onChange={(e) => setCallbackDate(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700">
                      回访方式
                    </label>
                    <select
                      value={callbackMethod}
                      onChange={(e) =>
                        setCallbackMethod(
                          e.target.value as '电话回访' | '入户回访' | '线上回访'
                        )
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
                    >
                      <option value="电话回访">电话回访</option>
                      <option value="入户回访">入户回访</option>
                      <option value="线上回访">线上回访</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-slate-700">
                    群众评价
                  </label>
                  <select
                    value={callbackSatisfaction}
                    onChange={(e) =>
                      setCallbackSatisfaction(
                        e.target.value as '满意' | '基本满意' | '不满意'
                      )
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
                  >
                    <option value="满意">满意</option>
                    <option value="基本满意">基本满意</option>
                    <option value="不满意">不满意</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700">
                    群众意见 <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    rows={2}
                    value={callbackFeedback}
                    onChange={(e) => setCallbackFeedback(e.target.value)}
                    placeholder="填写居民对处置结果的反馈意见"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700">
                    回访情况说明
                  </label>
                  <input
                    type="text"
                    value={callbackSummary}
                    onChange={(e) => setCallbackSummary(e.target.value)}
                    placeholder="选填补充核查说明"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCallbackModalOpen(false)}
                    className="rounded-md border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="rounded-md bg-[#1D4ED8] px-4 py-2 font-medium text-white hover:bg-blue-800"
                  >
                    保存回访
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() =>
              onChangeFilters({ ...filters, pendingCallbackOnly: false })
            }
            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              !filters.pendingCallbackOnly
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="tabular-nums">
              全部问题（{scopedIssues.length}）
            </span>
          </button>
          <button
            type="button"
            onClick={() =>
              onChangeFilters({
                ...filters,
                status: '',
                pendingCallbackOnly: true,
              })
            }
            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              filters.pendingCallbackOnly
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="tabular-nums">
              待回访（{pendingCallbackCount}）
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canReportMiniProgramIssue(role.id) && (
            <button
              type="button"
              onClick={() => {
                setReportVisitId(scopedVisitsForReport[0]?.visitId ?? '');
                setReportCategory('安全隐患');
                setReportRiskLevel('一般');
                setReportDescription('');
                setReportError(null);
                setReportModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>小程序上报问题</span>
            </button>
          )}
        </div>
      </div>

      <TransientNotice message={feedback} onClose={() => setFeedback(null)} />

      <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filters.keyword}
              onChange={(e) =>
                onChangeFilters({ ...filters, keyword: e.target.value })
              }
              placeholder="搜索问题编号、来源走访编号或问题描述"
              className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) =>
                onChangeFilters({ ...filters, dateFrom: e.target.value })
              }
              aria-label="起始发现日期"
              className="rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-700"
            />
            <span className="text-xs text-slate-400">至</span>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) =>
                onChangeFilters({ ...filters, dateTo: e.target.value })
              }
              aria-label="结束发现日期"
              className="rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-700"
            />
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
            >
              重置筛选
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <select
            value={filters.street}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                street: e.target.value,
                community: '',
              })
            }
            aria-label="街道"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部街道</option>
            {streetOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            value={filters.community}
            onChange={(e) =>
              onChangeFilters({ ...filters, community: e.target.value })
            }
            aria-label="社区"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部社区</option>
            {communityOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            value={filters.category}
            onChange={(e) =>
              onChangeFilters({ ...filters, category: e.target.value })
            }
            aria-label="问题类别"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部问题类别</option>
            {ISSUE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={filters.riskLevel}
            onChange={(e) =>
              onChangeFilters({ ...filters, riskLevel: e.target.value })
            }
            aria-label="风险等级"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部风险等级</option>
            {ISSUE_RISK_LEVELS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={filters.handleLevel}
            onChange={(e) =>
              onChangeFilters({ ...filters, handleLevel: e.target.value })
            }
            aria-label="处置层级"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部处置层级</option>
            {ISSUE_HANDLE_LEVELS.map((lv) => (
              <option key={lv} value={lv}>
                {lv}
              </option>
            ))}
          </select>

          <select
            value={filters.status}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                status: e.target.value,
                pendingCallbackOnly: false,
              })
            }
            aria-label="状态"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部状态</option>
            {ISSUE_HANDLE_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  问题编号
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  问题类别
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  问题描述
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  风险等级
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  处置层级
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  承办人
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  办结时限
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  状态
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredIssues.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    暂无符合条件的问题记录
                  </td>
                </tr>
              ) : (
                filteredIssues.map((issue) => (
                  <tr key={issue.issueId} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 font-mono font-medium tabular-nums text-slate-900">
                      {issue.issueId}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-800">
                      {issue.category}
                    </td>
                    <td className="px-4 py-3 text-slate-900">
                      {issue.description}
                    </td>
                    <td
                      className={`whitespace-nowrap px-4 py-3 ${getRiskClass(
                        issue.riskLevel
                      )}`}
                    >
                      {issue.riskLevel}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {issue.handleLevel ?? '待交办'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-800">
                      {issue.handler}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-700">
                      {issue.deadline}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className={getStatusClass(issue.status)}>
                        {issue.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onSelectIssueId(issue.issueId)}
                        className="inline-flex items-center whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-blue-700 transition-colors hover:border-blue-400 hover:bg-blue-50/60"
                      >
                        查看详情
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {reportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="text-base font-semibold text-slate-900">
                小程序上报走访问题
              </h3>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!reportVisitId) {
                  setReportError('请选择来源走访记录');
                  return;
                }
                if (!reportDescription.trim()) {
                  setReportError('请填写问题描述');
                  return;
                }
                const created = onReportMiniProgramIssue({
                  sourceVisitId: reportVisitId,
                  category: reportCategory,
                  riskLevel: reportRiskLevel,
                  description: reportDescription.trim(),
                });
                setReportModalOpen(false);
                onSelectIssueId(created.issueId);
                setFeedback(
                  `已接收小程序上报问题「${created.issueId}」，已关联原走访并进入待处置队列。`
                );
              }}
              className="space-y-4 px-5 py-4 text-xs"
            >
              {reportError && (
                <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                  {reportError}
                </div>
              )}

              <div>
                <label className="block font-medium text-slate-700">
                  来源走访编号 <span className="text-red-600">*</span>
                </label>
                <select
                  value={reportVisitId}
                  onChange={(e) => setReportVisitId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
                >
                  {scopedVisitsForReport.map((v) => (
                    <option key={v.visitId} value={v.visitId}>
                      {v.visitCode} · {v.visitDate} · {v.address}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700">
                    问题类别
                  </label>
                  <select
                    value={reportCategory}
                    onChange={(e) =>
                      setReportCategory(e.target.value as IssueCategory)
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
                  >
                    {ISSUE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700">
                    风险等级
                  </label>
                  <select
                    value={reportRiskLevel}
                    onChange={(e) =>
                      setReportRiskLevel(e.target.value as IssueRiskLevel)
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
                  >
                    {ISSUE_RISK_LEVELS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {reportRiskLevel === '重大' && (
                <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-800">
                  重大风险：须在2小时内上报
                </div>
              )}

              <div>
                <label className="block font-medium text-slate-700">
                  问题描述 <span className="text-red-600">*</span>
                </label>
                <textarea
                  rows={3}
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  placeholder="填写走访发现的具体问题情况"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="rounded-md border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#1D4ED8] px-4 py-2 font-medium text-white hover:bg-blue-800"
                >
                  提交上报
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
