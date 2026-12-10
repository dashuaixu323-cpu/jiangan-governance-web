import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Edit3,
  Plus,
  X,
} from 'lucide-react';
import {
  AssessmentBatch,
  AssessmentRuleVersion,
  AssessmentStatus,
  BonusDeductionRuleItem,
  GradeRuleItem,
  QuarterlyPersonScore,
  RuleStageItem,
  canEditAssessmentRules,
} from '../data/assessmentData';
import { MenuId, PersonRecord, RoleDefinition } from '../data/platformData';
import { TransientNotice, useTransientNotice } from './TransientNotice';

interface AssessmentRulesViewProps {
  role: RoleDefinition;
  ruleVersions: AssessmentRuleVersion[];
  batches: AssessmentBatch[];
  persons: PersonRecord[];
  quarterlyScores: QuarterlyPersonScore[];
  initialTab?: string;
  onSaveNewRuleVersion: (nextVersion: AssessmentRuleVersion) => void;
  onCreateBatch: (batch: AssessmentBatch) => void;
  onUpdateBatchStatus: (batchId: string, nextStatus: AssessmentStatus) => void;
  onJumpToModule: (menuId: MenuId, batchId: string) => void;
}

export const AssessmentRulesView: React.FC<AssessmentRulesViewProps> = ({
  role,
  ruleVersions,
  batches,
  persons,
  quarterlyScores,
  initialTab,
  onSaveNewRuleVersion,
  onCreateBatch,
  onJumpToModule,
}) => {
  const [activeTab, setActiveTab] = useState<'考核规则' | '考核批次'>(
    initialTab === '考核批次' ? '考核批次' : '考核规则'
  );
  const [selectedVersionId, setSelectedVersionId] = useState<string>(
    ruleVersions[ruleVersions.length - 1]?.versionId ?? 'RV-1.0'
  );
  const [isEditingRule, setIsEditingRule] = useState(false);
  const [draftPlanName, setDraftPlanName] = useState('');
  const [draftApplicableYear, setDraftApplicableYear] = useState('');
  const [draftCycleType, setDraftCycleType] = useState<
    '季度考核与年度考核' | '季度考核' | '年度考核'
  >('季度考核与年度考核');
  const [draftEffectiveStart, setDraftEffectiveStart] = useState('');
  const [draftEffectiveEnd, setDraftEffectiveEnd] = useState('');
  const [draftQuarterlyRules, setDraftQuarterlyRules] = useState<RuleStageItem[]>([]);
  const [draftAnnualRules, setDraftAnnualRules] = useState<RuleStageItem[]>([]);
  const [draftBonusRules, setDraftBonusRules] = useState<BonusDeductionRuleItem[]>([]);
  const [draftGradeRules, setDraftGradeRules] = useState<GradeRuleItem[]>([]);
  const [feedback, setFeedback] = useTransientNotice();

  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [showCreateBatchModal, setShowCreateBatchModal] = useState(false);
  const [newBatchCode, setNewBatchCode] = useState('2026Q3');
  const [newBatchName, setNewBatchName] = useState('2026年第三季度社区工作者考核');
  const [newBatchType, setNewBatchType] = useState<'季度考核' | '年度考核'>('季度考核');
  const [newBatchRuleVersionId, setNewBatchRuleVersionId] = useState(
    ruleVersions[ruleVersions.length - 1]?.versionId ?? 'RV-1.0'
  );
  const [newBatchStart, setNewBatchStart] = useState('2026-07-01');
  const [newBatchEnd, setNewBatchEnd] = useState('2026-09-30');
  const [newBatchScope, setNewBatchScope] = useState(
    '全区在岗社区工作者（含××街道、××二街道共 6 人）'
  );
  const [newDeadlineSubmit, setNewDeadlineSubmit] = useState('2026-10-05');
  const [newDeadlineAudit, setNewDeadlineAudit] = useState('2026-10-10');
  const [newDeadlineScore, setNewDeadlineScore] = useState('2026-10-15');
  const [newDeadlineApprove, setNewDeadlineApprove] = useState('2026-10-25');
  const [batchFormError, setBatchFormError] = useState<string | null>(null);

  useEffect(() => {
    if (initialTab === '考核批次' || initialTab === '考核规则') {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    const latest = ruleVersions[ruleVersions.length - 1];
    if (latest) {
      setNewBatchRuleVersionId(latest.versionId);
    }
  }, [ruleVersions]);

  const canEdit = canEditAssessmentRules(role.id);
  const currentVersion =
    ruleVersions.find((v) => v.versionId === selectedVersionId) ??
    ruleVersions[ruleVersions.length - 1];

  const selectedBatch = batches.find((b) => b.batchId === selectedBatchId) ?? null;

  const beginEditRule = () => {
    if (!currentVersion) return;
    setDraftPlanName(currentVersion.planName);
    setDraftApplicableYear(currentVersion.applicableYear);
    setDraftCycleType(currentVersion.cycleType);
    setDraftEffectiveStart(currentVersion.effectiveStart);
    setDraftEffectiveEnd(currentVersion.effectiveEnd);
    setDraftQuarterlyRules(currentVersion.quarterlyRules.map((item) => ({ ...item })));
    setDraftAnnualRules(currentVersion.annualRules.map((item) => ({ ...item })));
    setDraftBonusRules(currentVersion.bonusRules.map((item) => ({ ...item })));
    setDraftGradeRules(currentVersion.gradeRules.map((item) => ({ ...item })));
    setIsEditingRule(true);
    setFeedback(null);
  };

  const handleSaveRuleVersion = () => {
    if (!draftPlanName.trim() || !draftEffectiveStart || !draftEffectiveEnd) {
      setFeedback('请完整填写方案名称及生效起止日期');
      return;
    }
    const nextMinor = ruleVersions.length;
    const nextVersionCode = `V1.${nextMinor}`;
    const nextVersionId = `RV-1.${nextMinor}`;
    const created: AssessmentRuleVersion = {
      versionId: nextVersionId,
      planName: draftPlanName.trim(),
      versionCode: nextVersionCode,
      applicableYear: draftApplicableYear.trim() || '2026',
      cycleType: draftCycleType,
      effectiveStart: draftEffectiveStart,
      effectiveEnd: draftEffectiveEnd,
      updatedAt: new Date().toISOString().slice(0, 10),
      updatedBy: role.name,
      quarterlyRules: draftQuarterlyRules,
      annualRules: draftAnnualRules,
      bonusRules: draftBonusRules,
      gradeRules: draftGradeRules,
    };
    onSaveNewRuleVersion(created);
    setSelectedVersionId(nextVersionId);
    setIsEditingRule(false);
    setFeedback(`已保存新规则版本 ${nextVersionCode}，已建批次仍保留原选用版本`);
  };

  const handleCreateBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBatchCode.trim() || !newBatchName.trim() || !newBatchStart || !newBatchEnd) {
      setBatchFormError('请填写批次号、批次名称及起止日期');
      return;
    }
    if (batches.some((b) => b.batchCode === newBatchCode.trim())) {
      setBatchFormError('批次号已存在，请更换批次号');
      return;
    }
    if (newBatchEnd < newBatchStart) {
      setBatchFormError('结束日期不能早于起始日期');
      return;
    }
    const chosenRule =
      ruleVersions.find((v) => v.versionId === newBatchRuleVersionId) ??
      ruleVersions[ruleVersions.length - 1];
    const created: AssessmentBatch = {
      batchId: `B-${newBatchCode.trim()}`,
      batchCode: newBatchCode.trim(),
      batchName: newBatchName.trim(),
      cycleType: newBatchType,
      ruleVersionId: chosenRule.versionId,
      ruleVersionCode: chosenRule.versionCode,
      periodStart: newBatchStart,
      periodEnd: newBatchEnd,
      participantScope: newBatchScope.trim(),
      participantIds: persons.map((p) => p.personId),
      stageDeadlines: [
        { stageName: '佐证材料报送', deadlineDate: newDeadlineSubmit },
        { stageName: '佐证材料审核', deadlineDate: newDeadlineAudit },
        { stageName: '街道与社区考评', deadlineDate: newDeadlineScore },
        { stageName: '结果审定与公示', deadlineDate: newDeadlineApprove },
      ],
      status: '待评分',
      createdBy: role.name,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onCreateBatch(created);
    setShowCreateBatchModal(false);
    setBatchFormError(null);
    setSelectedBatchId(created.batchId);
    setFeedback(`已创建考核批次 ${created.batchCode}（选用规则 ${created.ruleVersionCode}）`);
  };

  const renderedQuarterly = isEditingRule
    ? draftQuarterlyRules
    : currentVersion?.quarterlyRules ?? [];
  const renderedAnnual = isEditingRule
    ? draftAnnualRules
    : currentVersion?.annualRules ?? [];
  const renderedBonus = isEditingRule
    ? draftBonusRules
    : currentVersion?.bonusRules ?? [];
  const renderedGrade = isEditingRule
    ? draftGradeRules
    : currentVersion?.gradeRules ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
          {(['考核规则', '考核批次'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveTab(tab);
                setFeedback(null);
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

        {activeTab === '考核规则' && canEdit && !isEditingRule && (
          <button
            type="button"
            onClick={beginEditRule}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-800"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>编辑并保存新版本</span>
          </button>
        )}

        {activeTab === '考核批次' && canEdit && (
          <button
            type="button"
            onClick={() => {
              setBatchFormError(null);
              setShowCreateBatchModal(true);
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-800"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>新建考核批次</span>
          </button>
        )}
      </div>

      <TransientNotice
        message={feedback}
        onClose={() => setFeedback(null)}
        variant="emerald"
      />

      {activeTab === '考核规则' && currentVersion && (
        <div className="space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-semibold text-slate-900">
                  方案版本
                </span>
                <select
                  value={currentVersion.versionId}
                  disabled={isEditingRule}
                  onChange={(e) => setSelectedVersionId(e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
                >
                  {ruleVersions.map((v) => (
                    <option key={v.versionId} value={v.versionId}>
                      {v.versionCode} · {v.applicableYear}年度（{v.updatedAt}）
                    </option>
                  ))}
                </select>
              </div>

              {isEditingRule && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingRule(false)}
                    className="whitespace-nowrap rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveRuleVersion}
                    className="whitespace-nowrap rounded-md bg-blue-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                  >
                    保存并发布 V1.{ruleVersions.length}
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <div className="text-xs text-slate-500">方案名称</div>
                {isEditingRule ? (
                  <input
                    type="text"
                    value={draftPlanName}
                    onChange={(e) => setDraftPlanName(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm text-slate-900"
                  />
                ) : (
                  <div className="mt-1 text-sm font-semibold text-slate-900">
                    {currentVersion.planName}
                  </div>
                )}
              </div>

              <div>
                <div className="text-xs text-slate-500">方案版本号</div>
                <div className="mt-1 font-mono text-sm font-semibold text-blue-700">
                  {isEditingRule
                    ? `V1.${ruleVersions.length}`
                    : currentVersion.versionCode}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500">适用年度</div>
                {isEditingRule ? (
                  <input
                    type="text"
                    value={draftApplicableYear}
                    onChange={(e) => setDraftApplicableYear(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm text-slate-900"
                  />
                ) : (
                  <div className="mt-1 font-mono text-sm font-medium text-slate-900">
                    {currentVersion.applicableYear}
                  </div>
                )}
              </div>

              <div>
                <div className="text-xs text-slate-500">考核周期类型</div>
                {isEditingRule ? (
                  <select
                    value={draftCycleType}
                    onChange={(e) =>
                      setDraftCycleType(
                        e.target.value as '季度考核与年度考核' | '季度考核' | '年度考核'
                      )
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900"
                  >
                    <option value="季度考核与年度考核">季度考核与年度考核</option>
                    <option value="季度考核">季度考核</option>
                    <option value="年度考核">年度考核</option>
                  </select>
                ) : (
                  <div className="mt-1 text-sm font-medium text-slate-900">
                    {currentVersion.cycleType}
                  </div>
                )}
              </div>

              <div>
                <div className="text-xs text-slate-500">生效起止日期</div>
                {isEditingRule ? (
                  <div className="mt-1 flex items-center gap-1">
                    <input
                      type="date"
                      value={draftEffectiveStart}
                      onChange={(e) => setDraftEffectiveStart(e.target.value)}
                      className="w-full rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-900"
                    />
                    <input
                      type="date"
                      value={draftEffectiveEnd}
                      onChange={(e) => setDraftEffectiveEnd(e.target.value)}
                      className="w-full rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-900"
                    />
                  </div>
                ) : (
                  <div className="mt-1 font-mono text-sm tabular-nums text-slate-900">
                    {currentVersion.effectiveStart} 至 {currentVersion.effectiveEnd}
                  </div>
                )}
              </div>
            </div>
          </div>

          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-semibold text-slate-900">季度考核规则</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">考核环节</th>
                    <th className="px-4 py-3 font-semibold">权重（%）</th>
                    <th className="px-4 py-3 font-semibold">评分主体</th>
                    <th className="px-4 py-3 font-semibold">依据与数据来源</th>
                    <th className="px-4 py-3 font-semibold">计分方式</th>
                    <th className="px-4 py-3 font-semibold">完成时限</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {renderedQuarterly.map((row, index) => (
                    <tr key={row.seq} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                        {row.stage}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums">
                        {isEditingRule && row.weightValue !== null ? (
                          <input
                            type="number"
                            value={row.weightValue}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setDraftQuarterlyRules((prev) =>
                                prev.map((r, idx) =>
                                  idx === index
                                    ? { ...r, weightValue: val, weightText: String(val) }
                                    : r
                                )
                              );
                            }}
                            className="w-16 rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                        ) : (
                          row.weightText
                        )}
                      </td>
                      <td className="px-4 py-3">{row.scorerSubject}</td>
                      <td className="px-4 py-3">{row.basisSource}</td>
                      <td className="px-4 py-3">{row.scoringMethod}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {isEditingRule ? (
                          <input
                            type="text"
                            value={row.deadline}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraftQuarterlyRules((prev) =>
                                prev.map((r, idx) =>
                                  idx === index ? { ...r, deadline: val } : r
                                )
                              );
                            }}
                            className="w-32 rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                        ) : (
                          row.deadline
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-semibold text-slate-900">年度考核规则</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">考核环节</th>
                    <th className="px-4 py-3 font-semibold">权重（%）</th>
                    <th className="px-4 py-3 font-semibold">评分主体</th>
                    <th className="px-4 py-3 font-semibold">依据与数据来源</th>
                    <th className="px-4 py-3 font-semibold">计分方式</th>
                    <th className="px-4 py-3 font-semibold">完成时限</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {renderedAnnual.map((row, index) => (
                    <tr key={row.seq} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                        {row.stage}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums">
                        {isEditingRule && row.weightValue !== null ? (
                          <input
                            type="number"
                            value={row.weightValue}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setDraftAnnualRules((prev) =>
                                prev.map((r, idx) =>
                                  idx === index
                                    ? { ...r, weightValue: val, weightText: String(val) }
                                    : r
                                )
                              );
                            }}
                            className="w-16 rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                        ) : (
                          row.weightText
                        )}
                      </td>
                      <td className="px-4 py-3">{row.scorerSubject}</td>
                      <td className="px-4 py-3">{row.basisSource}</td>
                      <td className="px-4 py-3">{row.scoringMethod}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {isEditingRule ? (
                          <input
                            type="text"
                            value={row.deadline}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraftAnnualRules((prev) =>
                                prev.map((r, idx) =>
                                  idx === index ? { ...r, deadline: val } : r
                                )
                              );
                            }}
                            className="w-32 rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                        ) : (
                          row.deadline
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-semibold text-slate-900">加减分规则</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">类别</th>
                    <th className="px-4 py-3 font-semibold">加减分事项</th>
                    <th className="px-4 py-3 font-semibold">分值</th>
                    <th className="px-4 py-3 font-semibold">认定依据</th>
                    <th className="px-4 py-3 font-semibold">认定主体</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {renderedBonus.map((row, index) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-2.5 font-medium">
                        <span
                          className={
                            row.category === '正向'
                              ? 'text-emerald-700'
                              : 'text-rose-700'
                          }
                        >
                          {row.category}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        {row.itemTitle}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums">
                        {isEditingRule ? (
                          <input
                            type="text"
                            value={row.scoreText}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraftBonusRules((prev) =>
                                prev.map((r, idx) =>
                                  idx === index ? { ...r, scoreText: val } : r
                                )
                              );
                            }}
                            className="w-24 rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                        ) : (
                          row.scoreText
                        )}
                      </td>
                      <td className="px-4 py-2.5">{row.basis}</td>
                      <td className="whitespace-nowrap px-4 py-2.5">
                        {row.approverSubject}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-semibold text-slate-900">考核等次规则</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">等次</th>
                    <th className="px-4 py-3 font-semibold">分数区间</th>
                    <th className="px-4 py-3 font-semibold">比例控制</th>
                    <th className="px-4 py-3 font-semibold">评定条件</th>
                    <th className="px-4 py-3 font-semibold">结果运用</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {renderedGrade.map((row, index) => (
                    <tr key={row.grade} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                        {row.grade}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums">
                        {row.scoreRange}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {isEditingRule ? (
                          <input
                            type="text"
                            value={row.quotaControl}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraftGradeRules((prev) =>
                                prev.map((r, idx) =>
                                  idx === index ? { ...r, quotaControl: val } : r
                                )
                              );
                            }}
                            className="w-40 rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                        ) : (
                          row.quotaControl
                        )}
                      </td>
                      <td className="px-4 py-3">{row.conditionText}</td>
                      <td className="px-4 py-3">{row.resultUsage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === '考核批次' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">批次号</th>
                    <th className="px-4 py-3 font-semibold">所属方案版本</th>
                    <th className="px-4 py-3 font-semibold">考核周期起止日期</th>
                    <th className="px-4 py-3 font-semibold">参评范围</th>
                    <th className="px-4 py-3 font-semibold">各环节时限</th>
                    <th className="px-4 py-3 font-semibold">批次状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {batches.map((batch) => (
                    <tr
                      key={batch.batchId}
                      className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                        selectedBatch?.batchId === batch.batchId ? 'bg-blue-50/40' : ''
                      }`}
                      onClick={() => setSelectedBatchId(batch.batchId)}
                    >
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="font-mono font-semibold text-blue-700">
                          {batch.batchCode}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {batch.cycleType}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono font-medium">
                        {batch.ruleVersionCode}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums">
                        {batch.periodStart} 至 {batch.periodEnd}
                      </td>
                      <td className="px-4 py-3">{batch.participantScope}</td>
                      <td className="px-4 py-3">
                        <div className="space-y-0.5 text-[11px] text-slate-600">
                          {batch.stageDeadlines.map((d) => (
                            <div key={d.stageName} className="flex items-center gap-1.5">
                              <span>{d.stageName}：</span>
                              <span className="font-mono tabular-nums">
                                {d.deadlineDate}
                              </span>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium">
                        <span
                          className={
                            batch.status === '已发布' || batch.status === '已归档'
                              ? 'text-emerald-700'
                              : batch.status === '待审定'
                                ? 'text-amber-700'
                                : 'text-blue-700'
                          }
                        >
                          {batch.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {selectedBatch && (
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {selectedBatch.batchCode} · {selectedBatch.batchName}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span>所属方案版本：{selectedBatch.ruleVersionCode}</span>
                    <span>周期：{selectedBatch.periodStart} 至 {selectedBatch.periodEnd}</span>
                    <span>当前状态：{selectedBatch.status}</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onJumpToModule('evidence_audit', selectedBatch.batchId)}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                  >
                    <span>进入佐证审核</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onJumpToModule('assessment_scoring', selectedBatch.batchId)}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                  >
                    <span>进入考核评分</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onJumpToModule('assessment_approval', selectedBatch.batchId)}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                  >
                    <span>进入结果审定</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">姓名</th>
                      <th className="px-4 py-2.5 font-semibold">岗位类别</th>
                      <th className="px-4 py-2.5 font-semibold">所属街道</th>
                      <th className="px-4 py-2.5 font-semibold">所属社区</th>
                      <th className="px-4 py-2.5 font-semibold">街道考评</th>
                      <th className="px-4 py-2.5 font-semibold">社区考评</th>
                      <th className="px-4 py-2.5 font-semibold">居民满意度</th>
                      <th className="px-4 py-2.5 font-semibold">当前办理状态</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800">
                    {persons
                      .filter((p) => selectedBatch.participantIds.includes(p.personId))
                      .map((person) => {
                        const qScore = quarterlyScores.find(
                          (q) =>
                            q.batchId === selectedBatch.batchId &&
                            q.personId === person.personId
                        );
                        return (
                          <tr key={person.personId}>
                            <td className="whitespace-nowrap px-4 py-2.5 font-medium text-slate-900">
                              {person.name}
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5">
                              {person.postCategory}
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5">
                              {person.street}
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5">
                              {person.community}
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums">
                              {qScore?.streetScore !== null && qScore?.streetScore !== undefined
                                ? qScore.streetScore.toFixed(2)
                                : '—'}
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums">
                              {qScore?.communityScore !== null && qScore?.communityScore !== undefined
                                ? qScore.communityScore.toFixed(2)
                                : '—'}
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums">
                              {qScore?.residentSatisfaction !== null &&
                              qScore?.residentSatisfaction !== undefined
                                ? qScore.residentSatisfaction.toFixed(2)
                                : '暂缓待录'}
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5 font-medium text-blue-700">
                              {qScore?.status ?? selectedBatch.status}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {showCreateBatchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-xl rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Calendar className="h-4 w-4 text-blue-700" />
                <span>新建考核批次</span>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateBatchModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBatchSubmit} className="space-y-4 p-5 text-xs">
              {batchFormError && (
                <div className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700">
                  {batchFormError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    批次号
                  </label>
                  <input
                    type="text"
                    value={newBatchCode}
                    onChange={(e) => setNewBatchCode(e.target.value)}
                    placeholder="如 2026Q3"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    考核周期类型
                  </label>
                  <select
                    value={newBatchType}
                    onChange={(e) =>
                      setNewBatchType(e.target.value as '季度考核' | '年度考核')
                    }
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
                  >
                    <option value="季度考核">季度考核</option>
                    <option value="年度考核">年度考核</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    批次名称
                  </label>
                  <input
                    type="text"
                    value={newBatchName}
                    onChange={(e) => setNewBatchName(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    选用方案版本
                  </label>
                  <select
                    value={newBatchRuleVersionId}
                    onChange={(e) => setNewBatchRuleVersionId(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
                  >
                    {ruleVersions.map((v) => (
                      <option key={v.versionId} value={v.versionId}>
                        {v.versionCode} · {v.planName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    考核周期起始日期
                  </label>
                  <input
                    type="date"
                    value={newBatchStart}
                    onChange={(e) => setNewBatchStart(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    考核周期结束日期
                  </label>
                  <input
                    type="date"
                    value={newBatchEnd}
                    onChange={(e) => setNewBatchEnd(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  参评范围
                </label>
                <input
                  type="text"
                  value={newBatchScope}
                  onChange={(e) => setNewBatchScope(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    佐证报送截止
                  </label>
                  <input
                    type="date"
                    value={newDeadlineSubmit}
                    onChange={(e) => setNewDeadlineSubmit(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    佐证审核截止
                  </label>
                  <input
                    type="date"
                    value={newDeadlineAudit}
                    onChange={(e) => setNewDeadlineAudit(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    考核评分截止
                  </label>
                  <input
                    type="date"
                    value={newDeadlineScore}
                    onChange={(e) => setNewDeadlineScore(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    审定公示截止
                  </label>
                  <input
                    type="date"
                    value={newDeadlineApprove}
                    onChange={(e) => setNewDeadlineApprove(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-slate-900"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateBatchModal(false)}
                  className="rounded-md border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800"
                >
                  确认建立批次
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
