import React, { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  GridCoverageBaseline,
  INITIAL_GRID_COVERAGE_BASELINES,
  PersonRecord,
  RoleDefinition,
  VisitRecord,
  VisitTask,
  isVisitRecordInRoleScope,
} from '../data/platformData';

interface VisitStatsViewProps {
  role: RoleDefinition;
  visitRecords: VisitRecord[];
  visitTasks?: VisitTask[];
  persons: PersonRecord[];
  initialTab?: '人员工作量' | '网格覆盖率';
  onOpenPersonLedger: (personName: string, dateFrom?: string, dateTo?: string) => void;
  onOpenUncoveredHouseholds?: (taskId: string, gridCode: string) => void;
}

type StatsTab = '人员工作量' | '网格覆盖率';
type Granularity = '按日' | '按周' | '按月';

interface WorkloadRow {
  personId: string;
  personName: string;
  street: string;
  community: string;
  gridCode: string;
  totalVisits: number;
  newCoveredHouseholds: number;
}

interface CoverageRow extends GridCoverageBaseline {
  coverageRate: number;
}

function getDateRangeForGranularity(
  granularity: Granularity,
  refDate: string,
  refMonth: string
): { start: string; end: string; label: string } {
  if (granularity === '按日') {
    return { start: refDate, end: refDate, label: refDate };
  }
  if (granularity === '按周') {
    const d = new Date(`${refDate}T00:00:00`);
    const day = d.getDay();
    const diffToMon = day === 0 ? -6 : 1 - day;
    const mon = new Date(d);
    mon.setDate(d.getDate() + diffToMon);
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    const fmt = (dt: Date) =>
      `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
        dt.getDate()
      ).padStart(2, '0')}`;
    const start = fmt(mon);
    const end = fmt(sun);
    return { start, end, label: `${start} 至 ${end}` };
  }
  const [yStr, mStr] = refMonth.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const lastDay = new Date(y, m, 0).getDate();
  const start = `${refMonth}-01`;
  const end = `${refMonth}-${String(lastDay).padStart(2, '0')}`;
  return { start, end, label: `${y}年${m}月` };
}

export const VisitStatsView: React.FC<VisitStatsViewProps> = ({
  role,
  visitRecords,
  persons,
  initialTab,
  onOpenPersonLedger,
}) => {
  const [activeTab, setActiveTab] = useState<StatsTab>(
    initialTab ?? '人员工作量'
  );
  const [granularity, setGranularity] = useState<Granularity>('按月');
  const [refDate, setRefDate] = useState('2026-12-05');
  const [refMonth, setRefMonth] = useState('2026-12');
  const [coverageMonth, setCoverageMonth] = useState('2026-12');
  const [streetFilter, setStreetFilter] = useState('');
  const [communityFilter, setCommunityFilter] = useState('');
  const [nameFilter, setNameFilter] = useState('');

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const scopedPersons = useMemo(() => {
    return persons.filter((p) => {
      if (p.contactGrid === '—') return false;
      if (role.id === 'district_admin') return true;
      if (role.id === 'street_admin') return p.street === role.streetScope;
      if (role.id === 'community_secretary' || role.id === 'community_deputy') {
        return (
          p.street === role.streetScope && p.community === role.communityScope
        );
      }
      if (role.id === 'grid_worker') {
        return p.personId === role.selfPersonId;
      }
      return false;
    });
  }, [persons, role]);

  const scopedVisitRecords = useMemo(() => {
    return visitRecords.filter((r) => isVisitRecordInRoleScope(role, r));
  }, [visitRecords, role]);

  const periodRange = useMemo(
    () => getDateRangeForGranularity(granularity, refDate, refMonth),
    [granularity, refDate, refMonth]
  );

  const workloadRows = useMemo<WorkloadRow[]>(() => {
    const q = nameFilter.trim().toLowerCase();
    return scopedPersons
      .filter((p) => {
        if (streetFilter && p.street !== streetFilter) return false;
        if (communityFilter && p.community !== communityFilter) return false;
        if (q && !p.name.toLowerCase().includes(q)) return false;
        return true;
      })
      .map((p) => {
        const matchedRecords = scopedVisitRecords
          .filter(
            (vr) =>
              vr.workerId === p.personId &&
              vr.visitDate >= periodRange.start &&
              vr.visitDate <= periodRange.end &&
              !vr.isInvalidated &&
              vr.visitStatus !== '计划' &&
              vr.visitStatus !== '进行中'
          )
          .sort((a, b) => b.visitDate.localeCompare(a.visitDate));

        const priorCoveredSet = new Set(
          scopedVisitRecords
            .filter(
              (vr) =>
                vr.gridCode === p.contactGrid &&
                vr.visitDate < periodRange.start &&
                vr.visitStatus === '已确认' &&
                vr.residentConfirmType !== '未见面' &&
                !vr.isInvalidated
            )
            .map((r) => r.houseId)
        );
        const newCoveredSet = new Set(
          matchedRecords
            .filter(
              (r) =>
                r.visitStatus === '已确认' &&
                r.residentConfirmType !== '未见面' &&
                !priorCoveredSet.has(r.houseId)
            )
            .map((r) => r.houseId)
        );

        return {
          personId: p.personId,
          personName: p.name,
          street: p.street,
          community: p.community,
          gridCode: p.contactGrid,
          totalVisits: matchedRecords.length,
          newCoveredHouseholds: newCoveredSet.size,
        };
      });
  }, [
    scopedPersons,
    scopedVisitRecords,
    periodRange,
    streetFilter,
    communityFilter,
    nameFilter,
  ]);

  const coverageRows = useMemo<CoverageRow[]>(() => {
    const initialCoveredByGrid = new Map<string, Set<string>>([
      ['××××', new Set(['H001'])],
    ]);

    return INITIAL_GRID_COVERAGE_BASELINES.filter((b) => {
      if (role.id === 'street_admin' && b.street !== role.streetScope) {
        return false;
      }
      if (
        (role.id === 'community_secretary' || role.id === 'community_deputy') &&
        (b.street !== role.streetScope || b.community !== role.communityScope)
      ) {
        return false;
      }
      if (
        role.id === 'grid_worker' &&
        b.gridWorkerId !== role.selfPersonId
      ) {
        return false;
      }
      if (streetFilter && b.street !== streetFilter) return false;
      if (communityFilter && b.community !== communityFilter) return false;
      return true;
    }).map((b) => {
      const baseSet = initialCoveredByGrid.get(b.gridCode) ?? new Set<string>();
      const extraConfirmedHouseIds = new Set<string>();
      const extraSpecialHouseIds = new Set<string>();

      visitRecords.forEach((vr) => {
        if (
          vr.gridCode === b.gridCode &&
          vr.visitStatus === '已确认' &&
          vr.residentConfirmType !== '未见面' &&
          !vr.isInvalidated &&
          !baseSet.has(vr.houseId)
        ) {
          extraConfirmedHouseIds.add(vr.houseId);
          if (vr.specialTags.length > 0) {
            extraSpecialHouseIds.add(vr.houseId);
          }
        }
      });

      const isNov = coverageMonth === '2026-11';
      const currentMonthVisited = isNov
        ? Math.max(0, Math.round(b.currentMonthVisited * 0.85))
        : b.currentMonthVisited + extraConfirmedHouseIds.size;
      const cumulativeVisited = isNov
        ? Math.max(0, b.cumulativeVisited - b.currentMonthVisited)
        : b.cumulativeVisited + extraConfirmedHouseIds.size;
      const specialVisitedCount = isNov
        ? Math.max(0, b.specialVisitedCount - 8)
        : Math.min(
            b.specialTargetCount,
            b.specialVisitedCount + extraSpecialHouseIds.size
          );
      const cutoffDate = isNov ? '2026-11-30' : b.cutoffDate;
      const coverageRate =
        b.targetHouseholds > 0
          ? Number(((cumulativeVisited / b.targetHouseholds) * 100).toFixed(1))
          : 0;

      return {
        ...b,
        currentMonthVisited,
        cumulativeVisited,
        specialVisitedCount,
        cutoffDate,
        coverageRate,
      };
    });
  }, [
    role,
    streetFilter,
    communityFilter,
    visitRecords,
    coverageMonth,
  ]);

  const streetOptions = useMemo(() => {
    const base =
      activeTab === '人员工作量'
        ? scopedPersons.map((p) => p.street)
        : INITIAL_GRID_COVERAGE_BASELINES.map((b) => b.street);
    return Array.from(new Set(base));
  }, [activeTab, scopedPersons]);

  const communityOptions = useMemo(() => {
    const base =
      activeTab === '人员工作量'
        ? scopedPersons
            .filter((p) => !streetFilter || p.street === streetFilter)
            .map((p) => p.community)
        : INITIAL_GRID_COVERAGE_BASELINES.filter(
            (b) => !streetFilter || b.street === streetFilter
          ).map((b) => b.community);
    return Array.from(new Set(base));
  }, [activeTab, scopedPersons, streetFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          {(['人员工作量', '网格覆盖率'] as const).map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveTab(tab);
                }}
                className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === '人员工作量' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2.5 rounded-lg border border-slate-200 bg-white p-4 xl:flex-nowrap">
            <div className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['按日', '按周', '按月'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGranularity(g)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    granularity === g
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            {granularity === '按月' ? (
              <input
                type="month"
                value={refMonth}
                onChange={(e) => setRefMonth(e.target.value)}
                aria-label="统计月份"
                className="shrink-0 rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-700"
              />
            ) : (
              <input
                type="date"
                value={refDate}
                onChange={(e) => setRefDate(e.target.value)}
                aria-label="统计日期"
                className="shrink-0 rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-700"
              />
            )}

            <span className="whitespace-nowrap font-mono text-xs tabular-nums text-slate-500">
              统计区间：{periodRange.start} 至 {periodRange.end}
            </span>

            <div className="relative min-w-[130px] flex-1 sm:max-w-[160px] xl:ml-auto">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={nameFilter}
                onChange={(e) => setNameFilter(e.target.value)}
                placeholder="按姓名筛选"
                aria-label="按姓名筛选"
                className="w-full rounded-md border border-slate-300 bg-white py-1.5 pl-8 pr-2.5 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <select
              value={streetFilter}
              onChange={(e) => {
                setStreetFilter(e.target.value);
                setCommunityFilter('');
              }}
              aria-label="街道"
              className="shrink-0 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
            >
              <option value="">全部街道</option>
              {streetOptions.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={communityFilter}
              onChange={(e) => setCommunityFilter(e.target.value)}
              aria-label="社区"
              className="shrink-0 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
            >
              <option value="">全部社区</option>
              {communityOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      网格员
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      所属街道
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      所属社区
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      联系网格
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      走访总次数
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      新增覆盖户数
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {workloadRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        暂无符合条件的工作量统计数据
                      </td>
                    </tr>
                  ) : (
                    workloadRows.map((row) => (
                      <tr key={row.personId} className="hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                          {row.personName}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                          {row.street}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                          {row.community}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-700">
                          {row.gridCode}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono font-medium tabular-nums text-slate-900">
                          {row.totalVisits}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-blue-700">
                          {row.newCoveredHouseholds}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <button
                            type="button"
                            onClick={() =>
                              onOpenPersonLedger(
                                row.personName,
                                periodRange.start,
                                periodRange.end
                              )
                            }
                            className="font-medium text-blue-700 hover:underline"
                          >
                            对应台账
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
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs font-medium text-slate-700">
                统计月份
              </label>
              <select
                value={coverageMonth}
                onChange={(e) => setCoverageMonth(e.target.value)}
                aria-label="统计月份"
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-800"
              >
                <option value="2026-12">2026-12</option>
                <option value="2026-11">2026-11</option>
              </select>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                累计周期：2026-07-01 至{' '}
                {coverageMonth === '2026-11' ? '2026-11-30' : '2026-12-31'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={streetFilter}
                onChange={(e) => {
                  setStreetFilter(e.target.value);
                  setCommunityFilter('');
                }}
                aria-label="街道"
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
              >
                <option value="">全部街道</option>
                {streetOptions.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <select
                value={communityFilter}
                onChange={(e) => setCommunityFilter(e.target.value)}
                aria-label="社区"
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
              >
                <option value="">全部社区</option>
                {communityOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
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
                      街道
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      社区
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      网格编号
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      网格员
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      辖区户数
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      应走访户数
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      本期已走访
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      累计已走访
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      覆盖率(%)
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      重点人群（应访／已访）
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                      统计截止日期
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {coverageRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={11}
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        暂无符合条件的网格覆盖率统计数据
                      </td>
                    </tr>
                  ) : (
                    coverageRows.map((row) => (
                      <tr key={row.gridCode} className="hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-4 py-3 text-slate-800">
                          {row.street}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-800">
                          {row.community}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-800">
                          {row.gridCode}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                          {row.gridWorkerName}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-700">
                          {row.jurisdictionHouseholds}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-900">
                          {row.targetHouseholds}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-900">
                          {row.currentMonthVisited}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono font-medium tabular-nums text-slate-900">
                          {row.cumulativeVisited}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold tabular-nums text-blue-700">
                          {row.coverageRate.toFixed(1)}%
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-800">
                          {row.specialTargetCount}／{row.specialVisitedCount}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-600">
                          {row.cutoffDate}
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
    </div>
  );
};
