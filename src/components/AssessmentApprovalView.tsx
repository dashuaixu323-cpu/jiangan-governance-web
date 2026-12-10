import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FileSearch,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  ASSESSMENT_GRADES,
  AnnualPersonAssessment,
  AssessmentBatch,
  AssessmentGrade,
  AssessmentObjection,
  EvidenceSubmissionItem,
  QuarterlyPersonScore,
  canApproveAssessment,
} from '../data/assessmentData';
import { RoleDefinition } from '../data/platformData';
import { TransientNotice, useTransientNotice } from './TransientNotice';

interface AssessmentApprovalViewProps {
  role: RoleDefinition;
  batches: AssessmentBatch[];
  quarterlyScores: QuarterlyPersonScore[];
  annualAssessments: AnnualPersonAssessment[];
  submissions: EvidenceSubmissionItem[];
  initialTab?: string;
  initialBatchId?: string;
  onApproveQuarterly: (scoreId: string, approverName: string) => void;
  onReturnQuarterly: (scoreId: string, reason: string) => void;
  onArchiveQuarterly: (scoreId: string) => void;
  onAddQuarterlyObjection: (scoreId: string, obj: AssessmentObjection) => void;
  onUpdateQuarterlyObjection: (
    scoreId: string,
    objectionId: string,
    updates: Partial<AssessmentObjection>,
    adjustedGrade?: AssessmentGrade
  ) => void;
  onApproveAnnual: (annualId: string, approverName: string) => void;
  onReturnAnnual: (annualId: string, reason: string) => void;
  onArchiveAnnual: (annualId: string) => void;
}

export const AssessmentApprovalView: React.FC<AssessmentApprovalViewProps> = ({
  role,
  batches,
  quarterlyScores,
  annualAssessments,
  submissions,
  initialTab,
  initialBatchId,
  onApproveQuarterly,
  onReturnQuarterly,
  onArchiveQuarterly,
  onAddQuarterlyObjection,
  onUpdateQuarterlyObjection,
  onApproveAnnual,
  onReturnAnnual,
  onArchiveAnnual,
}) => {
  const [activeTab, setActiveTab] = useState<'结果审定' | '公示'>(
    initialTab === '公示' ? '公示' : '结果审定'
  );
  const [selectedBatchId, setSelectedBatchId] = useState<string>(
    initialBatchId ?? 'B-2026Q1'
  );
  const [statusFilter, setStatusFilter] = useState<string>('全部');

  const [traceRecordId, setTraceRecordId] = useState<string | null>(null);
  const [returnTargetId, setReturnTargetId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState<string>('');
  const [objectionTargetId, setObjectionTargetId] = useState<string | null>(null);
  const [objectionContent, setObjectionContent] = useState<string>('');
  const [activeObjectionEdit, setActiveObjectionEdit] = useState<{
    recordId: string;
    objection: AssessmentObjection;
  } | null>(null);
  const [objStepNote, setObjStepNote] = useState<string>('');
  const [objAdjustedGrade, setObjAdjustedGrade] = useState<string>('');
  const [feedback, setFeedback] = useTransientNotice();
  const [errorMsg, setErrorMsg] = useTransientNotice();

  const selectedBatch =
    batches.find((b) => b.batchId === selectedBatchId) ?? batches[0];
  const isAnnualBatch = selectedBatch?.cycleType === '年度考核';
  const canApprove = canApproveAssessment(role.id);

  const scopedQuarterly = useMemo(() => {
    return quarterlyScores
      .filter((s) => s.batchId === selectedBatchId)
      .filter((s) => (role.id === 'street_admin' ? s.street === role.streetScope : true))
      .filter((s) => (statusFilter === '全部' ? true : s.status === statusFilter));
  }, [quarterlyScores, selectedBatchId, role, statusFilter]);

  const scopedAnnual = useMemo(() => {
    return annualAssessments
      .filter((a) => a.batchId === selectedBatchId)
      .filter((a) => (role.id === 'street_admin' ? a.street === role.streetScope : true))
      .filter((a) => (statusFilter === '全部' ? true : a.status === statusFilter));
  }, [annualAssessments, selectedBatchId, role, statusFilter]);

  const quotaStats = useMemo(() => {
    const items = isAnnualBatch ? scopedAnnual : scopedQuarterly;
    const total = items.length;
    const excellentCount = items.filter((i) => i.grade === '优秀').length;
    const pct = total > 0 ? Number(((excellentCount / total) * 100).toFixed(1)) : 0;
    return {
      total,
      excellentCount,
      pct,
      exceeds: pct > 20,
    };
  }, [isAnnualBatch, scopedAnnual, scopedQuarterly]);

  const publishedQuarterly = useMemo(() => {
    return quarterlyScores.filter(
      (s) =>
        s.batchId === selectedBatchId &&
        (s.status === '已发布' || s.status === '已归档') &&
        (role.id === 'street_admin' ? s.street === role.streetScope : true)
    );
  }, [quarterlyScores, selectedBatchId, role]);

  const publishedAnnual = useMemo(() => {
    return annualAssessments.filter(
      (a) =>
        a.batchId === selectedBatchId &&
        (a.status === '已发布' || a.status === '已归档') &&
        (role.id === 'street_admin' ? a.street === role.streetScope : true)
    );
  }, [annualAssessments, selectedBatchId, role]);

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnTargetId) return;
    if (!returnReason.trim()) {
      setErrorMsg('请填写退回重算原因');
      return;
    }
    if (isAnnualBatch) {
      onReturnAnnual(returnTargetId, returnReason.trim());
    } else {
      onReturnQuarterly(returnTargetId, returnReason.trim());
    }
    setReturnTargetId(null);
    setReturnReason('');
    setErrorMsg(null);
    setFeedback('已退回评分环节重新核算');
  };

  const handleCreateObjection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!objectionTargetId || !objectionContent.trim()) {
      setErrorMsg('请填写异议事项说明');
      return;
    }
    const obj: AssessmentObjection = {
      objectionId: `OBJ-${Date.now()}`,
      submitterName: role.name,
      submittedAt: new Date().toISOString().slice(0, 10),
      content: objectionContent.trim(),
      stepStatus: '社区初核',
    };
    onAddQuarterlyObjection(objectionTargetId, obj);
    setObjectionTargetId(null);
    setObjectionContent('');
    setErrorMsg(null);
    setFeedback('已提交公示异议，流转至社区初核');
  };

  const handleAdvanceObjection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeObjectionEdit) return;
    const { recordId, objection } = activeObjectionEdit;
    const note = objStepNote.trim() || '经核实确认';
    if (objection.stepStatus === '社区初核') {
      onUpdateQuarterlyObjection(recordId, objection.objectionId, {
        stepStatus: '街道复核',
        communityNote: note,
      });
    } else if (objection.stepStatus === '街道复核') {
      onUpdateQuarterlyObjection(recordId, objection.objectionId, {
        stepStatus: '区级裁定',
        streetNote: note,
      });
    } else if (objection.stepStatus === '区级裁定') {
      const nextGrade = objAdjustedGrade
        ? (objAdjustedGrade as AssessmentGrade)
        : undefined;
      onUpdateQuarterlyObjection(
        recordId,
        objection.objectionId,
        {
          stepStatus: '已办结',
          districtRuling: note,
          adjustedGrade: nextGrade,
          resolvedAt: new Date().toISOString().slice(0, 10),
        },
        nextGrade
      );
    }
    setActiveObjectionEdit(null);
    setObjStepNote('');
    setObjAdjustedGrade('');
    setFeedback('已更新异议核查处理进度');
  };

  const tracedQuarterly = !isAnnualBatch
    ? quarterlyScores.find((q) => q.scoreId === traceRecordId) ?? null
    : null;
  const tracedAnnual = isAnnualBatch
    ? annualAssessments.find((a) => a.annualId === traceRecordId) ?? null
    : null;

  const tracedEvidence = useMemo(() => {
    const personId = tracedQuarterly?.personId ?? tracedAnnual?.personId;
    if (!personId) return [];
    return submissions.filter(
      (s) =>
        s.batchId === selectedBatchId &&
        s.personId === personId &&
        Boolean(s.fileName)
    );
  }, [tracedQuarterly, tracedAnnual, submissions, selectedBatchId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
          {(['结果审定', '公示'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveTab(tab);
                setFeedback(null);
                setErrorMsg(null);
              }}
              className={`whitespace-nowrap rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <select
            value={selectedBatchId}
            onChange={(e) => {
              setSelectedBatchId(e.target.value);
              setTraceRecordId(null);
            }}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800"
          >
            {batches.map((b) => (
              <option key={b.batchId} value={b.batchId}>
                {b.batchCode} · {b.cycleType}
              </option>
            ))}
          </select>

          {activeTab === '结果审定' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800"
            >
              <option value="全部">全部状态</option>
              <option value="待审定">待审定</option>
              <option value="已发布">已发布</option>
              <option value="已归档">已归档</option>
              <option value="评分中">评分中</option>
            </select>
          )}
        </div>
      </div>

      <TransientNotice
        message={feedback}
        onClose={() => setFeedback(null)}
        variant="emerald"
      />

      <TransientNotice
        message={errorMsg}
        onClose={() => setErrorMsg(null)}
        variant="rose"
      />

      {activeTab === '结果审定' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-5 py-3.5 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span>
                当前批次：
                <strong className="ml-1 font-mono text-slate-900">
                  {selectedBatch?.batchCode}
                </strong>
              </span>
              <span>
                参评人数：
                <strong className="ml-1 font-mono tabular-nums text-slate-900">
                  {quotaStats.total}
                </strong>
              </span>
              <span>
                拟定优秀：
                <strong className="ml-1 font-mono tabular-nums text-blue-700">
                  {quotaStats.excellentCount} 人（{quotaStats.pct}%）
                </strong>
              </span>
            </div>
            <div
              className={`font-medium ${
                quotaStats.exceeds ? 'text-rose-700' : 'text-emerald-700'
              }`}
            >
              {quotaStats.exceeds
                ? '优秀比例超过 20% 控制上限'
                : '符合优秀不超过 20% 比例控制要求'}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">姓名</th>
                    <th className="px-4 py-3 font-semibold">社区</th>
                    <th className="px-4 py-3 font-semibold">岗位</th>
                    <th className="px-4 py-3 font-semibold">分项得分</th>
                    <th className="px-4 py-3 font-semibold">加减分</th>
                    <th className="px-4 py-3 font-semibold">综合得分</th>
                    <th className="px-4 py-3 font-semibold">考核等次</th>
                    <th className="px-4 py-3 font-semibold">评分经办</th>
                    <th className="px-4 py-3 font-semibold">考核状态</th>
                    <th className="px-4 py-3 font-semibold">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {!isAnnualBatch &&
                    scopedQuarterly.map((row) => {
                      const hasConflict = row.streetScorerRole === role.id;
                      const isPendingApproval = row.status === '待审定';
                      return (
                        <tr key={row.scoreId} className="hover:bg-slate-50/70">
                          <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                            {row.personName}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {row.community}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {row.postCategory}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums">
                            街{row.streetScore ?? '—'} ／ 社
                            {row.communityScore ?? '—'} ／ 民
                            {row.residentSatisfaction ?? '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums">
                            +{row.bonusPoints} ／ {row.deductionPoints}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold tabular-nums text-blue-700">
                            {row.totalScore !== null
                              ? row.totalScore.toFixed(2)
                              : '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-semibold">
                            {row.grade ?? '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {row.streetScorerName ?? '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-medium">
                            <span
                              className={
                                row.status === '已发布' || row.status === '已归档'
                                  ? 'text-emerald-700'
                                  : row.status === '待审定'
                                    ? 'text-amber-700'
                                    : 'text-slate-600'
                              }
                            >
                              {row.status}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setTraceRecordId(row.scoreId)}
                                className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                              >
                                <FileSearch className="h-3.5 w-3.5" />
                                <span>追溯</span>
                              </button>
                              {canApprove && isPendingApproval && (
                                <>
                                  {hasConflict ? (
                                    <span className="text-[11px] font-medium text-rose-700">
                                      本人已参与评分，不可审定
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onApproveQuarterly(row.scoreId, role.name);
                                        setFeedback(
                                          `已审定通过并发布「${row.personName} · ${row.batchCode}」`
                                        );
                                      }}
                                      className="inline-flex items-center gap-1 rounded bg-blue-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-800"
                                    >
                                      <ShieldCheck className="h-3.5 w-3.5" />
                                      <span>审定并发布</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReturnTargetId(row.scoreId);
                                      setReturnReason('');
                                      setErrorMsg(null);
                                    }}
                                    className="inline-flex items-center gap-1 rounded border border-rose-300 bg-white px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                                  >
                                    <RotateCcw className="h-3.5 w-3.5" />
                                    <span>退回重算</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                  {isAnnualBatch &&
                    scopedAnnual.map((row) => {
                      const hasConflict = row.streetScorerRole === role.id;
                      const isPendingApproval = row.status === '待审定';
                      return (
                        <tr key={row.annualId} className="hover:bg-slate-50/70">
                          <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                            {row.personName}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {row.community}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {row.currentPosition}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums">
                            季均{row.quarterAvgScore ?? '—'} ／ 述职
                            {row.speechEvalTotal ?? '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums">
                            {row.annualBonusNet > 0
                              ? `+${row.annualBonusNet}`
                              : row.annualBonusNet}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold tabular-nums text-blue-700">
                            {row.annualTotalScore !== null
                              ? row.annualTotalScore.toFixed(2)
                              : '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-semibold">
                            {row.grade ?? '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {row.streetScorerRole === 'street_admin'
                              ? '街道管理员'
                              : '区级复核专员'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-medium">
                            {row.status}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setTraceRecordId(row.annualId)}
                                className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                              >
                                <FileSearch className="h-3.5 w-3.5" />
                                <span>追溯</span>
                              </button>
                              {canApprove && isPendingApproval && (
                                <>
                                  {hasConflict ? (
                                    <span className="text-[11px] font-medium text-rose-700">
                                      本人已参与评分，不可审定
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onApproveAnnual(row.annualId, role.name);
                                        setFeedback(
                                          `已审定发布「${row.personName} · ${row.year}年度」，已同步生成个人年度考核档案`
                                        );
                                      }}
                                      className="inline-flex items-center gap-1 rounded bg-blue-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-800"
                                    >
                                      <ShieldCheck className="h-3.5 w-3.5" />
                                      <span>审定并发布</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReturnTargetId(row.annualId);
                                      setReturnReason('');
                                      setErrorMsg(null);
                                    }}
                                    className="inline-flex items-center gap-1 rounded border border-rose-300 bg-white px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                                  >
                                    <RotateCcw className="h-3.5 w-3.5" />
                                    <span>退回重算</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === '公示' && (
        <div className="space-y-5">
          <div className="rounded-lg border border-slate-200 bg-white p-5 text-xs">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <div className="text-slate-500">公示范围</div>
                <div className="mt-1 font-semibold text-slate-900">
                  全区、所属街道及社区公示栏
                </div>
              </div>
              <div>
                <div className="text-slate-500">公示期（5 个工作日）</div>
                <div className="mt-1 font-mono font-medium tabular-nums text-slate-900">
                  {selectedBatch?.publicityStart ?? '2026-04-20'} 至{' '}
                  {selectedBatch?.publicityEnd ?? '2026-04-26'}
                </div>
              </div>
              <div>
                <div className="text-slate-500">微信小程序同步</div>
                <div className="mt-1 font-semibold text-emerald-700">
                  已同步发布至小程序端
                </div>
              </div>
              <div>
                <div className="text-slate-500">已发布结果数</div>
                <div className="mt-1 font-mono text-base font-semibold tabular-nums text-blue-700">
                  {isAnnualBatch ? publishedAnnual.length : publishedQuarterly.length}{' '}
                  人
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">姓名</th>
                    <th className="px-4 py-3 font-semibold">社区</th>
                    <th className="px-4 py-3 font-semibold">岗位</th>
                    <th className="px-4 py-3 font-semibold">综合得分</th>
                    <th className="px-4 py-3 font-semibold">公示等次</th>
                    <th className="px-4 py-3 font-semibold">异议核查进度</th>
                    <th className="px-4 py-3 font-semibold">状态</th>
                    <th className="px-4 py-3 font-semibold">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {!isAnnualBatch &&
                    publishedQuarterly.map((row) => (
                      <tr key={row.scoreId}>
                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                          {row.personName}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          {row.community}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          {row.postCategory}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold tabular-nums text-blue-700">
                          {row.totalScore !== null ? row.totalScore.toFixed(2) : '—'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-semibold">
                          {row.grade ?? '—'}
                        </td>
                        <td className="px-4 py-3">
                          {row.objections.length === 0 ? (
                            <span className="text-slate-500">无异议</span>
                          ) : (
                            <div className="space-y-1">
                              {row.objections.map((obj) => (
                                <div
                                  key={obj.objectionId}
                                  className="flex flex-wrap items-center gap-2"
                                >
                                  <span className="text-amber-700 font-medium">
                                    {obj.stepStatus}
                                  </span>
                                  <span>{obj.content}</span>
                                  {obj.stepStatus !== '已办结' && canApprove && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActiveObjectionEdit({
                                          recordId: row.scoreId,
                                          objection: obj,
                                        });
                                        setObjStepNote('');
                                        setObjAdjustedGrade('');
                                      }}
                                      className="rounded border border-blue-300 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 hover:bg-blue-100"
                                    >
                                      处理下一环节
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-medium">
                          {row.status}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="flex items-center gap-2">
                            {row.status === '已发布' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setObjectionTargetId(row.scoreId);
                                  setObjectionContent('');
                                }}
                                className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-amber-400 hover:text-amber-700"
                              >
                                登记异议
                              </button>
                            )}
                            {canApprove &&
                              row.status === '已发布' &&
                              row.objections.every(
                                (o) => o.stepStatus === '已办结'
                              ) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onArchiveQuarterly(row.scoreId);
                                    setFeedback(`已归档「${row.personName}」考核结果`);
                                  }}
                                  className="rounded bg-emerald-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-800"
                                >
                                  确认无异议并归档
                                </button>
                              )}
                          </div>
                        </td>
                      </tr>
                    ))}

                  {isAnnualBatch &&
                    publishedAnnual.map((row) => (
                      <tr key={row.annualId}>
                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                          {row.personName}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          {row.community}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          {row.currentPosition}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold tabular-nums text-blue-700">
                          {row.annualTotalScore !== null
                            ? row.annualTotalScore.toFixed(2)
                            : '—'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-semibold">
                          {row.grade ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-slate-500">无异议</td>
                        <td className="whitespace-nowrap px-4 py-3 font-medium">
                          {row.status}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          {canApprove && row.status === '已发布' && (
                            <button
                              type="button"
                              onClick={() => {
                                onArchiveAnnual(row.annualId);
                                setFeedback(`已归档「${row.personName}」年度考核结果`);
                              }}
                              className="rounded bg-emerald-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-800"
                            >
                              确认无异议并归档
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}

                  {((!isAnnualBatch && publishedQuarterly.length === 0) ||
                    (isAnnualBatch && publishedAnnual.length === 0)) && (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        当前批次暂无已进入公示的结果记录
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {(tracedQuarterly || tracedAnnual) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <span className="text-sm font-semibold text-slate-900">
                考核结果全链条追溯
              </span>
              <button
                type="button"
                onClick={() => setTraceRecordId(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5 text-xs">
              {tracedQuarterly && (
                <>
                  <div className="grid grid-cols-2 gap-3 rounded border border-slate-200 bg-slate-50 p-3 sm:grid-cols-4">
                    <div>
                      <div className="text-slate-500">对象姓名</div>
                      <div className="mt-0.5 font-semibold text-slate-900">
                        {tracedQuarterly.personName}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">街道／社区／居民</div>
                      <div className="mt-0.5 font-mono font-medium">
                        {tracedQuarterly.streetScore} ／{' '}
                        {tracedQuarterly.communityScore} ／{' '}
                        {tracedQuarterly.residentSatisfaction ?? '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">加减分合计</div>
                      <div className="mt-0.5 font-mono font-medium">
                        +{tracedQuarterly.bonusPoints} ／{' '}
                        {tracedQuarterly.deductionPoints}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">综合得分与等次</div>
                      <div className="mt-0.5 font-mono font-semibold text-blue-700">
                        {tracedQuarterly.totalScore ?? '—'} ·{' '}
                        {tracedQuarterly.grade ?? '—'}
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="mb-1.5 font-semibold text-slate-900">
                      加减分依据明细
                    </div>
                    <div className="divide-y divide-slate-100 rounded border border-slate-200">
                      {tracedQuarterly.bonusList.map((b) => (
                        <div
                          key={b.applyId}
                          className="flex items-center justify-between p-2.5"
                        >
                          <span>
                            {b.itemTitle}（{b.basisText}）
                          </span>
                          <span className="font-mono font-semibold">
                            {b.score > 0 ? `+${b.score}` : b.score}
                          </span>
                        </div>
                      ))}
                      {tracedQuarterly.bonusList.length === 0 && (
                        <div className="p-2.5 text-slate-500">无加减分事项</div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {tracedAnnual && (
                <div className="grid grid-cols-2 gap-3 rounded border border-slate-200 bg-slate-50 p-3 sm:grid-cols-4">
                  <div>
                    <div className="text-slate-500">对象姓名</div>
                    <div className="mt-0.5 font-semibold text-slate-900">
                      {tracedAnnual.personName}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">季度平均（70%）</div>
                    <div className="mt-0.5 font-mono font-medium">
                      {tracedAnnual.quarterAvgScore ?? '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">述职测评（30%）</div>
                    <div className="mt-0.5 font-mono font-medium">
                      {tracedAnnual.speechEvalTotal ?? '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">年度总分与等次</div>
                    <div className="mt-0.5 font-mono font-semibold text-blue-700">
                      {tracedAnnual.annualTotalScore ?? '—'} ·{' '}
                      {tracedAnnual.grade ?? '—'}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <div className="mb-1.5 font-semibold text-slate-900">
                  已关联佐证附件（{tracedEvidence.length} 份）
                </div>
                <div className="divide-y divide-slate-100 rounded border border-slate-200">
                  {tracedEvidence.map((ev) => (
                    <div
                      key={ev.submissionId}
                      className="flex items-center justify-between p-2.5"
                    >
                      <div>
                        <div className="font-medium text-slate-900">
                          {ev.templateSeq}. {ev.materialName}
                        </div>
                        <div className="text-slate-500">{ev.fileName}</div>
                      </div>
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                        <Eye className="h-3.5 w-3.5" />
                        <span>{ev.status}</span>
                      </span>
                    </div>
                  ))}
                  {tracedEvidence.length === 0 && (
                    <div className="p-2.5 text-slate-500">暂无附件明细</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {returnTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <span className="text-sm font-semibold text-slate-900">
                退回重算说明
              </span>
              <button
                type="button"
                onClick={() => setReturnTargetId(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleReturnSubmit} className="space-y-4 p-5 text-xs">
              <textarea
                rows={3}
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="请输入退回重算原因"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReturnTargetId(null)}
                  className="rounded-md border border-slate-300 bg-white px-4 py-1.5 font-medium text-slate-700"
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

      {objectionTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <span className="text-sm font-semibold text-slate-900">
                提交公示异议
              </span>
              <button
                type="button"
                onClick={() => setObjectionTargetId(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateObjection} className="space-y-4 p-5 text-xs">
              <textarea
                rows={3}
                value={objectionContent}
                onChange={(e) => setObjectionContent(e.target.value)}
                placeholder="请输入异议具体情况与佐证说明"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setObjectionTargetId(null)}
                  className="rounded-md border border-slate-300 bg-white px-4 py-1.5 font-medium text-slate-700"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-blue-700 px-4 py-1.5 font-medium text-white hover:bg-blue-800"
                >
                  提交异议
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeObjectionEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <span className="text-sm font-semibold text-slate-900">
                异议核查处理（{activeObjectionEdit.objection.stepStatus}）
              </span>
              <button
                type="button"
                onClick={() => setActiveObjectionEdit(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAdvanceObjection} className="space-y-4 p-5 text-xs">
              <div className="rounded border border-slate-200 bg-slate-50 p-3 text-slate-700">
                异议内容：{activeObjectionEdit.objection.content}
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  本环节核查意见
                </label>
                <textarea
                  rows={3}
                  value={objStepNote}
                  onChange={(e) => setObjStepNote(e.target.value)}
                  placeholder="请输入核查结论"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                />
              </div>
              {activeObjectionEdit.objection.stepStatus === '区级裁定' && (
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    裁定调整等次（不变更可留空）
                  </label>
                  <select
                    value={objAdjustedGrade}
                    onChange={(e) => setObjAdjustedGrade(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
                  >
                    <option value="">维持原等次</option>
                    {ASSESSMENT_GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveObjectionEdit(null)}
                  className="rounded-md border border-slate-300 bg-white px-4 py-1.5 font-medium text-slate-700"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-blue-700 px-4 py-1.5 font-medium text-white hover:bg-blue-800"
                >
                  提交并流转
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
