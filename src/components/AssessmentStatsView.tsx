import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Search,
  X,
} from 'lucide-react';
import {
  AnnualPersonAssessment,
  AssessmentGrade,
  HistoricalArchiveRow,
  HistoricalDistributionRow,
  QuarterlyPersonScore,
  canExportAssessmentStats,
  resolveSelfPersonIdForRole,
} from '../data/assessmentData';
import { ROLE_PAGE_PERMISSIONS, RoleDefinition } from '../data/platformData';
import { TransientNotice, useTransientNotice } from './TransientNotice';

interface AssessmentStatsViewProps {
  role: RoleDefinition;
  historicalArchives: HistoricalArchiveRow[];
  historicalDistributions: HistoricalDistributionRow[];
  annualAssessments: AnnualPersonAssessment[];
  quarterlyScores: QuarterlyPersonScore[];
  initialTab?: string;
  initialSelectedPersonId?: string;
  onImportHistoricalArchives: (
    records: {
      year: string;
      name: string;
      idLast4: string;
      grade: AssessmentGrade;
    }[]
  ) => void;
}

export const AssessmentStatsView: React.FC<AssessmentStatsViewProps> = ({
  role,
  historicalArchives,
  historicalDistributions,
  annualAssessments,
  quarterlyScores,
  initialTab,
  initialSelectedPersonId,
  onImportHistoricalArchives,
}) => {
  const perm = ROLE_PAGE_PERMISSIONS[role.id]?.assessment_stats;
  const onlyPersonal = perm?.allowedTabs?.includes('个人考核档案') ?? false;
  const selfPersonId = resolveSelfPersonIdForRole(role.id);

  const [activeTab, setActiveTab] = useState<'个人考核档案' | '汇总统计'>(
    onlyPersonal
      ? '个人考核档案'
      : initialTab === '汇总统计'
        ? '汇总统计'
        : '个人考核档案'
  );

  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(
    onlyPersonal ? selfPersonId : initialSelectedPersonId ?? null
  );
  const [selectedRegistrationForm, setSelectedRegistrationForm] =
    useState<AnnualPersonAssessment | null>(null);

  const [archiveSearchText, setArchiveSearchText] = useState<string>('');
  const [archiveStreetFilter, setArchiveStreetFilter] = useState<string>('全部');
  const [archiveCommunityFilter, setArchiveCommunityFilter] =
    useState<string>('全部');
  const [archivePositionFilter, setArchivePositionFilter] =
    useState<string>('全部');
  const [archiveExcellentFilter, setArchiveExcellentFilter] =
    useState<string>('全部');

  const [streetFilter, setStreetFilter] = useState<string>('全部');
  const [communityFilter, setCommunityFilter] = useState<string>('全部');
  const [postFilter, setPostFilter] = useState<string>('全部');
  const [yearFilter, setYearFilter] = useState<string>('全部');

  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState(
    '2024,王××,0002,优秀\n2024,张三,9999,合格'
  );
  const [importResult, setImportResult] = useState<{
    matched: {
      year: string;
      name: string;
      idLast4: string;
      grade: AssessmentGrade;
    }[];
    unmatched: string[];
  } | null>(null);
  const [feedback, setFeedback] = useTransientNotice();

  const canExport = canExportAssessmentStats(role.id);
  const canImport = role.id === 'district_admin' || role.id === 'street_admin';

  const scopedArchives = useMemo(() => {
    return historicalArchives.filter((row) => {
      if (onlyPersonal) return row.personId === selfPersonId;
      if (role.id === 'street_admin') return row.street === role.streetScope;
      if (role.id === 'community_secretary' || role.id === 'community_deputy') {
        return (
          row.street === role.streetScope && row.community === role.communityScope
        );
      }
      return true;
    });
  }, [historicalArchives, onlyPersonal, selfPersonId, role]);

  const archiveStreetOptions = useMemo(
    () => Array.from(new Set(scopedArchives.map((r) => r.street))),
    [scopedArchives]
  );

  const archiveCommunityOptions = useMemo(() => {
    const base =
      archiveStreetFilter === '全部'
        ? scopedArchives
        : scopedArchives.filter((r) => r.street === archiveStreetFilter);
    return Array.from(new Set(base.map((r) => r.community)));
  }, [scopedArchives, archiveStreetFilter]);

  const archivePositionOptions = useMemo(
    () => Array.from(new Set(scopedArchives.map((r) => r.currentPosition))),
    [scopedArchives]
  );

  const filteredArchives = useMemo(() => {
    const keyword = archiveSearchText.trim();
    return scopedArchives.filter((row) => {
      if (keyword && !row.name.includes(keyword)) return false;
      if (
        archiveStreetFilter !== '全部' &&
        row.street !== archiveStreetFilter
      ) {
        return false;
      }
      if (
        archiveCommunityFilter !== '全部' &&
        row.community !== archiveCommunityFilter
      ) {
        return false;
      }
      if (
        archivePositionFilter !== '全部' &&
        row.currentPosition !== archivePositionFilter
      ) {
        return false;
      }
      if (archiveExcellentFilter === '有优秀记录' && row.excellentCount === 0) {
        return false;
      }
      if (archiveExcellentFilter === '无优秀记录' && row.excellentCount > 0) {
        return false;
      }
      return true;
    });
  }, [
    scopedArchives,
    archiveSearchText,
    archiveStreetFilter,
    archiveCommunityFilter,
    archivePositionFilter,
    archiveExcellentFilter,
  ]);

  const hasActiveArchiveFilter =
    archiveSearchText.trim() !== '' ||
    archiveStreetFilter !== '全部' ||
    archiveCommunityFilter !== '全部' ||
    archivePositionFilter !== '全部' ||
    archiveExcellentFilter !== '全部';

  const focusedPerson = selectedPersonId
    ? historicalArchives.find((h) => h.personId === selectedPersonId) ?? null
    : onlyPersonal
      ? historicalArchives.find((h) => h.personId === selfPersonId) ?? null
      : null;

  const focusedAnnualCards = useMemo(() => {
    if (!focusedPerson) return [];
    const personAnnuals = annualAssessments.filter(
      (a) =>
        a.personId === focusedPerson.personId &&
        (a.status === '已发布' || a.status === '已归档')
    );

    const yearsOrder = ['2026', '2025', '2024', '2023', '2022', '2021'];
    return yearsOrder
      .map((yr) => {
        const publishedAnnual = personAnnuals.find((a) => a.year === yr);
        const histGrade = focusedPerson.years[yr];
        if (!publishedAnnual && (!histGrade || histGrade === '—')) return null;

        const grade = publishedAnnual?.grade ?? (histGrade as AssessmentGrade);
        const usage =
          publishedAnnual?.resultUsage ??
          (grade === '优秀'
            ? '绩效报酬上浮；优先推荐评优评先'
            : grade === '合格'
              ? '按标准发放绩效报酬；正常参加评优评先'
              : grade === '基本合格'
                ? '绩效报酬按 80%发放；谈话提醒'
                : '按规定处理');

        return {
          year: yr,
          quarterAvg: publishedAnnual?.quarterAvgScore ?? null,
          annualTotal: publishedAnnual?.annualTotalScore ?? null,
          grade,
          rank: publishedAnnual?.samePostRank ?? '—',
          usage,
          annualRecord: publishedAnnual ?? null,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [focusedPerson, annualAssessments]);

  const focusedPublishedQuarterly = useMemo(() => {
    if (!focusedPerson) return [];
    return quarterlyScores.filter(
      (q) =>
        q.personId === focusedPerson.personId &&
        (q.status === '已发布' || q.status === '已归档')
    );
  }, [focusedPerson, quarterlyScores]);

  const openRegistrationFormForYear = (
    year: string,
    annualRecord: AnnualPersonAssessment | null
  ) => {
    if (annualRecord) {
      setSelectedRegistrationForm(annualRecord);
      return;
    }
    if (!focusedPerson) return;
    const histGrade = focusedPerson.years[year];
    const fallbackGrade: AssessmentGrade =
      histGrade && histGrade !== '—' ? histGrade : '合格';
    setSelectedRegistrationForm({
      annualId: `AN-${year}-${focusedPerson.personId}`,
      batchId: `B-${year}Y`,
      year,
      personId: focusedPerson.personId,
      street: focusedPerson.street,
      community: focusedPerson.community,
      personName: focusedPerson.name,
      gender: focusedPerson.gender,
      birthDate: focusedPerson.birthDate,
      politicalStatus: focusedPerson.politicalStatus,
      education: focusedPerson.education,
      workStartDate: '2018.07',
      currentPosition: focusedPerson.currentPosition,
      tenureStartDate: focusedPerson.tenureStartDate,
      contactGrid: focusedPerson.contactGrid,
      phone: `138****${focusedPerson.idLast4}`,
      q1Score: 88.5,
      q2Score: 89.2,
      q3Score: 90.1,
      q4Score: 89.8,
      absentQuarters: [],
      quarterAvgScore: 89.4,
      leaderEvalScore: 90.0,
      colleagueEvalScore: 89.5,
      residentEvalScore: 89.0,
      speechEvalTotal: 89.65,
      residentSurveyAvg: 89.2,
      annualBonusList: [],
      annualBonusNet: 0,
      annualTotalScore: fallbackGrade === '优秀' ? 91.2 : 86.5,
      grade: fallbackGrade,
      status: '已归档',
      personalSummary: focusedPerson.majorDeeds,
      communityOpinion: `同意评定为${fallbackGrade}等次。`,
      streetOpinion: `经街道党工委研究，同意评定为${fallbackGrade}等次。`,
      districtOpinion: '审核归档无误。',
      personalSign: focusedPerson.name,
      signDate: `${Number(year) + 1}-01-22`,
      objections: [],
    });
  };

  const filteredDistributions = useMemo(() => {
    return historicalDistributions.filter((row) => {
      if (
        role.id === 'street_admin' &&
        row.street !== role.streetScope
      ) {
        return false;
      }
      if (streetFilter !== '全部' && row.street !== streetFilter) return false;
      if (communityFilter !== '全部' && row.community !== communityFilter) {
        return false;
      }
      if (postFilter !== '全部' && row.postFilter !== postFilter) return false;
      if (yearFilter !== '全部' && row.year !== yearFilter) return false;
      return true;
    });
  }, [
    historicalDistributions,
    role,
    streetFilter,
    communityFilter,
    postFilter,
    yearFilter,
  ]);

  const handlePreviewImport = () => {
    const lines = importText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const matched: {
      year: string;
      name: string;
      idLast4: string;
      grade: AssessmentGrade;
    }[] = [];
    const unmatched: string[] = [];

    for (const line of lines) {
      const parts = line.split(/[,，\s]+/).map((p) => p.trim());
      if (parts.length < 4) {
        unmatched.push(`${line}（字段不足）`);
        continue;
      }
      const [year, name, idLast4, rawGrade] = parts;
      const found = historicalArchives.find(
        (h) => h.name === name && h.idLast4 === idLast4
      );
      if (!found) {
        unmatched.push(
          `${year} · ${name}（身份证后四位 ${idLast4} 未匹配到档案）`
        );
        continue;
      }
      if (
        rawGrade !== '优秀' &&
        rawGrade !== '合格' &&
        rawGrade !== '基本合格' &&
        rawGrade !== '不合格'
      ) {
        unmatched.push(`${year} · ${name}（等次无效：${rawGrade}）`);
        continue;
      }
      matched.push({ year, name, idLast4, grade: rawGrade });
    }
    setImportResult({ matched, unmatched });
  };

  const handleCommitImport = () => {
    if (!importResult || importResult.matched.length === 0) return;
    onImportHistoricalArchives(importResult.matched);
    setShowImportModal(false);
    setImportResult(null);
    setFeedback(`已导入 ${importResult.matched.length} 条历年考核结果记录`);
  };

  const handleExportDistributionCsv = () => {
    const headers = [
      '年度',
      '参评人数',
      '优秀',
      '合格',
      '基本合格',
      '不合格',
      '平均分',
      '书记平均',
      '副书记平均',
      '两委委员平均',
      '干事平均',
      '说明',
    ];
    const rows = filteredDistributions.map((r) => [
      r.year,
      r.participantCount,
      r.excellentCount,
      r.qualifiedCount,
      r.basicQualifiedCount,
      r.unqualifiedCount,
      r.avgScore,
      r.secretaryAvg,
      r.deputyAvg,
      r.committeeAvg,
      r.workerAvg,
      r.note,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '历年考核结果分布统计表.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {!onlyPersonal && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            {(['个人考核档案', '汇总统计'] as const).map((tab) => (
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

          {activeTab === '个人考核档案' && canImport && !focusedPerson && (
            <button
              type="button"
              onClick={() => {
                setImportResult(null);
                setShowImportModal(true);
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>导入历年考核结果</span>
            </button>
          )}

          {activeTab === '汇总统计' && canExport && (
            <button
              type="button"
              onClick={handleExportDistributionCsv}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span>导出统计表</span>
            </button>
          )}
        </div>
      )}

      <TransientNotice
        message={feedback}
        onClose={() => setFeedback(null)}
        variant="emerald"
      />

      {activeTab === '个人考核档案' && !focusedPerson && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-4 text-xs">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={archiveSearchText}
                onChange={(e) => setArchiveSearchText(e.target.value)}
                placeholder="按姓名搜索"
                className="w-44 rounded-md border border-slate-300 py-1.5 pl-8 pr-3 text-xs text-slate-900"
              />
            </div>

            <select
              value={archiveStreetFilter}
              onChange={(e) => {
                setArchiveStreetFilter(e.target.value);
                setArchiveCommunityFilter('全部');
              }}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800"
            >
              <option value="全部">全部街道</option>
              {archiveStreetOptions.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={archiveCommunityFilter}
              onChange={(e) => setArchiveCommunityFilter(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800"
            >
              <option value="全部">全部社区</option>
              {archiveCommunityOptions.map((cm) => (
                <option key={cm} value={cm}>
                  {cm}
                </option>
              ))}
            </select>

            <select
              value={archivePositionFilter}
              onChange={(e) => setArchivePositionFilter(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800"
            >
              <option value="全部">全部职务</option>
              {archivePositionOptions.map((pos) => (
                <option key={pos} value={pos}>
                  {pos}
                </option>
              ))}
            </select>

            <select
              value={archiveExcellentFilter}
              onChange={(e) => setArchiveExcellentFilter(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800"
            >
              <option value="全部">全部优秀记录</option>
              <option value="有优秀记录">有优秀记录</option>
              <option value="无优秀记录">无优秀记录</option>
            </select>

            {hasActiveArchiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setArchiveSearchText('');
                  setArchiveStreetFilter('全部');
                  setArchiveCommunityFilter('全部');
                  setArchivePositionFilter('全部');
                  setArchiveExcellentFilter('全部');
                }}
                className="whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              >
                重置
              </button>
            )}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-semibold text-slate-900">
                历年考核结果汇总
              </h3>
              <span className="text-xs tabular-nums text-slate-500">
                共 {filteredArchives.length} 人
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">街道</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">社区</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">姓名</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">性别</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">出生年月</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">政治面貌</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">学历</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">现任职务</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">任职时间</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">2021</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">2022</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">2023</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">2024</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">2025</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">优秀次数</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">说明</th>
                    <th className="whitespace-nowrap px-3 py-3 font-semibold">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {filteredArchives.length === 0 ? (
                    <tr>
                      <td
                        colSpan={17}
                        className="px-4 py-8 text-center text-xs text-slate-500"
                      >
                        当前查询条件下暂无个人考核档案
                      </td>
                    </tr>
                  ) : (
                    filteredArchives.map((row) => (
                      <tr
                        key={row.archiveId}
                        className="transition-colors hover:bg-slate-50"
                      >
                        <td className="whitespace-nowrap px-3 py-2.5">
                          {row.street}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          {row.community}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-semibold text-slate-900">
                          {row.name}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          {row.gender}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-mono tabular-nums">
                          {row.birthDate}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          {row.politicalStatus}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          {row.education}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          {row.currentPosition}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-mono tabular-nums">
                          {row.tenureStartDate}
                        </td>
                        {(['2021', '2022', '2023', '2024', '2025'] as const).map(
                          (yr) => {
                            const grade = row.years[yr] ?? '—';
                            return (
                              <td
                                key={yr}
                                className={`whitespace-nowrap px-3 py-2.5 font-medium ${
                                  grade === '优秀'
                                    ? 'text-emerald-700'
                                    : grade === '基本合格' || grade === '不合格'
                                      ? 'text-amber-700'
                                      : 'text-slate-800'
                                }`}
                              >
                                {grade}
                              </td>
                            );
                          }
                        )}
                        <td className="whitespace-nowrap px-3 py-2.5 font-mono font-semibold tabular-nums">
                          {row.excellentCount}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">
                          {row.note || '—'}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          <button
                            type="button"
                            onClick={() => setSelectedPersonId(row.personId)}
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
        </div>
      )}

      {activeTab === '个人考核档案' && focusedPerson && (
        <div className="space-y-5">
          {!onlyPersonal && (
            <button
              type="button"
              onClick={() => setSelectedPersonId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>返回历年考核汇总</span>
            </button>
          )}

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-4 border-b border-slate-100 pb-3">
              <h3 className="text-base font-semibold text-slate-900">
                个人历年考核情况卡
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-3 lg:grid-cols-5">
              <div>
                <div className="text-slate-500">姓名</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {focusedPerson.name}
                </div>
              </div>
              <div>
                <div className="text-slate-500">性别</div>
                <div className="mt-0.5 text-slate-900">{focusedPerson.gender}</div>
              </div>
              <div>
                <div className="text-slate-500">出生年月</div>
                <div className="mt-0.5 font-mono tabular-nums text-slate-900">
                  {focusedPerson.birthDate}
                </div>
              </div>
              <div>
                <div className="text-slate-500">政治面貌</div>
                <div className="mt-0.5 text-slate-900">
                  {focusedPerson.politicalStatus}
                </div>
              </div>
              <div>
                <div className="text-slate-500">学历</div>
                <div className="mt-0.5 text-slate-900">
                  {focusedPerson.education}
                </div>
              </div>
              <div>
                <div className="text-slate-500">现任职务</div>
                <div className="mt-0.5 text-slate-900">
                  {focusedPerson.currentPosition}
                </div>
              </div>
              <div>
                <div className="text-slate-500">所在社区</div>
                <div className="mt-0.5 text-slate-900">
                  {focusedPerson.community}
                </div>
              </div>
              <div>
                <div className="text-slate-500">任职时间</div>
                <div className="mt-0.5 font-mono tabular-nums text-slate-900">
                  {focusedPerson.tenureStartDate}
                </div>
              </div>
              <div>
                <div className="text-slate-500">联系网格</div>
                <div className="mt-0.5 font-mono text-slate-900">
                  {focusedPerson.contactGrid}
                </div>
              </div>
            </div>

            <div className="mt-5 overflow-x-auto rounded border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">年度</th>
                    <th className="px-4 py-2.5 font-semibold">季度平均分</th>
                    <th className="px-4 py-2.5 font-semibold">年度综合得分</th>
                    <th className="px-4 py-2.5 font-semibold">考核等次</th>
                    <th className="px-4 py-2.5 font-semibold">同岗位排名</th>
                    <th className="px-4 py-2.5 font-semibold">结果运用</th>
                    <th className="px-4 py-2.5 font-semibold">登记表</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {focusedAnnualCards.map((item) => (
                    <tr key={item.year}>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono font-semibold text-slate-900">
                        {item.year}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums">
                        {item.quarterAvg !== null
                          ? item.quarterAvg.toFixed(2)
                          : '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono font-semibold tabular-nums text-blue-700">
                        {item.annualTotal !== null
                          ? item.annualTotal.toFixed(2)
                          : '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-semibold">
                        <span
                          className={
                            item.grade === '优秀'
                              ? 'text-emerald-700'
                              : item.grade === '基本合格' ||
                                  item.grade === '不合格'
                                ? 'text-amber-700'
                                : 'text-slate-900'
                          }
                        >
                          {item.grade}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5">{item.rank}</td>
                      <td className="px-4 py-2.5">{item.usage}</td>
                      <td className="whitespace-nowrap px-4 py-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            openRegistrationFormForYear(
                              item.year,
                              item.annualRecord
                            )
                          }
                          className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                        >
                          年度考核登记表
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {focusedPublishedQuarterly.length > 0 && (
              <div className="mt-5">
                <div className="mb-2 text-xs font-semibold text-slate-900">
                  2026年已发布季度考核结果
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                  {focusedPublishedQuarterly.map((q) => (
                    <div
                      key={q.scoreId}
                      className="rounded border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="flex items-center justify-between font-semibold text-slate-900">
                        <span>{q.batchCode}</span>
                        <span className="text-blue-700">
                          {q.totalScore?.toFixed(2)} · {q.grade}
                        </span>
                      </div>
                      <div className="mt-1 text-slate-600">
                        街道 {q.streetScore} ／ 社区 {q.communityScore} ／ 居民{' '}
                        {q.residentSatisfaction} ／ 状态 {q.status}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 space-y-2 rounded border border-slate-200 bg-slate-50 p-4 text-xs">
              <div className="font-semibold text-slate-900">
                主要事迹与奖惩情况
              </div>
              <p className="leading-relaxed text-slate-700">
                {focusedPerson.majorDeeds}
              </p>
              <div className="flex flex-wrap items-center gap-6 pt-2 text-slate-600">
                <span>填表人：{focusedPerson.fillerName}</span>
                <span>审核人：{focusedPerson.reviewerName}</span>
                <span>填表日期：{focusedPerson.fillDate}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === '汇总统计' && !onlyPersonal && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-4 text-xs">
            <select
              value={streetFilter}
              onChange={(e) => setStreetFilter(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800"
            >
              <option value="全部">全部街道</option>
              <option value="××街道">××街道</option>
              <option value="××二街道">××二街道</option>
            </select>
            <select
              value={communityFilter}
              onChange={(e) => setCommunityFilter(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800"
            >
              <option value="全部">全部社区</option>
              <option value="全部社区">汇总全部社区</option>
            </select>
            <select
              value={postFilter}
              onChange={(e) => setPostFilter(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800"
            >
              <option value="全部">全部岗位</option>
              <option value="全部岗位">汇总全部岗位</option>
            </select>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800"
            >
              <option value="全部">全部年度</option>
              {['2025', '2024', '2023', '2022', '2021'].map((y) => (
                <option key={y} value={y}>
                  {y}年
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-3 py-3 font-semibold">年度</th>
                    <th className="px-3 py-3 font-semibold">参评人数</th>
                    <th className="px-3 py-3 font-semibold">优秀</th>
                    <th className="px-3 py-3 font-semibold">合格</th>
                    <th className="px-3 py-3 font-semibold">基本合格</th>
                    <th className="px-3 py-3 font-semibold">不合格</th>
                    <th className="px-3 py-3 font-semibold">平均分</th>
                    <th className="px-3 py-3 font-semibold">书记平均</th>
                    <th className="px-3 py-3 font-semibold">副书记平均</th>
                    <th className="px-3 py-3 font-semibold">两委委员平均</th>
                    <th className="px-3 py-3 font-semibold">干事平均</th>
                    <th className="px-3 py-3 font-semibold">说明</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {filteredDistributions.map((row) => (
                    <tr key={`${row.year}-${row.street}`}>
                      <td className="whitespace-nowrap px-3 py-3 font-mono font-semibold text-slate-900">
                        {row.year}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono tabular-nums">
                        {row.participantCount}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono tabular-nums text-emerald-700 font-semibold">
                        {row.excellentCount}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono tabular-nums">
                        {row.qualifiedCount}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono tabular-nums">
                        {row.basicQualifiedCount}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono tabular-nums">
                        {row.unqualifiedCount}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono font-semibold tabular-nums text-blue-700">
                        {row.avgScore.toFixed(1)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono tabular-nums">
                        {row.secretaryAvg.toFixed(1)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono tabular-nums">
                        {row.deputyAvg.toFixed(1)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono tabular-nums">
                        {row.committeeAvg.toFixed(1)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono tabular-nums">
                        {row.workerAvg.toFixed(1)}
                      </td>
                      <td className="px-3 py-3 text-slate-600">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {selectedRegistrationForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 p-4">
          <div className="mx-auto max-w-[780px] rounded-lg border border-slate-200 bg-white p-8 shadow-lg">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div className="text-sm font-semibold text-slate-900">
                年度考核登记表
              </div>
              <button
                type="button"
                onClick={() => setSelectedRegistrationForm(null)}
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                关闭
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-900">
              <div className="text-center">
                <h3 className="text-lg font-bold tracking-wide">
                  江岸区社区工作者年度考核登记表
                </h3>
                <div className="mt-1 flex justify-between text-xs text-slate-600">
                  <span>
                    单位：{selectedRegistrationForm.street} ·{' '}
                    {selectedRegistrationForm.community}
                  </span>
                  <span>考核年度：{selectedRegistrationForm.year} 年</span>
                </div>
              </div>

              <table className="w-full border-collapse border border-slate-800 text-xs">
                <tbody>
                  <tr>
                    <td className="w-24 border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      姓名
                    </td>
                    <td className="border border-slate-800 px-2.5 py-2">
                      {selectedRegistrationForm.personName}
                    </td>
                    <td className="w-24 border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      性别
                    </td>
                    <td className="border border-slate-800 px-2.5 py-2">
                      {selectedRegistrationForm.gender}
                    </td>
                    <td className="w-24 border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      出生年月
                    </td>
                    <td className="border border-slate-800 px-2.5 py-2 font-mono">
                      {selectedRegistrationForm.birthDate}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      政治面貌
                    </td>
                    <td className="border border-slate-800 px-2.5 py-2">
                      {selectedRegistrationForm.politicalStatus}
                    </td>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      学历
                    </td>
                    <td className="border border-slate-800 px-2.5 py-2">
                      {selectedRegistrationForm.education}
                    </td>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      参加工作时间
                    </td>
                    <td className="border border-slate-800 px-2.5 py-2 font-mono">
                      {selectedRegistrationForm.workStartDate}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      现任职务
                    </td>
                    <td className="border border-slate-800 px-2.5 py-2">
                      {selectedRegistrationForm.currentPosition}
                    </td>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      任职时间
                    </td>
                    <td className="border border-slate-800 px-2.5 py-2 font-mono">
                      {selectedRegistrationForm.tenureStartDate}
                    </td>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      所在社区
                    </td>
                    <td className="border border-slate-800 px-2.5 py-2">
                      {selectedRegistrationForm.community}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      联系网格
                    </td>
                    <td className="border border-slate-800 px-2.5 py-2 font-mono">
                      {selectedRegistrationForm.contactGrid}
                    </td>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      联系电话
                    </td>
                    <td className="border border-slate-800 px-2.5 py-2 font-mono">
                      {selectedRegistrationForm.phone}
                    </td>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      居民测评平均分
                    </td>
                    <td className="border border-slate-800 px-2.5 py-2 font-mono">
                      {selectedRegistrationForm.residentSurveyAvg?.toFixed(1) ??
                        '—'}
                    </td>
                  </tr>
                  <tr>
                    <td
                      colSpan={6}
                      className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold"
                    >
                      个人年度总结（履职情况、走访工作量、问题处置成效、群众评价，800字以内）
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={6} className="border border-slate-800 p-3 leading-relaxed">
                      {selectedRegistrationForm.personalSummary}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      季度考核得分
                    </td>
                    <td colSpan={5} className="border border-slate-800 px-2.5 py-2 font-mono">
                      第一季度：{selectedRegistrationForm.q1Score ?? '—'} 分 ｜
                      第二季度：{selectedRegistrationForm.q2Score ?? '—'} 分 ｜
                      第三季度：{selectedRegistrationForm.q3Score ?? '—'} 分 ｜
                      第四季度：{selectedRegistrationForm.q4Score ?? '—'} 分 ｜
                      季度平均分：{selectedRegistrationForm.quarterAvgScore ?? '—'} 分
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      年度测评与总分
                    </td>
                    <td colSpan={5} className="border border-slate-800 px-2.5 py-2 font-mono">
                      年度述职测评得分：{selectedRegistrationForm.speechEvalTotal ?? '—'}{' '}
                      分 ｜ 加减分：
                      {selectedRegistrationForm.annualBonusNet > 0
                        ? `+${selectedRegistrationForm.annualBonusNet}`
                        : selectedRegistrationForm.annualBonusNet}{' '}
                      分 ｜ 年度综合得分：
                      {selectedRegistrationForm.annualTotalScore ?? '—'} 分
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      考核等次
                    </td>
                    <td colSpan={5} className="border border-slate-800 px-2.5 py-2">
                      {(['优秀', '合格', '基本合格', '不合格'] as const).map(
                        (g) => (
                          <span key={g} className="mr-4">
                            {selectedRegistrationForm.grade === g ? '☑' : '□'}
                            {g}
                          </span>
                        )
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      社区党组织意见
                    </td>
                    <td colSpan={5} className="border border-slate-800 p-2.5">
                      {selectedRegistrationForm.communityOpinion}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      街道党工委（办事处）意见
                    </td>
                    <td colSpan={5} className="border border-slate-800 p-2.5">
                      {selectedRegistrationForm.streetOpinion}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      区级复核意见
                    </td>
                    <td colSpan={5} className="border border-slate-800 p-2.5">
                      {selectedRegistrationForm.districtOpinion}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      本人签字
                    </td>
                    <td colSpan={2} className="border border-slate-800 px-2.5 py-2">
                      {selectedRegistrationForm.personalSign}
                    </td>
                    <td className="border border-slate-800 bg-slate-50 px-2.5 py-2 font-semibold">
                      日期
                    </td>
                    <td
                      colSpan={2}
                      className="border border-slate-800 px-2.5 py-2 font-mono"
                    >
                      {selectedRegistrationForm.signDate}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <span className="text-sm font-semibold text-slate-900">
                批量导入历年考核结果
              </span>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5 text-xs">
              <div className="text-slate-600">
                按「年度,姓名,身份证号后四位,考核等次」逐行录入，系统自动校验匹配。
              </div>
              <textarea
                rows={4}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                className="w-full rounded-md border border-slate-300 p-3 font-mono text-slate-900"
              />
              {importResult && (
                <div className="space-y-2 rounded border border-slate-200 bg-slate-50 p-3">
                  <div className="font-semibold text-emerald-700">
                    校验通过：{importResult.matched.length} 条
                  </div>
                  {importResult.matched.map((m, idx) => (
                    <div key={idx} className="text-slate-700">
                      {m.year}年 · {m.name}（{m.idLast4}）→ {m.grade}
                    </div>
                  ))}
                  {importResult.unmatched.length > 0 && (
                    <div className="pt-1 font-semibold text-rose-700">
                      未匹配或异常：{importResult.unmatched.join('；')}
                    </div>
                  )}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handlePreviewImport}
                  className="rounded-md border border-slate-300 bg-white px-4 py-1.5 font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                >
                  校验匹配
                </button>
                <button
                  type="button"
                  disabled={!importResult || importResult.matched.length === 0}
                  onClick={handleCommitImport}
                  className="rounded-md bg-blue-700 px-4 py-1.5 font-medium text-white hover:bg-blue-800 disabled:bg-slate-300"
                >
                  确认导入
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
