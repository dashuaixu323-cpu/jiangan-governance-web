import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  AssessmentBatch,
  EVIDENCE_AUDIT_CONCLUSIONS,
  EvidenceAuditConclusion,
  EvidenceAuditSummary,
  EvidenceItemAuditLog,
  EvidenceSubmissionItem,
  canAuditEvidence,
} from '../data/assessmentData';
import { IssueLedgerRecord } from '../data/issueData';
import {
  MenuId,
  ROLE_VISIBLE_MENUS,
  RoleDefinition,
  VisitRecord,
} from '../data/platformData';
import { TransientNotice, useTransientNotice } from './TransientNotice';

interface EvidenceAuditViewProps {
  role: RoleDefinition;
  batches: AssessmentBatch[];
  auditSummaries: EvidenceAuditSummary[];
  submissions: EvidenceSubmissionItem[];
  visitRecords: VisitRecord[];
  issues: IssueLedgerRecord[];
  initialRecordId?: string;
  initialFilterLabel?: string;
  initialBatchId?: string;
  onAuditItem: (
    submissionId: string,
    action: 'approve' | 'return',
    reviewerName: string,
    content: string
  ) => void;
  onSaveAuditSummary: (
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
  ) => void;
  onNavigateModule: (
    menuId: MenuId,
    options?: {
      selectedRecordId?: string;
      activeTab?: string;
      selectedPersonName?: string;
      filterLabel?: string;
    }
  ) => void;
}

const AUTO_LINKED_SEQS = new Set([5, 7, 8, 9]);

export const EvidenceAuditView: React.FC<EvidenceAuditViewProps> = ({
  role,
  batches,
  auditSummaries,
  submissions,
  visitRecords,
  issues,
  initialRecordId,
  initialFilterLabel,
  initialBatchId,
  onAuditItem,
  onSaveAuditSummary,
  onNavigateModule,
}) => {
  const [batchFilter, setBatchFilter] = useState<string>(initialBatchId ?? '全部');
  const [conclusionFilter, setConclusionFilter] = useState<string>(
    initialFilterLabel === '待审核' ? '待审核' : '全部'
  );
  const [searchText, setSearchText] = useState<string>('');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(
    initialRecordId ?? null
  );
  const [previewItem, setPreviewItem] = useState<EvidenceSubmissionItem | null>(
    null
  );

  const [returningItem, setReturningItem] =
    useState<EvidenceSubmissionItem | null>(null);
  const [returnReasonText, setReturnReasonText] = useState<string>('');
  const [returnError, setReturnError] = useState<string | null>(null);

  const [draftMissingDesc, setDraftMissingDesc] = useState<string>('');
  const [draftFormalReview, setDraftFormalReview] =
    useState<string>('齐全、规范');
  const [draftSubstantiveReview, setDraftSubstantiveReview] =
    useState<string>('真实、有效');
  const [draftConclusion, setDraftConclusion] =
    useState<EvidenceAuditConclusion>('通过');
  const [draftFailReason, setDraftFailReason] = useState<string>('');
  const [draftReturnedIds, setDraftReturnedIds] = useState<string[]>([]);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [feedback, setFeedback] = useTransientNotice();

  const canAudit = canAuditEvidence(role.id);
  const canCommunityReviewItem = role.id === 'community_secretary';
  const currentReviewerName =
    role.id === 'street_admin' ? '李××' : role.name;

  useEffect(() => {
    if (initialRecordId !== undefined) {
      setSelectedRecordId(initialRecordId);
    }
  }, [initialRecordId]);

  const scopedSummaries = useMemo(() => {
    return auditSummaries.filter((rec) => {
      if (
        (role.id === 'community_secretary' || role.id === 'community_deputy') &&
        rec.community !== role.communityScope
      ) {
        return false;
      }
      if (batchFilter !== '全部' && rec.batchId !== batchFilter) return false;
      if (conclusionFilter !== '全部' && rec.conclusion !== conclusionFilter) {
        return false;
      }
      if (
        searchText.trim() &&
        !rec.personName.includes(searchText.trim()) &&
        !rec.community.includes(searchText.trim()) &&
        !rec.cycle.includes(searchText.trim())
      ) {
        return false;
      }
      return true;
    });
  }, [auditSummaries, role, batchFilter, conclusionFilter, searchText]);

  const selectedSummary =
    auditSummaries.find((s) => s.recordId === selectedRecordId) ?? null;

  const visiblePersonItems = useMemo(() => {
    if (!selectedSummary) return [];
    return submissions.filter(
      (item) =>
        item.batchId === selectedSummary.batchId &&
        item.personId === selectedSummary.personId &&
        item.status !== '随测评延期' &&
        item.templateSeq !== 10
    );
  }, [submissions, selectedSummary]);

  useEffect(() => {
    if (!selectedSummary) return;
    setDraftMissingDesc(selectedSummary.missingDesc);
    setDraftFormalReview(selectedSummary.formalReview);
    setDraftSubstantiveReview(selectedSummary.substantiveReview);
    setDraftConclusion(
      selectedSummary.conclusion === '待审核' ? '通过' : selectedSummary.conclusion
    );
    setDraftFailReason(selectedSummary.failReason ?? '');
    const returnedIds = visiblePersonItems
      .filter((i) => i.status === '已退回')
      .map((i) => i.submissionId);
    setDraftReturnedIds(returnedIds);
    setSummaryError(null);
  }, [selectedSummary]);

  const openDetail = (rec: EvidenceAuditSummary) => {
    setSelectedRecordId(rec.recordId);
    setDraftMissingDesc(rec.missingDesc);
    setDraftFormalReview(rec.formalReview);
    setDraftSubstantiveReview(rec.substantiveReview);
    setDraftConclusion(rec.conclusion === '待审核' ? '通过' : rec.conclusion);
    setDraftFailReason(rec.failReason ?? '');
    const returnedIds = submissions
      .filter(
        (i) =>
          i.batchId === rec.batchId &&
          i.personId === rec.personId &&
          i.status === '已退回'
      )
      .map((i) => i.submissionId);
    setDraftReturnedIds(returnedIds);
    setSummaryError(null);
    setFeedback(null);
  };

  const hasRowAuditPermission = (item: EvidenceSubmissionItem): boolean => {
    if (canAudit) return true;
    if (canCommunityReviewItem && item.reviewerSubject === '社区书记') {
      return true;
    }
    return false;
  };

  const resolveLinkedRecord = (
    item: EvidenceSubmissionItem
  ): {
    isAutoLinked: boolean;
    hasRecord: boolean;
    label: string;
    refId?: string;
  } => {
    const isAuto =
      AUTO_LINKED_SEQS.has(item.templateSeq) ||
      item.sourceChannel === '考核系统';
    if (!isAuto) {
      return { isAutoLinked: false, hasRecord: false, label: '' };
    }
    if (item.templateSeq === 5) {
      const workerVisits = visitRecords.filter(
        (v) => v.workerId === item.personId
      );
      if (workerVisits.length > 0) {
        const confirmed = workerVisits.filter(
          (v) => v.visitStatus === '已确认'
        ).length;
        return {
          isAutoLinked: true,
          hasRecord: true,
          label: `走访台账：共 ${workerVisits.length} 条（已确认 ${confirmed} 条）`,
          refId: workerVisits[0].visitId,
        };
      }
      if (item.linkedRefId && item.linkedSummary) {
        return {
          isAutoLinked: true,
          hasRecord: true,
          label: item.linkedSummary,
          refId: item.linkedRefId,
        };
      }
      return { isAutoLinked: true, hasRecord: false, label: '' };
    }

    if (item.templateSeq === 7) {
      if (item.linkedRefId && item.linkedSummary) {
        return {
          isAutoLinked: true,
          hasRecord: true,
          label: item.linkedSummary,
          refId: item.linkedRefId,
        };
      }
      return { isAutoLinked: true, hasRecord: false, label: '' };
    }

    if (item.templateSeq === 8) {
      const personIssues = issues.filter(
        (iss) =>
          iss.reporterId === item.personId || iss.handlerId === item.personId
      );
      if (personIssues.length > 0) {
        const target =
          personIssues.find((iss) => iss.issueId === item.linkedRefId) ??
          personIssues[0];
        return {
          isAutoLinked: true,
          hasRecord: true,
          label:
            item.linkedSummary ??
            `问题台账 ${target.issueId}：${target.description}（${target.status}）`,
          refId: target.issueId,
        };
      }
      if (item.linkedRefId && item.linkedSummary) {
        return {
          isAutoLinked: true,
          hasRecord: true,
          label: item.linkedSummary,
          refId: item.linkedRefId,
        };
      }
      return { isAutoLinked: true, hasRecord: false, label: '' };
    }

    if (item.templateSeq === 9) {
      const callbackIssues = issues.filter(
        (iss) =>
          (iss.reporterId === item.personId ||
            iss.handlerId === item.personId) &&
          iss.callbackRecords.length > 0
      );
      if (callbackIssues.length > 0) {
        const target =
          callbackIssues.find((iss) => iss.issueId === item.linkedRefId) ??
          callbackIssues[0];
        const cb = target.callbackRecords[0];
        return {
          isAutoLinked: true,
          hasRecord: true,
          label:
            item.linkedSummary ??
            `回访记录 ${target.issueId}：${cb.method}（${cb.satisfaction}）`,
          refId: target.issueId,
        };
      }
      return { isAutoLinked: true, hasRecord: false, label: '' };
    }

    if (item.linkedRefId && item.linkedSummary) {
      return {
        isAutoLinked: true,
        hasRecord: true,
        label: item.linkedSummary,
        refId: item.linkedRefId,
      };
    }
    return { isAutoLinked: true, hasRecord: false, label: '' };
  };

  const handleOpenLinkedRecord = (
    item: EvidenceSubmissionItem,
    refId?: string
  ) => {
    if (!selectedSummary) return;
    if (item.templateSeq === 5) {
      onNavigateModule('visit_ledger', {
        selectedPersonName: selectedSummary.personName,
      });
      return;
    }
    if (item.templateSeq === 7) {
      onNavigateModule('visit_stats', {
        activeTab: '网格覆盖率',
        selectedRecordId: refId ?? 'COVERAGE-202612',
      });
      return;
    }
    if (item.templateSeq === 8 || item.templateSeq === 9) {
      onNavigateModule('issue_ledger', {
        selectedRecordId: refId ?? item.linkedRefId,
        filterLabel: refId ?? item.linkedRefId,
      });
    }
  };

  const getItemAuditLogs = (
    item: EvidenceSubmissionItem
  ): EvidenceItemAuditLog[] => {
    const logs = item.auditLogs ? [...item.auditLogs] : [];
    if (
      logs.length === 0 &&
      item.status === '已退回' &&
      item.returnReason
    ) {
      logs.push({
        logId: `FALLBACK-${item.submissionId}`,
        type: '退回补正',
        content: item.returnReason,
        actor: item.reviewedBy ?? item.reviewerSubject,
        createdAt: item.reviewedAt ?? '—',
      });
    }
    return logs;
  };

  const handleApproveItem = (item: EvidenceSubmissionItem) => {
    onAuditItem(item.submissionId, 'approve', currentReviewerName, '材料核查通过');
    setFeedback(`已通过「${item.personName}」的「${item.materialName}」`);
  };

  const handleConfirmReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returningItem) return;
    if (!returnReasonText.trim()) {
      setReturnError('请填写退回原因');
      return;
    }
    onAuditItem(
      returningItem.submissionId,
      'return',
      currentReviewerName,
      returnReasonText.trim()
    );
    setFeedback(`已退回「${returningItem.personName}」的「${returningItem.materialName}」`);
    setReturningItem(null);
    setReturnReasonText('');
    setReturnError(null);
  };

  const toggleReturnedId = (submissionId: string) => {
    setDraftReturnedIds((prev) =>
      prev.includes(submissionId)
        ? prev.filter((id) => id !== submissionId)
        : [...prev, submissionId]
    );
  };

  const handleSaveSummarySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSummary) return;
    if (draftConclusion === '不通过') {
      if (!draftFailReason.trim() || draftReturnedIds.length === 0) {
        setSummaryError('选择「不通过」时，请填写理由并选择需退回的材料');
        return;
      }
    }
    setSummaryError(null);
    onSaveAuditSummary(selectedSummary.recordId, {
      missingDesc: draftMissingDesc.trim() || '无',
      formalReview: draftFormalReview.trim() || '齐全、规范',
      substantiveReview: draftSubstantiveReview.trim() || '真实、有效',
      conclusion: draftConclusion,
      reviewer: currentReviewerName,
      failReason:
        draftConclusion === '不通过' ? draftFailReason.trim() : undefined,
      returnedSubmissionIds:
        draftConclusion === '不通过' ? draftReturnedIds : undefined,
    });
    setFeedback(
      `已确认「${selectedSummary.personName} · ${selectedSummary.cycle}」审核结论：${draftConclusion}`
    );
  };

  const handleExportCsv = () => {
    const headers = [
      '社区',
      '姓名',
      '考核周期',
      '应报项数',
      '实报项数',
      '缺项说明',
      '形式审查',
      '实质审查',
      '审核人',
      '审核日期',
      '审核结论',
    ];
    const rows = scopedSummaries.map((r) => [
      r.community,
      r.personName,
      r.cycle,
      r.requiredCount,
      r.submittedCount,
      r.missingDesc,
      r.formalReview,
      r.substantiveReview,
      r.reviewer,
      r.reviewDate,
      r.conclusion,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '佐证资料审核登记表.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {selectedSummary ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-5 py-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedRecordId(null);
                  setFeedback(null);
                }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>返回审核列表</span>
              </button>
              <h2 className="text-base font-semibold text-slate-900">
                {selectedSummary.personName} · {selectedSummary.community} ·{' '}
                {selectedSummary.cycle} 佐证资料明细
              </h2>
            </div>

            <div className="text-xs font-semibold">
              审核结论：
              <span
                className={
                  selectedSummary.conclusion === '通过' ||
                  selectedSummary.conclusion === '补正后通过'
                    ? 'text-emerald-700'
                    : selectedSummary.conclusion === '不通过'
                      ? 'text-rose-700'
                      : 'text-amber-700'
                }
              >
                {selectedSummary.conclusion}
              </span>
            </div>
          </div>

          <TransientNotice
            message={feedback}
            onClose={() => setFeedback(null)}
            variant="emerald"
          />

          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-semibold text-slate-900">
                佐证资料明细
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-3 font-semibold">
                      序号
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-semibold">
                      考核维度
                    </th>
                    <th className="px-4 py-3 font-semibold">佐证材料名称</th>
                    <th className="whitespace-nowrap px-4 py-3 font-semibold">
                      审核人
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      报送附件／关联记录
                    </th>
                    <th className="px-4 py-3 font-semibold">审核记录</th>
                    <th className="whitespace-nowrap px-4 py-3 font-semibold">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {visiblePersonItems.map((item) => {
                    const linked = resolveLinkedRecord(item);
                    const logs = getItemAuditLogs(item);
                    const allowRowAudit = hasRowAuditPermission(item);
                    const hasSubmittedMaterial = Boolean(
                      item.fileName || linked.hasRecord
                    );

                    return (
                      <tr key={item.submissionId} className="align-top">
                        <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-500">
                          {String(item.templateSeq).padStart(2, '0')}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          {item.dimension}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {item.materialName}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          {item.reviewerSubject}
                        </td>
                        <td className="px-4 py-3">
                          <div className="space-y-1.5">
                            {linked.isAutoLinked ? (
                              linked.hasRecord ? (
                                (item.templateSeq === 8 ||
                                  item.templateSeq === 9) &&
                                !ROLE_VISIBLE_MENUS[role.id].includes(
                                  'issue_ledger'
                                ) ? (
                                  <span className="text-slate-700">
                                    {linked.label}
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOpenLinkedRecord(item, linked.refId)
                                    }
                                    className="inline-flex items-center gap-1 text-left font-medium text-blue-700 hover:underline"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                                    <span>{linked.label}</span>
                                  </button>
                                )
                              ) : (
                                <span className="text-slate-400">
                                  暂无关联记录
                                </span>
                              )
                            ) : item.fileName ? (
                              <button
                                type="button"
                                onClick={() => setPreviewItem(item)}
                                className="inline-flex items-center gap-1.5 text-left font-medium text-blue-700 hover:underline"
                              >
                                <FileText className="h-3.5 w-3.5 shrink-0" />
                                <span>{item.fileName}</span>
                              </button>
                            ) : (
                              <span className="text-slate-400">尚未提交</span>
                            )}

                            {linked.isAutoLinked && item.fileName && (
                              <div>
                                <button
                                  type="button"
                                  onClick={() => setPreviewItem(item)}
                                  className="inline-flex items-center gap-1.5 text-left font-medium text-blue-700 hover:underline"
                                >
                                  <FileText className="h-3.5 w-3.5 shrink-0" />
                                  <span>{item.fileName}</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {logs.length === 0 ? (
                            <span className="text-slate-400">—</span>
                          ) : (
                            <div className="space-y-1.5">
                              {logs.map((log) => (
                                <div
                                  key={log.logId}
                                  className={
                                    log.type === '退回补正'
                                      ? 'text-rose-700'
                                      : log.type === '补正提交'
                                        ? 'text-blue-700'
                                        : log.type === '审核通过'
                                          ? 'text-emerald-700'
                                          : 'text-slate-700'
                                  }
                                >
                                  <span className="font-mono tabular-nums text-slate-500">
                                    {log.createdAt}
                                  </span>{' '}
                                  <span className="font-medium">
                                    {log.actor} · {log.type}：
                                  </span>
                                  <span>{log.content}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {item.fileName && (
                              <button
                                type="button"
                                onClick={() => setPreviewItem(item)}
                                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 hover:border-blue-400 hover:text-blue-700"
                              >
                                <Eye className="h-3 w-3" />
                                <span>预览</span>
                              </button>
                            )}
                            {linked.hasRecord &&
                              !(
                                (item.templateSeq === 8 ||
                                  item.templateSeq === 9) &&
                                !ROLE_VISIBLE_MENUS[role.id].includes(
                                  'issue_ledger'
                                )
                              ) && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenLinkedRecord(item, linked.refId)
                                  }
                                  className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 hover:border-blue-400 hover:text-blue-700"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                  <span>查看关联记录</span>
                                </button>
                              )}
                            {allowRowAudit && hasSubmittedMaterial && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleApproveItem(item)}
                                  className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded border border-emerald-300 bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  <span>通过</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReturningItem(item);
                                    setReturnReasonText('');
                                    setReturnError(null);
                                  }}
                                  className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded border border-rose-300 bg-white px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                                >
                                  <RotateCcw className="h-3 w-3" />
                                  <span>退回补正</span>
                                </button>
                              </>
                            )}
                            {!item.fileName && !linked.hasRecord && (
                              <span className="text-slate-400">—</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-semibold text-slate-900">
                本期审核汇总
              </h3>
            </div>

            {canAudit ? (
              <form
                onSubmit={handleSaveSummarySubmit}
                className="divide-y divide-slate-100 text-xs"
              >
                <div className="grid grid-cols-1 gap-4 px-5 py-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <div className="text-slate-500">应报项数</div>
                    <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-900">
                      {selectedSummary.requiredCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">实报项数</div>
                    <div className="mt-1 flex items-center gap-2 font-mono text-sm font-semibold tabular-nums text-slate-900">
                      <span>{selectedSummary.submittedCount}</span>
                      {selectedSummary.requiredCount >
                        selectedSummary.submittedCount && (
                        <span className="font-sans text-xs font-medium text-amber-700">
                          缺项{' '}
                          {selectedSummary.requiredCount -
                            selectedSummary.submittedCount}{' '}
                          项
                        </span>
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">审核人</div>
                    <div className="mt-1 text-sm font-medium text-slate-900">
                      {currentReviewerName}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">审核日期</div>
                    <div className="mt-1 font-mono text-sm tabular-nums text-slate-900">
                      {selectedSummary.reviewDate}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-[140px_1fr] sm:items-center">
                  <label
                    htmlFor="missing-desc-input"
                    className="font-medium text-slate-700"
                  >
                    缺项说明
                  </label>
                  <div className="max-w-2xl">
                    <input
                      id="missing-desc-input"
                      type="text"
                      value={draftMissingDesc}
                      onChange={(e) => setDraftMissingDesc(e.target.value)}
                      placeholder="无"
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-[140px_1fr] sm:items-center">
                  <label
                    htmlFor="formal-review-input"
                    className="font-medium text-slate-700"
                  >
                    形式审查
                  </label>
                  <div className="max-w-md">
                    <input
                      id="formal-review-input"
                      type="text"
                      value={draftFormalReview}
                      onChange={(e) => setDraftFormalReview(e.target.value)}
                      placeholder="齐全、规范"
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-[140px_1fr] sm:items-center">
                  <label
                    htmlFor="substantive-review-input"
                    className="font-medium text-slate-700"
                  >
                    实质审查
                  </label>
                  <div className="max-w-md">
                    <input
                      id="substantive-review-input"
                      type="text"
                      value={draftSubstantiveReview}
                      onChange={(e) =>
                        setDraftSubstantiveReview(e.target.value)
                      }
                      placeholder="真实、有效"
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-[140px_1fr] sm:items-center">
                  <label
                    htmlFor="audit-conclusion-select"
                    className="font-medium text-slate-700"
                  >
                    审核结论
                  </label>
                  <div className="max-w-md">
                    <select
                      id="audit-conclusion-select"
                      value={draftConclusion}
                      onChange={(e) => {
                        setDraftConclusion(
                          e.target.value as EvidenceAuditConclusion
                        );
                        setSummaryError(null);
                      }}
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
                    >
                      {EVIDENCE_AUDIT_CONCLUSIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {draftConclusion === '不通过' && (
                  <div className="space-y-4 bg-rose-50/40 px-5 py-4">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[140px_1fr] sm:items-start">
                      <label
                        htmlFor="fail-reason-input"
                        className="pt-1 font-medium text-slate-700"
                      >
                        退回理由
                      </label>
                      <div className="max-w-2xl">
                        <textarea
                          id="fail-reason-input"
                          rows={2}
                          value={draftFailReason}
                          onChange={(e) => setDraftFailReason(e.target.value)}
                          placeholder="请输入不通过理由"
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[140px_1fr] sm:items-start">
                      <div className="pt-1 font-medium text-slate-700">
                        退回材料
                      </div>
                      <div className="grid max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
                        {visiblePersonItems.map((item) => {
                          const checked = draftReturnedIds.includes(
                            item.submissionId
                          );
                          return (
                            <label
                              key={item.submissionId}
                              className="flex cursor-pointer items-start gap-2 rounded border border-slate-200 bg-white px-3 py-2 text-slate-800 hover:border-rose-300"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  toggleReturnedId(item.submissionId)
                                }
                                className="mt-0.5 rounded border-slate-300"
                              />
                              <span>
                                {String(item.templateSeq).padStart(2, '0')} ·{' '}
                                {item.materialName}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {summaryError && (
                  <div className="px-5 py-3 text-rose-700">{summaryError}</div>
                )}

                <div className="flex items-center justify-end gap-3 bg-slate-50/70 px-5 py-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRecordId(null);
                      setFeedback(null);
                    }}
                    className="whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
                  >
                    返回列表
                  </button>
                  <button
                    type="submit"
                    className="whitespace-nowrap shrink-0 rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800"
                  >
                    确认结论
                  </button>
                </div>
              </form>
            ) : (
              <dl className="divide-y divide-slate-100 text-xs">
                <div className="grid grid-cols-1 gap-2 px-5 py-3.5 sm:grid-cols-[140px_1fr]">
                  <dt className="font-medium text-slate-600">应报项数</dt>
                  <dd className="font-mono tabular-nums text-slate-900">
                    {selectedSummary.requiredCount}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-3.5 sm:grid-cols-[140px_1fr]">
                  <dt className="font-medium text-slate-600">实报项数</dt>
                  <dd className="flex items-center gap-2 font-mono tabular-nums text-slate-900">
                    <span>{selectedSummary.submittedCount}</span>
                    {selectedSummary.requiredCount >
                      selectedSummary.submittedCount && (
                      <span className="font-sans text-amber-700">
                        缺项{' '}
                        {selectedSummary.requiredCount -
                          selectedSummary.submittedCount}{' '}
                        项
                      </span>
                    )}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-3.5 sm:grid-cols-[140px_1fr]">
                  <dt className="font-medium text-slate-600">缺项说明</dt>
                  <dd className="text-slate-900">
                    {selectedSummary.missingDesc}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-3.5 sm:grid-cols-[140px_1fr]">
                  <dt className="font-medium text-slate-600">形式审查</dt>
                  <dd className="text-slate-900">
                    {selectedSummary.formalReview}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-3.5 sm:grid-cols-[140px_1fr]">
                  <dt className="font-medium text-slate-600">实质审查</dt>
                  <dd className="text-slate-900">
                    {selectedSummary.substantiveReview}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-3.5 sm:grid-cols-[140px_1fr]">
                  <dt className="font-medium text-slate-600">审核人</dt>
                  <dd className="text-slate-900">{selectedSummary.reviewer}</dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-3.5 sm:grid-cols-[140px_1fr]">
                  <dt className="font-medium text-slate-600">审核日期</dt>
                  <dd className="font-mono tabular-nums text-slate-900">
                    {selectedSummary.reviewDate}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-3.5 sm:grid-cols-[140px_1fr]">
                  <dt className="font-medium text-slate-600">审核结论</dt>
                  <dd className="font-semibold text-slate-900">
                    {selectedSummary.conclusion}
                  </dd>
                </div>
                {selectedSummary.conclusion === '不通过' &&
                  selectedSummary.failReason && (
                    <div className="grid grid-cols-1 gap-2 px-5 py-3.5 sm:grid-cols-[140px_1fr]">
                      <dt className="font-medium text-slate-600">退回理由</dt>
                      <dd className="text-rose-700">
                        {selectedSummary.failReason}
                      </dd>
                    </div>
                  )}
                {selectedSummary.conclusion === '不通过' &&
                  selectedSummary.returnedMaterialNames &&
                  selectedSummary.returnedMaterialNames.length > 0 && (
                    <div className="grid grid-cols-1 gap-2 px-5 py-3.5 sm:grid-cols-[140px_1fr]">
                      <dt className="font-medium text-slate-600">退回材料</dt>
                      <dd className="text-slate-900">
                        {selectedSummary.returnedMaterialNames.join('、')}
                      </dd>
                    </div>
                  )}
              </dl>
            )}
          </section>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="搜索姓名、社区、周期"
                  className="w-48 rounded-md border border-slate-300 py-1.5 pl-8 pr-3 text-xs text-slate-900"
                />
              </div>

              <select
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value)}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
              >
                <option value="全部">全部考核批次</option>
                {batches.map((b) => (
                  <option key={b.batchId} value={b.batchId}>
                    {b.batchCode}
                  </option>
                ))}
              </select>

              <select
                value={conclusionFilter}
                onChange={(e) => setConclusionFilter(e.target.value)}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
              >
                <option value="全部">全部结论</option>
                <option value="待审核">待审核</option>
                <option value="通过">通过</option>
                <option value="补正后通过">补正后通过</option>
                <option value="不通过">不通过</option>
              </select>
            </div>

            {canAudit && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
              >
                <Download className="h-3.5 w-3.5" />
                <span>导出审核登记表</span>
              </button>
            )}
          </div>

          <TransientNotice
            message={feedback}
            onClose={() => setFeedback(null)}
            variant="emerald"
          />

          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">社区</th>
                    <th className="px-4 py-3 font-semibold">姓名</th>
                    <th className="px-4 py-3 font-semibold">考核周期</th>
                    <th className="px-4 py-3 font-semibold">应报项数</th>
                    <th className="px-4 py-3 font-semibold">实报项数</th>
                    <th className="px-4 py-3 font-semibold">缺项说明</th>
                    <th className="px-4 py-3 font-semibold">形式审查</th>
                    <th className="px-4 py-3 font-semibold">实质审查</th>
                    <th className="px-4 py-3 font-semibold">审核人</th>
                    <th className="px-4 py-3 font-semibold">审核日期</th>
                    <th className="px-4 py-3 font-semibold">审核结论</th>
                    <th className="px-4 py-3 font-semibold">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {scopedSummaries.map((rec) => (
                    <tr
                      key={rec.recordId}
                      className="transition-colors hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-4 py-3">
                        {rec.community}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                        {rec.personName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono font-medium">
                        {rec.cycle}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums">
                        {rec.requiredCount}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums">
                        {rec.submittedCount}
                      </td>
                      <td className="px-4 py-3">{rec.missingDesc}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {rec.formalReview}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {rec.substantiveReview}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {rec.reviewer}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums">
                        {rec.reviewDate}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold">
                        <span
                          className={
                            rec.conclusion === '通过' ||
                            rec.conclusion === '补正后通过'
                              ? 'text-emerald-700'
                              : rec.conclusion === '不通过'
                                ? 'text-rose-700'
                                : 'text-amber-700'
                          }
                        >
                          {rec.conclusion}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <button
                          type="button"
                          onClick={() => openDetail(rec)}
                          className="whitespace-nowrap shrink-0 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                        >
                          {canAudit || canCommunityReviewItem
                            ? '核查明细'
                            : '查看明细'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {returningItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <span className="text-sm font-semibold text-slate-900">
                退回补正
              </span>
              <button
                type="button"
                onClick={() => setReturningItem(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmReturn} className="space-y-4 p-5 text-xs">
              <div className="text-slate-700">
                退回对象：<strong>{returningItem.personName}</strong> ·{' '}
                {returningItem.materialName}
              </div>
              {returnError && (
                <div className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700">
                  {returnError}
                </div>
              )}
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  退回原因
                </label>
                <textarea
                  rows={3}
                  value={returnReasonText}
                  onChange={(e) => setReturnReasonText(e.target.value)}
                  placeholder="请输入具体退回原因"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReturningItem(null)}
                  className="rounded-md border border-slate-300 bg-white px-4 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-rose-700 px-4 py-1.5 font-medium text-white hover:bg-rose-800"
                >
                  确认退回
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <span className="text-sm font-semibold text-slate-900">
                佐证附件预览
              </span>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 p-5 text-xs text-slate-700">
              <div className="font-semibold text-slate-900">
                {previewItem.materialName}
              </div>
              <div className="space-y-1.5 rounded-md border border-slate-200 bg-slate-50 p-4">
                <div>文件名：{previewItem.fileName}</div>
                <div>文件大小：{previewItem.fileSize ?? '1.0 MB'}</div>
                <div>报送日期：{previewItem.uploadedAt ?? '—'}</div>
                <div>报送人：{previewItem.personName}</div>
                <div>审核人：{previewItem.reviewerSubject}</div>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="rounded-md bg-blue-700 px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
