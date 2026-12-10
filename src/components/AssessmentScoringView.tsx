import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  FileSearch,
  FileText,
  Lock,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  AnnualPersonAssessment,
  AppliedBonusDeduction,
  AssessmentBatch,
  AssessmentRuleVersion,
  BonusDeductionRuleItem,
  COMMUNITY_SCORE_INDICATORS,
  EvidenceSubmissionItem,
  QuarterlyPersonScore,
  STREET_SCORE_INDICATORS,
  ScoringIndicatorTemplate,
  canEditCommunityScore,
  canEditStreetScore,
  sumIndicatorScores,
} from '../data/assessmentData';
import {
  PersonRecord,
  RoleDefinition,
  VisitRecord,
  VisitTask,
} from '../data/platformData';
import { TransientNotice, useTransientNotice } from './TransientNotice';

interface AssessmentScoringViewProps {
  role: RoleDefinition;
  batches: AssessmentBatch[];
  ruleVersions: AssessmentRuleVersion[];
  persons: PersonRecord[];
  quarterlyScores: QuarterlyPersonScore[];
  annualAssessments: AnnualPersonAssessment[];
  submissions: EvidenceSubmissionItem[];
  visitRecords: VisitRecord[];
  visitTasks: VisitTask[];
  initialTab?: string;
  initialBatchId?: string;
  selectedRecordId?: string;
  onSelectRecordId?: (recordId: string | undefined) => void;
  onSaveQuarterlyScore: (updated: QuarterlyPersonScore) => void;
  onSaveAnnualScore: (updated: AnnualPersonAssessment) => void;
}

export const AssessmentScoringView: React.FC<AssessmentScoringViewProps> = ({
  role,
  batches,
  ruleVersions,
  quarterlyScores,
  annualAssessments,
  submissions,
  visitRecords,
  visitTasks,
  initialTab,
  initialBatchId,
  selectedRecordId,
  onSelectRecordId,
  onSaveQuarterlyScore,
  onSaveAnnualScore,
}) => {
  const quarterlyBatches = batches.filter((b) => b.cycleType === '季度考核');
  const annualBatches = batches.filter((b) => b.cycleType === '年度考核');

  const resolveInitialTab = (): '季度考核' | '年度考核' => {
    if (initialTab === '年度考核') return '年度考核';
    if (initialTab === '季度考核') return '季度考核';
    if (initialBatchId && annualBatches.some((b) => b.batchId === initialBatchId)) {
      return '年度考核';
    }
    return '季度考核';
  };

  const [activeTab, setActiveTab] = useState<'季度考核' | '年度考核'>(
    resolveInitialTab
  );

  const [selectedQBatchId, setSelectedQBatchId] = useState<string>(
    initialBatchId && quarterlyBatches.some((b) => b.batchId === initialBatchId)
      ? initialBatchId
      : quarterlyBatches[0]?.batchId ?? 'B-2026Q1'
  );
  const [selectedABatchId, setSelectedABatchId] = useState<string>(
    initialBatchId && annualBatches.some((b) => b.batchId === initialBatchId)
      ? initialBatchId
      : annualBatches[0]?.batchId ?? 'B-2026Y'
  );

  const [localSelectedRecordId, setLocalSelectedRecordId] = useState<
    string | undefined
  >(selectedRecordId);
  const [searchText, setSearchText] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('全部');

  const currentRecordId =
    onSelectRecordId !== undefined ? selectedRecordId : localSelectedRecordId;

  const updateSelectedRecordId = (nextId: string | undefined) => {
    if (onSelectRecordId) {
      onSelectRecordId(nextId);
    } else {
      setLocalSelectedRecordId(nextId);
    }
  };

  useEffect(() => {
    if (initialTab === '年度考核' || initialTab === '季度考核') {
      setActiveTab(initialTab);
    } else if (
      initialBatchId &&
      annualBatches.some((b) => b.batchId === initialBatchId)
    ) {
      setActiveTab('年度考核');
    }
    if (initialBatchId) {
      if (quarterlyBatches.some((b) => b.batchId === initialBatchId)) {
        setSelectedQBatchId(initialBatchId);
      }
      if (annualBatches.some((b) => b.batchId === initialBatchId)) {
        setSelectedABatchId(initialBatchId);
      }
    }
  }, [initialTab, initialBatchId]);

  const scopedQuarterlyScores = useMemo(() => {
    return quarterlyScores.filter((s) => {
      if (s.batchId !== selectedQBatchId) return false;
      if (role.id === 'street_admin') return s.street === role.streetScope;
      if (role.id === 'community_secretary' || role.id === 'community_deputy') {
        return (
          s.street === role.streetScope && s.community === role.communityScope
        );
      }
      return true;
    });
  }, [quarterlyScores, selectedQBatchId, role]);

  const scopedAnnualScores = useMemo(() => {
    return annualAssessments.filter((a) => {
      if (a.batchId !== selectedABatchId) return false;
      if (role.id === 'street_admin') return a.street === role.streetScope;
      if (role.id === 'community_secretary' || role.id === 'community_deputy') {
        return (
          a.street === role.streetScope && a.community === role.communityScope
        );
      }
      return true;
    });
  }, [annualAssessments, selectedABatchId, role]);

  const filteredQuarterlyScores = useMemo(() => {
    const keyword = searchText.trim();
    return scopedQuarterlyScores.filter((s) => {
      if (statusFilter !== '全部' && s.status !== statusFilter) return false;
      if (
        keyword &&
        !s.personName.includes(keyword) &&
        !s.community.includes(keyword) &&
        !s.street.includes(keyword) &&
        !s.postCategory.includes(keyword)
      ) {
        return false;
      }
      return true;
    });
  }, [scopedQuarterlyScores, searchText, statusFilter]);

  const filteredAnnualScores = useMemo(() => {
    const keyword = searchText.trim();
    return scopedAnnualScores.filter((a) => {
      if (statusFilter !== '全部' && a.status !== statusFilter) return false;
      if (
        keyword &&
        !a.personName.includes(keyword) &&
        !a.community.includes(keyword) &&
        !a.street.includes(keyword) &&
        !a.currentPosition.includes(keyword)
      ) {
        return false;
      }
      return true;
    });
  }, [scopedAnnualScores, searchText, statusFilter]);

  const activeQScore =
    activeTab === '季度考核' && currentRecordId
      ? scopedQuarterlyScores.find((s) => s.scoreId === currentRecordId) ?? null
      : null;

  const activeAScore =
    activeTab === '年度考核' && currentRecordId
      ? scopedAnnualScores.find((a) => a.annualId === currentRecordId) ?? null
      : null;

  const [basisIndicator, setBasisIndicator] =
    useState<ScoringIndicatorTemplate | null>(null);
  const [basisBonusItem, setBasisBonusItem] = useState<
    AppliedBonusDeduction | 'SECTION' | null
  >(null);
  const [previewSubmission, setPreviewSubmission] =
    useState<EvidenceSubmissionItem | null>(null);
  const [showAddBonusModal, setShowAddBonusModal] = useState(false);
  const [selectedBonusRuleId, setSelectedBonusRuleId] = useState<string>('BD03');
  const [bonusScoreInput, setBonusScoreInput] = useState<string>('2');
  const [bonusBasisInput, setBonusBasisInput] = useState<string>('');
  const [bonusEvidenceRef, setBonusEvidenceRef] = useState<string>('');
  const [feedback, setFeedback] = useTransientNotice();
  const [validationError, setValidationError] = useTransientNotice();

  const activeQBatch = batches.find((b) => b.batchId === selectedQBatchId);
  const activeRuleVersion =
    ruleVersions.find((v) => v.versionId === activeQBatch?.ruleVersionId) ??
    ruleVersions[0];

  const isStreetEditable =
    canEditStreetScore(role.id) &&
    Boolean(activeQScore) &&
    (activeQScore?.status === '待评分' || activeQScore?.status === '评分中');
  const isCommunityEditable =
    canEditCommunityScore(role.id) &&
    Boolean(activeQScore) &&
    (activeQScore?.status === '待评分' || activeQScore?.status === '评分中');

  const computeAutoSuggestion = (
    tpl: ScoringIndicatorTemplate,
    personId: string
  ): { suggestedScore: number; basisText: string } | null => {
    if (!tpl.autoSourceType) return null;
    const personVisits = visitRecords.filter((v) => v.workerId === personId);
    const confirmedVisits = personVisits.filter(
      (v) => v.visitStatus === '已确认' && !v.isInvalidated
    );
    const workerTask = visitTasks.find((t) => t.primaryWorkerId === personId);
    const coveragePct = workerTask
      ? Math.round(
          ((workerTask.baseVisitedHouseholds + confirmedVisits.length) /
            Math.max(1, workerTask.targetHouseholds)) *
            100
        )
      : 68;

    if (tpl.autoSourceType === 'visit_coverage') {
      const ratio = Math.min(1, coveragePct / 65);
      const val = Number((tpl.maxScore * ratio).toFixed(1));
      return {
        suggestedScore: val,
        basisText: `系统统计半年全覆盖进度 ${coveragePct}%，建议得分 ${val} / ${tpl.maxScore}`,
      };
    }
    if (tpl.autoSourceType === 'visit_norm') {
      const abnormalCount = personVisits.filter(
        (v) => v.visitStatus === '异常' || v.isInvalidated
      ).length;
      const val = Math.max(0, Number((tpl.maxScore - abnormalCount * 1).toFixed(1)));
      return {
        suggestedScore: val,
        basisText: `已确认走访 ${confirmedVisits.length} 条，异常记录 ${abnormalCount} 条，建议得分 ${val} / ${tpl.maxScore}`,
      };
    }
    if (tpl.autoSourceType === 'special_visit') {
      const specialCount = confirmedVisits.filter(
        (v) => v.specialTags.length > 0
      ).length;
      const val = specialCount > 0 ? tpl.maxScore : Number((tpl.maxScore - 1).toFixed(1));
      return {
        suggestedScore: val,
        basisText: `重点人群已确认走访 ${specialCount} 户，建议得分 ${val} / ${tpl.maxScore}`,
      };
    }
    if (tpl.autoSourceType === 'issue_count') {
      const issueTotal = personVisits.reduce(
        (sum, v) => sum + v.linkedIssues.length,
        0
      );
      const val = issueTotal > 0 ? tpl.maxScore : Number((tpl.maxScore - 0.5).toFixed(1));
      return {
        suggestedScore: val,
        basisText: `走访发现并台账登记有效问题 ${issueTotal} 件，建议得分 ${val} / ${tpl.maxScore}`,
      };
    }
    const closedCount = personVisits.reduce(
      (sum, v) =>
        sum +
        v.linkedIssues.filter(
          (i) => i.handleStatus === '已办结' || i.handleStatus === '已归档'
        ).length,
      0
    );
    const val = closedCount > 0 ? tpl.maxScore : Number((tpl.maxScore - 0.5).toFixed(1));
    return {
      suggestedScore: val,
      basisText: `已办结问题 ${closedCount} 件，建议得分 ${val} / ${tpl.maxScore}`,
    };
  };

  const handleUpdateStreetIndicator = (
    indicatorId: string,
    maxScore: number,
    rawVal: string
  ) => {
    if (!activeQScore || !isStreetEditable) return;
    const num = Math.max(0, Math.min(maxScore, Number(rawVal) || 0));
    const nextMap = {
      ...activeQScore.streetIndicatorScores,
      [indicatorId]: num,
    };
    const nextStreetScore = sumIndicatorScores(nextMap);
    const nextStatus =
      activeQScore.status === '待评分' ? '评分中' : activeQScore.status;
    onSaveQuarterlyScore({
      ...activeQScore,
      streetIndicatorScores: nextMap,
      streetScore: nextStreetScore,
      status: nextStatus,
      streetScorerRole: role.id,
      streetScorerName: role.name,
    });
  };

  const handleUpdateCommunityIndicator = (
    indicatorId: string,
    maxScore: number,
    rawVal: string
  ) => {
    if (!activeQScore || !isCommunityEditable) return;
    const num = Math.max(0, Math.min(maxScore, Number(rawVal) || 0));
    const isSecretary = role.id === 'community_secretary';
    const nextSec = isSecretary
      ? { ...activeQScore.communitySecretaryScores, [indicatorId]: num }
      : activeQScore.communitySecretaryScores;
    const nextDep = !isSecretary
      ? { ...activeQScore.communityDeputyScores, [indicatorId]: num }
      : activeQScore.communityDeputyScores;

    const secSum = sumIndicatorScores(nextSec);
    const depSum = sumIndicatorScores(nextDep);
    const nextCommunityScore = Number(((secSum + depSum) / 2).toFixed(2));
    const nextRoles = activeQScore.communityScorerRoles.includes(role.id)
      ? activeQScore.communityScorerRoles
      : [...activeQScore.communityScorerRoles, role.id];
    const nextStatus =
      activeQScore.status === '待评分' ? '评分中' : activeQScore.status;

    onSaveQuarterlyScore({
      ...activeQScore,
      communitySecretaryScores: nextSec,
      communityDeputyScores: nextDep,
      communityScore: nextCommunityScore,
      communityScorerRoles: nextRoles,
      status: nextStatus,
    });
  };

  const handleConfirmAutoIndicator = (
    tpl: ScoringIndicatorTemplate,
    isStreetSection: boolean
  ) => {
    if (!activeQScore) return;
    const suggestion = computeAutoSuggestion(tpl, activeQScore.personId);
    if (!suggestion) return;
    if (isStreetSection && isStreetEditable) {
      handleUpdateStreetIndicator(
        tpl.indicatorId,
        tpl.maxScore,
        String(suggestion.suggestedScore)
      );
    } else if (!isStreetSection && isCommunityEditable) {
      handleUpdateCommunityIndicator(
        tpl.indicatorId,
        tpl.maxScore,
        String(suggestion.suggestedScore)
      );
    }
    const nextConfirmed = activeQScore.autoConfirmedIds.includes(tpl.indicatorId)
      ? activeQScore.autoConfirmedIds
      : [...activeQScore.autoConfirmedIds, tpl.indicatorId];
    onSaveQuarterlyScore({
      ...activeQScore,
      autoConfirmedIds: nextConfirmed,
    });
    setFeedback(`已人工确认指标「${tpl.indicatorName}」采信分值 ${suggestion.suggestedScore}`);
  };

  const handleUpdateResidentSatisfaction = (rawVal: string) => {
    if (!activeQScore) return;
    if (rawVal.trim() === '') {
      onSaveQuarterlyScore({
        ...activeQScore,
        residentSatisfaction: null,
        weightedScore: null,
        totalScore: null,
        grade: null,
      });
      return;
    }
    const val = Math.max(0, Math.min(100, Number(rawVal) || 0));
    onSaveQuarterlyScore({
      ...activeQScore,
      residentSatisfaction: val,
    });
  };

  const handleAddBonusItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQScore) return;
    const rule =
      activeRuleVersion?.bonusRules.find((r) => r.id === selectedBonusRuleId) ??
      activeRuleVersion?.bonusRules[0];
    if (!rule) return;
    const val = Number(bonusScoreInput);
    if (!Number.isFinite(val) || val < rule.minScore || val > rule.maxScore) {
      setValidationError(
        `该项分值需在 ${rule.minScore} 至 ${rule.maxScore} 之间`
      );
      return;
    }
    if (!bonusBasisInput.trim()) {
      setValidationError('请填写加减分认定依据');
      return;
    }
    const seq13Sub = submissions.find(
      (s) =>
        s.batchId === activeQScore.batchId &&
        s.personId === activeQScore.personId &&
        s.templateSeq === 13
    );
    const nextItem: AppliedBonusDeduction = {
      applyId: `AB-${Date.now()}`,
      ruleId: rule.id,
      category: rule.category,
      itemTitle: rule.itemTitle,
      score: val,
      basisText: bonusBasisInput.trim(),
      approverSubject: rule.approverSubject,
      evidenceRef: bonusEvidenceRef || seq13Sub?.submissionId || undefined,
    };
    const nextList = [...activeQScore.bonusList, nextItem];
    const netSum = nextList.reduce((sum, item) => sum + item.score, 0);
    if (netSum > 5 || netSum < -5) {
      setValidationError('单季度加减分累计不得超过 ±5 分');
      return;
    }
    onSaveQuarterlyScore({
      ...activeQScore,
      bonusList: nextList,
    });
    setShowAddBonusModal(false);
    setValidationError(null);
    setFeedback(`已添加加减分项「${rule.itemTitle}」（${val > 0 ? `+${val}` : val} 分）`);
  };

  const handleRemoveBonusItem = (applyId: string) => {
    if (!activeQScore) return;
    onSaveQuarterlyScore({
      ...activeQScore,
      bonusList: activeQScore.bonusList.filter((b) => b.applyId !== applyId),
    });
  };

  const handleSubmitQuarterlyForApproval = () => {
    if (!activeQScore) return;
    if (
      activeQScore.streetScore === null ||
      activeQScore.communityScore === null ||
      activeQScore.residentSatisfaction === null
    ) {
      setValidationError(
        '街道考评、社区考评及居民满意度均需录齐后，方可计算综合得分与等次并提交审定'
      );
      return;
    }
    setValidationError(null);
    onSaveQuarterlyScore({
      ...activeQScore,
      status: '待审定',
      returnReason: undefined,
    });
    setFeedback(`已提交「${activeQScore.personName} · ${activeQScore.batchCode}」至结果审定`);
  };

  const handleUpdateSpeechScore = (
    field: 'leaderEvalScore' | 'colleagueEvalScore' | 'residentEvalScore',
    rawVal: string
  ) => {
    if (!activeAScore) return;
    const val = Math.max(0, Math.min(100, Number(rawVal) || 0));
    onSaveAnnualScore({
      ...activeAScore,
      [field]: val,
    });
  };

  const handleSubmitAnnualForApproval = () => {
    if (!activeAScore) return;
    if (
      activeAScore.quarterAvgScore === null ||
      activeAScore.speechEvalTotal === null
    ) {
      setValidationError('请先完善各季度成绩及年度述职测评得分');
      return;
    }
    setValidationError(null);
    onSaveAnnualScore({
      ...activeAScore,
      status: '待审定',
      streetScorerRole: role.id,
    });
    setFeedback(`已提交「${activeAScore.personName} · ${activeAScore.year}年度」至结果审定`);
  };

  const renderIndicatorSection = (
    title: string,
    templates: ScoringIndicatorTemplate[],
    isStreetSection: boolean,
    editable: boolean
  ) => {
    if (!activeQScore) return null;
    const isSecretary = role.id === 'community_secretary';

    return (
      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            {!editable && (
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Lock className="h-3 w-3" />
                <span>只读</span>
              </span>
            )}
          </div>
          <div className="text-xs font-medium text-slate-700">
            当前合计：
            <strong className="ml-1 font-mono text-sm tabular-nums text-blue-700">
              {isStreetSection
                ? (activeQScore.streetScore ?? 0).toFixed(2)
                : (activeQScore.communityScore ?? 0).toFixed(2)}
            </strong>
            <span className="ml-1 text-slate-500">／ 100 分</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2.5 font-semibold">考核指标项目</th>
                <th className="px-4 py-2.5 font-semibold">二级指标</th>
                <th className="px-4 py-2.5 font-semibold">分值</th>
                <th className="px-4 py-2.5 font-semibold">扣分标准 / 采信依据</th>
                {!isStreetSection && (
                  <>
                    <th className="px-4 py-2.5 font-semibold">书记评分</th>
                    <th className="px-4 py-2.5 font-semibold">副职评分</th>
                    <th className="px-4 py-2.5 font-semibold">平均分</th>
                  </>
                )}
                {isStreetSection && (
                  <th className="px-4 py-2.5 font-semibold">街道评分</th>
                )}
                <th className="px-4 py-2.5 font-semibold">依据与核验</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {templates.map((tpl, idx) => {
                const isFirstInCategory =
                  idx === 0 ||
                  templates[idx - 1].categoryName !== tpl.categoryName;
                let categorySpan = 1;
                if (isFirstInCategory) {
                  while (
                    idx + categorySpan < templates.length &&
                    templates[idx + categorySpan].categoryName === tpl.categoryName
                  ) {
                    categorySpan += 1;
                  }
                }

                const autoSuggestion = computeAutoSuggestion(
                  tpl,
                  activeQScore.personId
                );
                const isConfirmed = activeQScore.autoConfirmedIds.includes(
                  tpl.indicatorId
                );
                const streetVal =
                  activeQScore.streetIndicatorScores[tpl.indicatorId] ?? tpl.maxScore;
                const secVal =
                  activeQScore.communitySecretaryScores[tpl.indicatorId] ?? tpl.maxScore;
                const depVal =
                  activeQScore.communityDeputyScores[tpl.indicatorId] ?? tpl.maxScore;
                const avgVal = Number(((secVal + depVal) / 2).toFixed(2));

                return (
                  <tr
                    key={tpl.indicatorId}
                    className={`hover:bg-slate-50/70 ${
                      isFirstInCategory && idx > 0 ? 'border-t border-slate-200' : ''
                    }`}
                  >
                    {isFirstInCategory && (
                      <td
                        rowSpan={categorySpan}
                        className="whitespace-nowrap border-r border-slate-200 bg-slate-50/50 px-4 py-3 align-middle font-semibold text-slate-800"
                      >
                        <div>{tpl.categoryName}</div>
                        <div className="mt-0.5 font-mono text-[11px] font-medium tabular-nums text-slate-500">
                          {tpl.categoryMax} 分
                        </div>
                      </td>
                    )}
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      {tpl.seq}. {tpl.indicatorName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums">
                      {tpl.maxScore}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">
                      <div>{tpl.deductionRule}</div>
                      {autoSuggestion && (
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-blue-700">
                          <span>{autoSuggestion.basisText}</span>
                          {editable && !isConfirmed && (
                            <button
                              type="button"
                              onClick={() =>
                                handleConfirmAutoIndicator(tpl, isStreetSection)
                              }
                              className="rounded border border-blue-300 bg-blue-50 px-1.5 py-0.5 font-medium text-blue-700 hover:bg-blue-100"
                            >
                              人工确认采信
                            </button>
                          )}
                          {isConfirmed && (
                            <span className="font-medium text-emerald-700">
                              已人工确认
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    {isStreetSection ? (
                      <td className="whitespace-nowrap px-4 py-2.5">
                        {editable ? (
                          <input
                            type="number"
                            step="0.5"
                            min={0}
                            max={tpl.maxScore}
                            value={streetVal}
                            onChange={(e) =>
                              handleUpdateStreetIndicator(
                                tpl.indicatorId,
                                tpl.maxScore,
                                e.target.value
                              )
                            }
                            className="w-20 rounded border border-slate-300 px-2 py-1 font-mono text-xs tabular-nums text-slate-900"
                          />
                        ) : (
                          <span className="font-mono tabular-nums">
                            {streetVal.toFixed(1)}
                          </span>
                        )}
                      </td>
                    ) : (
                      <>
                        <td className="whitespace-nowrap px-4 py-2.5">
                          {editable && isSecretary ? (
                            <input
                              type="number"
                              step="0.5"
                              min={0}
                              max={tpl.maxScore}
                              value={secVal}
                              onChange={(e) =>
                                handleUpdateCommunityIndicator(
                                  tpl.indicatorId,
                                  tpl.maxScore,
                                  e.target.value
                                )
                              }
                              className="w-16 rounded border border-slate-300 px-2 py-1 font-mono text-xs tabular-nums text-slate-900"
                            />
                          ) : (
                            <span className="font-mono tabular-nums">
                              {secVal.toFixed(1)}
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5">
                          {editable && !isSecretary ? (
                            <input
                              type="number"
                              step="0.5"
                              min={0}
                              max={tpl.maxScore}
                              value={depVal}
                              onChange={(e) =>
                                handleUpdateCommunityIndicator(
                                  tpl.indicatorId,
                                  tpl.maxScore,
                                  e.target.value
                                )
                              }
                              className="w-16 rounded border border-slate-300 px-2 py-1 font-mono text-xs tabular-nums text-slate-900"
                            />
                          ) : (
                            <span className="font-mono tabular-nums">
                              {depVal.toFixed(1)}
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 font-mono font-semibold tabular-nums text-slate-900">
                          {avgVal.toFixed(2)}
                        </td>
                      </>
                    )}

                    <td className="whitespace-nowrap px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => setBasisIndicator(tpl)}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                      >
                        <FileSearch className="h-3.5 w-3.5" />
                        <span>查看依据</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="border-t border-slate-200 bg-slate-50 font-semibold text-slate-900">
              <tr>
                <td className="px-4 py-2.5" colSpan={2}>
                  合计
                </td>
                <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums">
                  {templates.reduce((sum, item) => sum + item.maxScore, 0)}
                </td>
                <td className="px-4 py-2.5 font-normal text-slate-500">
                  满分 100 分
                </td>
                {isStreetSection ? (
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums text-blue-700">
                    {templates
                      .reduce(
                        (sum, tpl) =>
                          sum +
                          (activeQScore.streetIndicatorScores[tpl.indicatorId] ??
                            tpl.maxScore),
                        0
                      )
                      .toFixed(2)}
                  </td>
                ) : (
                  <>
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums">
                      {templates
                        .reduce(
                          (sum, tpl) =>
                            sum +
                            (activeQScore.communitySecretaryScores[
                              tpl.indicatorId
                            ] ?? tpl.maxScore),
                          0
                        )
                        .toFixed(2)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums">
                      {templates
                        .reduce(
                          (sum, tpl) =>
                            sum +
                            (activeQScore.communityDeputyScores[
                              tpl.indicatorId
                            ] ?? tpl.maxScore),
                          0
                        )
                        .toFixed(2)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums text-blue-700">
                      {templates
                        .reduce((sum, tpl) => {
                          const s =
                            activeQScore.communitySecretaryScores[
                              tpl.indicatorId
                            ] ?? tpl.maxScore;
                          const d =
                            activeQScore.communityDeputyScores[
                              tpl.indicatorId
                            ] ?? tpl.maxScore;
                          return sum + (s + d) / 2;
                        }, 0)
                        .toFixed(2)}
                    </td>
                  </>
                )}
                <td className="px-4 py-2.5" />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    );
  };

  const linkedSubmissionsForBasis = useMemo(() => {
    if (!basisIndicator || !activeQScore) return [];
    return submissions.filter(
      (s) =>
        s.batchId === activeQScore.batchId &&
        s.personId === activeQScore.personId &&
        basisIndicator.linkedEvidenceSeqs.includes(s.templateSeq)
    );
  }, [basisIndicator, activeQScore, submissions]);

  const linkedVisitsForBasis = useMemo(() => {
    if (!activeQScore) return [];
    return visitRecords.filter(
      (v) => v.workerId === activeQScore.personId && v.visitStatus === '已确认'
    );
  }, [activeQScore, visitRecords]);

  const isDetailView = Boolean(activeQScore || activeAScore);
  const canEditAnyQuarterly =
    canEditStreetScore(role.id) || canEditCommunityScore(role.id);
  const canEditAnyAnnual = role.id === 'street_admin';

  return (
    <div className="space-y-6">
      {!isDetailView ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
              {(['季度考核', '年度考核'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab);
                    updateSelectedRecordId(undefined);
                    setValidationError(null);
                    setFeedback(null);
                  }}
                  className={`whitespace-nowrap shrink-0 rounded-md px-4 py-1.5 text-xs font-medium transition-colors ${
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
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="搜索姓名、社区、岗位"
                  className="w-48 rounded-md border border-slate-300 py-1.5 pl-8 pr-3 text-xs text-slate-900"
                />
              </div>

              {activeTab === '季度考核' ? (
                <select
                  value={selectedQBatchId}
                  onChange={(e) => setSelectedQBatchId(e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800"
                >
                  {quarterlyBatches.map((b) => (
                    <option key={b.batchId} value={b.batchId}>
                      {b.batchCode} · {b.batchName}
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  value={selectedABatchId}
                  onChange={(e) => setSelectedABatchId(e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800"
                >
                  {annualBatches.map((b) => (
                    <option key={b.batchId} value={b.batchId}>
                      {b.batchCode} · {b.batchName}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800"
              >
                <option value="全部">全部状态</option>
                <option value="待评分">待评分</option>
                <option value="评分中">评分中</option>
                <option value="待审定">待审定</option>
                <option value="已发布">已发布</option>
                <option value="已归档">已归档</option>
              </select>
            </div>
          </div>

          <TransientNotice
            message={feedback}
            onClose={() => setFeedback(null)}
            variant="emerald"
          />

          {activeTab === '季度考核' ? (
            <section className="rounded-lg border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  季度考核评分列表
                </h3>
                <span className="text-xs text-slate-500 tabular-nums">
                  共 {filteredQuarterlyScores.length} 人
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">街道</th>
                      <th className="px-4 py-3 font-semibold">社区</th>
                      <th className="px-4 py-3 font-semibold">姓名</th>
                      <th className="px-4 py-3 font-semibold">岗位类别</th>
                      <th className="px-4 py-3 text-right font-semibold">
                        街道考评（20%）
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        社区考评（20%）
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        居民满意度（60%）
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        加权得分
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        加减分
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        综合得分
                      </th>
                      <th className="px-4 py-3 font-semibold">等次</th>
                      <th className="px-4 py-3 font-semibold">状态</th>
                      <th className="px-4 py-3 font-semibold">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800">
                    {filteredQuarterlyScores.map((row) => {
                      const rowEditable =
                        canEditAnyQuarterly &&
                        (row.status === '待评分' || row.status === '评分中');
                      return (
                        <tr key={row.scoreId} className="hover:bg-slate-50">
                          <td className="whitespace-nowrap px-4 py-3">
                            {row.street}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {row.community}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                            {row.personName}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {row.postCategory}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums">
                            {row.streetScore !== null
                              ? row.streetScore.toFixed(2)
                              : '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums">
                            {row.communityScore !== null
                              ? row.communityScore.toFixed(2)
                              : '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums">
                            {row.residentSatisfaction !== null
                              ? row.residentSatisfaction.toFixed(2)
                              : '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums">
                            {row.weightedScore !== null
                              ? row.weightedScore.toFixed(2)
                              : '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums">
                            +{row.bonusPoints} / {row.deductionPoints}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-mono font-semibold tabular-nums text-blue-700">
                            {row.totalScore !== null
                              ? row.totalScore.toFixed(2)
                              : '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-semibold">
                            {row.grade ?? '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-medium">
                            <span
                              className={
                                row.status === '已发布' || row.status === '已归档'
                                  ? 'text-emerald-700'
                                  : row.status === '待审定'
                                    ? 'text-blue-700'
                                    : 'text-amber-700'
                              }
                            >
                              {row.status}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <button
                              type="button"
                              onClick={() => {
                                setFeedback(null);
                                setValidationError(null);
                                updateSelectedRecordId(row.scoreId);
                              }}
                              className="inline-flex items-center whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-blue-700 transition-colors hover:border-blue-400 hover:bg-blue-50/60"
                            >
                              {rowEditable ? '进入打分' : '查看详情'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredQuarterlyScores.length === 0 && (
                      <tr>
                        <td
                          colSpan={13}
                          className="px-4 py-8 text-center text-slate-500"
                        >
                          当前条件下暂无季度考核记录
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            <section className="rounded-lg border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  年度考核评分列表
                </h3>
                <span className="text-xs text-slate-500 tabular-nums">
                  共 {filteredAnnualScores.length} 人
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">街道</th>
                      <th className="px-4 py-3 font-semibold">社区</th>
                      <th className="px-4 py-3 font-semibold">姓名</th>
                      <th className="px-4 py-3 font-semibold">现任职务</th>
                      <th className="px-4 py-3 text-right font-semibold">
                        第一季度
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        第二季度
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        第三季度
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        第四季度
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        季度平均分（70%）
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        述职测评（30%）
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        年度综合得分
                      </th>
                      <th className="px-4 py-3 font-semibold">等次</th>
                      <th className="px-4 py-3 font-semibold">状态</th>
                      <th className="px-4 py-3 font-semibold">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800">
                    {filteredAnnualScores.map((row) => {
                      const rowEditable =
                        canEditAnyAnnual &&
                        (row.status === '待评分' || row.status === '评分中');
                      return (
                        <tr key={row.annualId} className="hover:bg-slate-50">
                          <td className="whitespace-nowrap px-4 py-3">
                            {row.street}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {row.community}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                            {row.personName}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {row.currentPosition}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums">
                            {row.absentQuarters.includes('q1')
                              ? '缺考'
                              : row.q1Score !== null
                                ? row.q1Score.toFixed(2)
                                : '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums">
                            {row.absentQuarters.includes('q2')
                              ? '缺考'
                              : row.q2Score !== null
                                ? row.q2Score.toFixed(2)
                                : '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums">
                            {row.absentQuarters.includes('q3')
                              ? '缺考'
                              : row.q3Score !== null
                                ? row.q3Score.toFixed(2)
                                : '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums">
                            {row.absentQuarters.includes('q4')
                              ? '缺考'
                              : row.q4Score !== null
                                ? row.q4Score.toFixed(2)
                                : '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums">
                            {row.quarterAvgScore !== null
                              ? row.quarterAvgScore.toFixed(2)
                              : '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums">
                            {row.speechEvalTotal !== null
                              ? row.speechEvalTotal.toFixed(2)
                              : '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-mono font-semibold tabular-nums text-blue-700">
                            {row.annualTotalScore !== null
                              ? row.annualTotalScore.toFixed(2)
                              : '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-semibold">
                            {row.grade ?? '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-medium">
                            <span
                              className={
                                row.status === '已发布' || row.status === '已归档'
                                  ? 'text-emerald-700'
                                  : row.status === '待审定'
                                    ? 'text-blue-700'
                                    : 'text-amber-700'
                              }
                            >
                              {row.status}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <button
                              type="button"
                              onClick={() => {
                                setFeedback(null);
                                setValidationError(null);
                                updateSelectedRecordId(row.annualId);
                              }}
                              className="inline-flex items-center whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-blue-700 transition-colors hover:border-blue-400 hover:bg-blue-50/60"
                            >
                              {rowEditable ? '进入打分' : '查看详情'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredAnnualScores.length === 0 && (
                      <tr>
                        <td
                          colSpan={14}
                          className="px-4 py-8 text-center text-slate-500"
                        >
                          当前条件下暂无年度考核记录
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-5 py-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  updateSelectedRecordId(undefined);
                  setValidationError(null);
                  setFeedback(null);
                }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>返回评分列表</span>
              </button>

              {activeQScore && (
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    {activeQScore.personName} · {activeQScore.street} ·{' '}
                    {activeQScore.community} · {activeQScore.postCategory}
                  </h2>
                  <div className="mt-0.5 text-xs text-slate-600">
                    季度考核 · 考核批次：{activeQScore.batchCode} · 当前状态：
                    <strong className="ml-1 text-blue-700">
                      {activeQScore.status}
                    </strong>
                    {activeQScore.returnReason && (
                      <span className="ml-3 text-rose-700">
                        审定退回原因：{activeQScore.returnReason}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {activeAScore && (
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    {activeAScore.personName} · {activeAScore.year} 年度综合考核打分
                  </h2>
                  <div className="mt-0.5 text-xs text-slate-600">
                    {activeAScore.street} · {activeAScore.community} ·{' '}
                    {activeAScore.currentPosition} · 当前状态：
                    <strong className="ml-1 text-blue-700">
                      {activeAScore.status}
                    </strong>
                  </div>
                </div>
              )}
            </div>

            {activeQScore && (isStreetEditable || isCommunityEditable) && (
              <button
                type="button"
                onClick={handleSubmitQuarterlyForApproval}
                className="whitespace-nowrap shrink-0 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                提交结果审定
              </button>
            )}

            {activeAScore &&
              role.id === 'street_admin' &&
              (activeAScore.status === '待评分' ||
                activeAScore.status === '评分中') && (
                <button
                  type="button"
                  onClick={handleSubmitAnnualForApproval}
                  className="whitespace-nowrap shrink-0 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
                >
                  提交年度结果审定
                </button>
              )}
          </div>

          <TransientNotice
            message={feedback}
            onClose={() => setFeedback(null)}
            variant="emerald"
          />

          <TransientNotice
            message={validationError}
            onClose={() => setValidationError(null)}
            variant="rose"
          />

          {activeTab === '季度考核' && activeQScore && (
            <div className="space-y-6">
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
                  <div>
                    <div className="text-xs text-slate-500">街道考评（20%）</div>
                    <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900">
                      {activeQScore.streetScore !== null
                        ? activeQScore.streetScore.toFixed(2)
                        : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">社区考评（20%）</div>
                    <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900">
                      {activeQScore.communityScore !== null
                        ? activeQScore.communityScore.toFixed(2)
                        : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">居民满意度（60%）</div>
                    {role.id === 'street_admin' &&
                    (activeQScore.status === '待评分' ||
                      activeQScore.status === '评分中') ? (
                      <input
                        type="number"
                        step="0.1"
                        min={0}
                        max={100}
                        placeholder="待补齐"
                        value={activeQScore.residentSatisfaction ?? ''}
                        onChange={(e) =>
                          handleUpdateResidentSatisfaction(e.target.value)
                        }
                        className="mt-1 w-28 rounded border border-slate-300 px-2 py-1 font-mono text-sm tabular-nums text-slate-900"
                      />
                    ) : (
                      <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900">
                        {activeQScore.residentSatisfaction !== null
                          ? activeQScore.residentSatisfaction.toFixed(2)
                          : '待补齐输入'}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">加权得分</div>
                    <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900">
                      {activeQScore.weightedScore !== null
                        ? activeQScore.weightedScore.toFixed(2)
                        : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">加减分</div>
                    <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900">
                      +{activeQScore.bonusPoints} ／ {activeQScore.deductionPoints}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">综合得分</div>
                    <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-blue-700">
                      {activeQScore.totalScore !== null
                        ? activeQScore.totalScore.toFixed(2)
                        : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">考核等次</div>
                    <div className="mt-1 text-lg font-semibold text-slate-900">
                      {activeQScore.grade ?? '—'}
                    </div>
                  </div>
                </div>
              </div>

              {renderIndicatorSection(
                '街道考评打分（权重 20%）',
                STREET_SCORE_INDICATORS,
                true,
                isStreetEditable
              )}

              {renderIndicatorSection(
                '社区考评打分（权重 20%）',
                COMMUNITY_SCORE_INDICATORS,
                false,
                isCommunityEditable
              )}

              <section className="rounded-lg border border-slate-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
                  <h3 className="text-sm font-semibold text-slate-900">
                    季度加减分明细（单季度不超过 ±5 分）
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setBasisBonusItem('SECTION')}
                      className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                    >
                      <FileSearch className="h-3.5 w-3.5" />
                      <span>查看依据</span>
                    </button>
                    {(isStreetEditable || isCommunityEditable) &&
                      role.id === 'street_admin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setValidationError(null);
                            const defaultSeq13 = submissions.find(
                              (s) =>
                                s.batchId === activeQScore.batchId &&
                                s.personId === activeQScore.personId &&
                                s.templateSeq === 13 &&
                                Boolean(s.fileName)
                            );
                            setBonusEvidenceRef(defaultSeq13?.submissionId ?? '');
                            setShowAddBonusModal(true);
                          }}
                          className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>登记加减分</span>
                        </button>
                      )}
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-4 py-2.5 font-semibold">类别</th>
                        <th className="px-4 py-2.5 font-semibold">加减分事项</th>
                        <th className="px-4 py-2.5 font-semibold">分值</th>
                        <th className="px-4 py-2.5 font-semibold">认定依据</th>
                        <th className="px-4 py-2.5 font-semibold">认定主体</th>
                        <th className="px-4 py-2.5 font-semibold">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-800">
                      {activeQScore.bonusList.map((b) => (
                        <tr key={b.applyId}>
                          <td className="whitespace-nowrap px-4 py-2.5 font-medium">
                            <span
                              className={
                                b.category === '正向'
                                  ? 'text-emerald-700'
                                  : 'text-rose-700'
                              }
                            >
                              {b.category}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 font-medium text-slate-900">
                            {b.itemTitle}
                          </td>
                          <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums">
                            {b.score > 0 ? `+${b.score}` : b.score}
                          </td>
                          <td className="px-4 py-2.5">{b.basisText}</td>
                          <td className="whitespace-nowrap px-4 py-2.5">
                            {b.approverSubject}
                          </td>
                          <td className="whitespace-nowrap px-4 py-2.5">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setBasisBonusItem(b)}
                                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                              >
                                <FileSearch className="h-3.5 w-3.5" />
                                <span>查看依据</span>
                              </button>
                              {role.id === 'street_admin' &&
                                (activeQScore.status === '待评分' ||
                                  activeQScore.status === '评分中') && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveBonusItem(b.applyId)}
                                    className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded border border-rose-200 bg-white px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    <span>移除</span>
                                  </button>
                                )}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {activeQScore.bonusList.length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-4 py-4 text-center text-slate-500"
                          >
                            本季度暂无加减分记录
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {activeTab === '年度考核' && activeAScore && (
            <div className="space-y-6">
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="space-y-3 rounded-md border border-slate-200 p-4">
                    <div className="text-sm font-semibold text-slate-900">
                      季度考核平均分（权重 70%）
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                      {(
                        [
                          { key: 'q1', label: '第一季度', val: activeAScore.q1Score },
                          { key: 'q2', label: '第二季度', val: activeAScore.q2Score },
                          { key: 'q3', label: '第三季度', val: activeAScore.q3Score },
                          { key: 'q4', label: '第四季度', val: activeAScore.q4Score },
                        ] as const
                      ).map((q) => {
                        const isAbsent = activeAScore.absentQuarters.includes(q.key);
                        return (
                          <div
                            key={q.key}
                            className="rounded border border-slate-200 bg-slate-50 p-2.5"
                          >
                            <div className="text-slate-500">{q.label}</div>
                            <div className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-900">
                              {isAbsent
                                ? '缺考'
                                : q.val !== null
                                  ? q.val.toFixed(2)
                                  : '—'}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="text-xs text-slate-700">
                      实际参评季度算术平均分：
                      <strong className="ml-1 font-mono text-sm tabular-nums text-blue-700">
                        {activeAScore.quarterAvgScore !== null
                          ? activeAScore.quarterAvgScore.toFixed(2)
                          : '—'}
                      </strong>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-md border border-slate-200 p-4">
                    <div className="text-sm font-semibold text-slate-900">
                      年度述职测评（权重 30%，主体比例 5∶3∶2）
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-xs">
                      <div>
                        <label className="mb-1 block text-slate-600">
                          街道领导班子（5）
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min={0}
                          max={100}
                          disabled={
                            role.id !== 'street_admin' ||
                            activeAScore.status === '已归档'
                          }
                          value={activeAScore.leaderEvalScore ?? ''}
                          onChange={(e) =>
                            handleUpdateSpeechScore('leaderEvalScore', e.target.value)
                          }
                          className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono tabular-nums text-slate-900 disabled:bg-slate-50"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-slate-600">
                          社区同事（3）
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min={0}
                          max={100}
                          disabled={
                            role.id !== 'street_admin' ||
                            activeAScore.status === '已归档'
                          }
                          value={activeAScore.colleagueEvalScore ?? ''}
                          onChange={(e) =>
                            handleUpdateSpeechScore('colleagueEvalScore', e.target.value)
                          }
                          className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono tabular-nums text-slate-900 disabled:bg-slate-50"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-slate-600">
                          居民代表（2）
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min={0}
                          max={100}
                          disabled={
                            role.id !== 'street_admin' ||
                            activeAScore.status === '已归档'
                          }
                          value={activeAScore.residentEvalScore ?? ''}
                          onChange={(e) =>
                            handleUpdateSpeechScore('residentEvalScore', e.target.value)
                          }
                          className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono tabular-nums text-slate-900 disabled:bg-slate-50"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
                      <span>
                        述职测评折算得分：
                        <strong className="ml-1 font-mono text-sm tabular-nums text-blue-700">
                          {activeAScore.speechEvalTotal !== null
                            ? activeAScore.speechEvalTotal.toFixed(2)
                            : '—'}
                        </strong>
                      </span>
                      <span>
                        年度综合得分：
                        <strong className="ml-1 font-mono text-base tabular-nums text-blue-700">
                          {activeAScore.annualTotalScore !== null
                            ? activeAScore.annualTotalScore.toFixed(2)
                            : '—'}
                        </strong>
                        <span className="ml-2 font-semibold text-slate-900">
                          {activeAScore.grade ?? '—'}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-md border border-slate-200 p-4 text-xs">
                  <div className="mb-2 font-semibold text-slate-900">
                    年度加减分（与季度加减分不重复计算，年度合计不超过 ±5 分）
                  </div>
                  <div className="space-y-1.5">
                    {activeAScore.annualBonusList.map((item) => (
                      <div
                        key={item.applyId}
                        className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-1.5"
                      >
                        <span>
                          {item.itemTitle}（{item.basisText}）
                        </span>
                        <span className="font-mono tabular-nums">
                          {item.countedInQuarter
                            ? `已计入 ${item.countedInQuarter}，年度不重复计分`
                            : item.score > 0
                              ? `+${item.score} 分`
                              : `${item.score} 分`}
                        </span>
                      </div>
                    ))}
                    {activeAScore.annualBonusList.length === 0 && (
                      <div className="text-slate-500">本年度无额外加减分事项</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {basisIndicator && activeQScore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">
                  考核依据与佐证材料追溯
                </h4>
                <div className="text-xs text-slate-500">
                  {activeQScore.personName} · {basisIndicator.categoryName} ·{' '}
                  {basisIndicator.indicatorName}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBasisIndicator(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs">
              <div>
                <div className="mb-2 font-semibold text-slate-900">
                  关联佐证资料（{linkedSubmissionsForBasis.length} 项）
                </div>
                <div className="divide-y divide-slate-100 rounded border border-slate-200">
                  {linkedSubmissionsForBasis.map((sub) => (
                    <div
                      key={sub.submissionId}
                      className="flex flex-wrap items-center justify-between gap-2 p-3"
                    >
                      <div className="space-y-0.5">
                        <div className="font-medium text-slate-900">
                          {sub.templateSeq}. {sub.materialName}
                        </div>
                        <div className="text-slate-600">
                          状态：{sub.status}
                          {sub.fileName ? ` · 附件：${sub.fileName}` : ''}
                          {sub.reviewedBy ? ` · 审核人：${sub.reviewedBy}` : ''}
                        </div>
                      </div>
                      {sub.fileName && (
                        <button
                          type="button"
                          onClick={() => setPreviewSubmission(sub)}
                          className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>打开佐证附件</span>
                        </button>
                      )}
                    </div>
                  ))}
                  {linkedSubmissionsForBasis.length === 0 && (
                    <div className="p-3 text-slate-500">暂无关联佐证记录</div>
                  )}
                </div>
              </div>

              <div>
                <div className="mb-2 font-semibold text-slate-900">
                  已确认系统走访数据（{linkedVisitsForBasis.length} 条）
                </div>
                <div className="divide-y divide-slate-100 rounded border border-slate-200">
                  {linkedVisitsForBasis.slice(0, 5).map((vr) => (
                    <div key={vr.visitId} className="p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-medium text-slate-900">
                        <span>
                          {vr.visitCode} · {vr.address}（{vr.householderName}）
                        </span>
                        <span className="font-mono text-slate-500">
                          {vr.visitDate}
                        </span>
                      </div>
                      <div className="mt-0.5 text-slate-600">{vr.summary}</div>
                    </div>
                  ))}
                  {linkedVisitsForBasis.length === 0 && (
                    <div className="p-3 text-slate-500">暂无已确认走访记录</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {basisBonusItem && activeQScore && (() => {
        const selectedRow = basisBonusItem === 'SECTION' ? null : basisBonusItem;
        const matchedRule = selectedRow
          ? activeRuleVersion?.bonusRules.find((r) => r.id === selectedRow.ruleId)
          : undefined;
        const bonusEvidenceItem =
          submissions.find(
            (s) =>
              s.batchId === activeQScore.batchId &&
              s.personId === activeQScore.personId &&
              s.templateSeq === 13
          ) ??
          (selectedRow?.evidenceRef
            ? submissions.find((s) => s.submissionId === selectedRow.evidenceRef)
            : undefined);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
            <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">
                    加减分认定依据与佐证追溯
                  </h4>
                  <div className="text-xs text-slate-500">
                    {selectedRow
                      ? `${activeQScore.personName} · ${selectedRow.category}加减分 · ${selectedRow.itemTitle}`
                      : `${activeQScore.personName} · ${activeQScore.batchCode} · 季度加减分依据材料`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setBasisBonusItem(null)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 p-5 text-xs">
                {selectedRow && (
                  <div>
                    <div className="mb-2 font-semibold text-slate-900">
                      认定依据详情
                    </div>
                    <div className="grid grid-cols-1 gap-2 rounded border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-2">
                      <div>
                        <span className="text-slate-500">事项类别：</span>
                        <span
                          className={
                            selectedRow.category === '正向'
                              ? 'font-medium text-emerald-700'
                              : 'font-medium text-rose-700'
                          }
                        >
                          {selectedRow.category}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">计分分值：</span>
                        <span className="font-mono font-semibold tabular-nums text-slate-900">
                          {selectedRow.score > 0
                            ? `+${selectedRow.score}`
                            : selectedRow.score}{' '}
                          分
                        </span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-slate-500">加减分事项：</span>
                        <span className="font-medium text-slate-900">
                          {selectedRow.itemTitle}
                        </span>
                        {matchedRule && (
                          <span className="ml-2 text-slate-500">
                            （标准分值：{matchedRule.scoreText}）
                          </span>
                        )}
                      </div>
                      <div>
                        <span className="text-slate-500">规则依据要求：</span>
                        <span className="text-slate-800">
                          {matchedRule?.basis ?? '相关证明文件或核查记录'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">认定主体：</span>
                        <span className="text-slate-800">
                          {selectedRow.approverSubject}
                        </span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-slate-500">具体认定依据：</span>
                        <span className="font-medium text-slate-900">
                          {selectedRow.basisText}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <div className="mb-2 font-semibold text-slate-900">
                    绑定佐证材料（表彰文件、通报批评文件、媒体采用证明、职业资格证书）
                  </div>
                  <div className="divide-y divide-slate-100 rounded border border-slate-200">
                    {bonusEvidenceItem ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 p-3">
                        <div className="space-y-0.5">
                          <div className="font-medium text-slate-900">
                            {bonusEvidenceItem.templateSeq}. {bonusEvidenceItem.materialName}
                          </div>
                          <div className="text-slate-600">
                            状态：{bonusEvidenceItem.status}
                            {bonusEvidenceItem.fileName
                              ? ` · 附件：${bonusEvidenceItem.fileName}`
                              : ' · 尚未上传附件'}
                            {bonusEvidenceItem.reviewedBy
                              ? ` · 审核人：${bonusEvidenceItem.reviewedBy}`
                              : ''}
                          </div>
                        </div>
                        {bonusEvidenceItem.fileName && (
                          <button
                            type="button"
                            onClick={() => setPreviewSubmission(bonusEvidenceItem)}
                            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>打开佐证附件</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-0.5 p-3">
                        <div className="font-medium text-slate-900">
                          13. 表彰文件、通报批评文件、媒体采用证明、职业资格证书
                        </div>
                        <div className="text-slate-500">
                          状态：未提交 · 尚未上传附件
                          {selectedRow ? `（当前依据：${selectedRow.basisText}）` : ''}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {!selectedRow && (
                  <div>
                    <div className="mb-2 font-semibold text-slate-900">
                      本季度已登记加减分事项（{activeQScore.bonusList.length} 项）
                    </div>
                    <div className="divide-y divide-slate-100 rounded border border-slate-200">
                      {activeQScore.bonusList.length > 0 ? (
                        activeQScore.bonusList.map((item) => (
                          <div
                            key={item.applyId}
                            className="flex flex-wrap items-center justify-between gap-2 p-3"
                          >
                            <div>
                              <span
                                className={
                                  item.category === '正向'
                                    ? 'mr-2 font-medium text-emerald-700'
                                    : 'mr-2 font-medium text-rose-700'
                                }
                              >
                                [{item.category}]
                              </span>
                              <span className="font-medium text-slate-900">
                                {item.itemTitle}
                              </span>
                              <span className="ml-2 text-slate-600">
                                （{item.basisText}）
                              </span>
                            </div>
                            <span className="font-mono font-semibold tabular-nums text-slate-900">
                              {item.score > 0 ? `+${item.score}` : item.score} 分
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="p-3 text-slate-500">
                          本季度暂无加减分记录
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setBasisBonusItem(null)}
                    className="rounded-md bg-blue-700 px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                  >
                    关闭
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {previewSubmission && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <span className="text-sm font-semibold text-slate-900">
                佐证附件详情
              </span>
              <button
                type="button"
                onClick={() => setPreviewSubmission(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 p-5 text-xs text-slate-700">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <FileText className="h-4 w-4 text-blue-700" />
                <span>{previewSubmission.fileName}</span>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-3 space-y-1">
                <div>材料名称：{previewSubmission.materialName}</div>
                <div>报送人：{previewSubmission.personName}</div>
                <div>审核状态：{previewSubmission.status}</div>
                <div>审核主体：{previewSubmission.reviewerSubject}</div>
                <div>形式审查：{previewSubmission.formalReview ?? '完整、规范'}</div>
                <div>实质审查：{previewSubmission.substantiveReview ?? '真实、有效'}</div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setPreviewSubmission(null)}
                  className="rounded-md bg-blue-700 px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddBonusModal && activeQScore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <span className="text-sm font-semibold text-slate-900">
                登记季度加减分
              </span>
              <button
                type="button"
                onClick={() => setShowAddBonusModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddBonusItem} className="space-y-4 p-5 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  加减分事项
                </label>
                <select
                  value={selectedBonusRuleId}
                  onChange={(e) => {
                    const ruleId = e.target.value;
                    setSelectedBonusRuleId(ruleId);
                    const found = activeRuleVersion?.bonusRules.find(
                      (r: BonusDeductionRuleItem) => r.id === ruleId
                    );
                    if (found) setBonusScoreInput(String(found.defaultScore));
                  }}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
                >
                  {activeRuleVersion?.bonusRules.map((rule) => (
                    <option key={rule.id} value={rule.id}>
                      [{rule.category}] {rule.itemTitle}（{rule.scoreText}）
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  分值
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={bonusScoreInput}
                  onChange={(e) => setBonusScoreInput(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  认定依据
                </label>
                <input
                  type="text"
                  value={bonusBasisInput}
                  onChange={(e) => setBonusBasisInput(e.target.value)}
                  placeholder="请输入文件号或核实记录说明"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  关联加减分佐证（可选）
                </label>
                <select
                  value={bonusEvidenceRef}
                  onChange={(e) => setBonusEvidenceRef(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
                >
                  <option value="">不关联</option>
                  {submissions
                    .filter(
                      (s) =>
                        s.batchId === activeQScore.batchId &&
                        s.personId === activeQScore.personId &&
                        Boolean(s.fileName)
                    )
                    .map((s) => (
                      <option key={s.submissionId} value={s.submissionId}>
                        {s.fileName}
                      </option>
                    ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddBonusModal(false)}
                  className="rounded-md border border-slate-300 bg-white px-4 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-blue-700 px-4 py-1.5 font-medium text-white hover:bg-blue-800"
                >
                  确认添加
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
