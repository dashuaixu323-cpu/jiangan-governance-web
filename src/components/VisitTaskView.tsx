import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Plus,
  Send,
  X,
} from 'lucide-react';
import {
  GridRecord,
  HouseholdRecord,
  PersonRecord,
  RoleDefinition,
  VisitRecord,
  VisitTask,
  VisitTaskHouseholdItem,
  canCreateVisitTask,
  canDispatchVisitTask,
  isVisitTaskInRoleScope,
  maskPersonNameDisplay,
} from '../data/platformData';
import { TransientNotice, useTransientNotice } from './TransientNotice';

interface VisitTaskViewProps {
  role: RoleDefinition;
  tasks: VisitTask[];
  grids: GridRecord[];
  persons: PersonRecord[];
  households: HouseholdRecord[];
  visitRecords: VisitRecord[];
  selectedTaskId?: string;
  initialFilterMode?: '待走访' | '待补访' | '未覆盖住户';
  initialGridCode?: string;
  onSelectTaskId: (taskId?: string) => void;
  onCreateTasks: (newTasks: VisitTask[]) => void;
  onDispatchTask: (taskId: string, confirmedBy: string) => void;
  onOpenHouseholdDetail: (household: HouseholdRecord) => void;
  onOpenVisitRecord: (visitId: string) => void;
}

export const VisitTaskView: React.FC<VisitTaskViewProps> = ({
  role,
  tasks,
  grids,
  persons,
  households,
  visitRecords,
  selectedTaskId,
  initialGridCode,
  onSelectTaskId,
  onCreateTasks,
  onDispatchTask,
  onOpenHouseholdDetail,
  onOpenVisitRecord,
}) => {
  const [streetFilter, setStreetFilter] = useState('');
  const [communityFilter, setCommunityFilter] = useState('');
  const [gridFilter, setGridFilter] = useState(initialGridCode ?? '');
  const [cycleFilter, setCycleFilter] = useState('');
  const [feedback, setFeedback] = useTransientNotice();

  const [inspectingItem, setInspectingItem] = useState<{
    item: VisitTaskHouseholdItem;
    household: HouseholdRecord;
    lastVisit?: VisitRecord;
  } | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [createStep, setCreateStep] = useState<1 | 2>(1);
  const [formTaskName, setFormTaskName] = useState('');
  const [formStartDate, setFormStartDate] = useState('2026-07-01');
  const [formEndDate, setFormEndDate] = useState('2026-12-31');
  const [formStreet, setFormStreet] = useState(role.streetScope ?? '××街道');
  const [formCommunity, setFormCommunity] = useState(role.communityScope ?? '');
  const [formGridCode, setFormGridCode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (initialGridCode !== undefined) {
      setGridFilter(initialGridCode);
    }
  }, [initialGridCode]);

  const scopedTasks = useMemo(() => {
    return tasks.filter((t) => isVisitTaskInRoleScope(role, t));
  }, [tasks, role]);

  const streetOptions = useMemo(() => {
    return Array.from(new Set(scopedTasks.map((t) => t.street)));
  }, [scopedTasks]);

  const communityOptions = useMemo(() => {
    return Array.from(
      new Set(
        scopedTasks
          .filter((t) => !streetFilter || t.street === streetFilter)
          .map((t) => t.community)
      )
    );
  }, [scopedTasks, streetFilter]);

  const gridOptions = useMemo(() => {
    return Array.from(
      new Set(
        scopedTasks
          .filter(
            (t) =>
              (!streetFilter || t.street === streetFilter) &&
              (!communityFilter || t.community === communityFilter)
          )
          .map((t) => t.gridCode)
      )
    );
  }, [scopedTasks, streetFilter, communityFilter]);

  const cycleOptions = useMemo(() => {
    return Array.from(
      new Set(scopedTasks.map((t) => `${t.startDate} 至 ${t.endDate}`))
    );
  }, [scopedTasks]);

  const filteredTasks = useMemo(() => {
    return scopedTasks.filter((t) => {
      if (streetFilter && t.street !== streetFilter) return false;
      if (communityFilter && t.community !== communityFilter) return false;
      if (gridFilter && t.gridCode !== gridFilter) return false;
      if (cycleFilter && `${t.startDate} 至 ${t.endDate}` !== cycleFilter) {
        return false;
      }
      return true;
    });
  }, [scopedTasks, streetFilter, communityFilter, gridFilter, cycleFilter]);

  const getDynamicVisitedCount = (task: VisitTask): number => {
    const extraConfirmedHouseIds = new Set<string>();
    const baseCoveredInSample = new Set(['H001']);
    visitRecords.forEach((vr) => {
      if (
        vr.gridCode === task.gridCode &&
        vr.visitStatus === '已确认' &&
        vr.residentConfirmType !== '未见面' &&
        !vr.isInvalidated &&
        !baseCoveredInSample.has(vr.houseId)
      ) {
        extraConfirmedHouseIds.add(vr.houseId);
      }
    });
    return task.baseVisitedHouseholds + extraConfirmedHouseIds.size;
  };

  const activeTask = useMemo(() => {
    if (!selectedTaskId) return undefined;
    return scopedTasks.find((t) => t.taskId === selectedTaskId);
  }, [scopedTasks, selectedTaskId]);

  const authorizedGridsForCreate = useMemo(() => {
    return grids.filter((g) => {
      if (role.id === 'district_admin') return true;
      if (role.id === 'street_admin') return g.street === role.streetScope;
      if (role.id === 'community_secretary') {
        return (
          g.street === role.streetScope && g.community === role.communityScope
        );
      }
      return false;
    });
  }, [grids, role]);

  const previewTargetGrids = useMemo(() => {
    return authorizedGridsForCreate.filter((g) => {
      if (formStreet && g.street !== formStreet) return false;
      if (formCommunity && g.community !== formCommunity) return false;
      if (formGridCode && g.gridCode !== formGridCode) return false;
      return true;
    });
  }, [authorizedGridsForCreate, formStreet, formCommunity, formGridCode]);

  const openCreateModal = () => {
    const firstGrid = authorizedGridsForCreate[0];
    setCreateStep(1);
    setFormTaskName('');
    setFormStartDate('2026-07-01');
    setFormEndDate('2026-12-31');
    setFormStreet(role.streetScope ?? firstGrid?.street ?? '');
    setFormCommunity(role.communityScope ?? '');
    setFormGridCode('');
    setFormError(null);
    setCreateOpen(true);
  };

  const handleGoPreview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTaskName.trim()) {
      setFormError('请填写任务名称');
      return;
    }
    if (!formStartDate || !formEndDate) {
      setFormError('请选择任务起止日期');
      return;
    }
    if (formStartDate > formEndDate) {
      setFormError('要求完成日期不能早于任务起始日期');
      return;
    }
    if (previewTargetGrids.length === 0) {
      setFormError('当前生效范围内暂无可用网格');
      return;
    }
    setFormError(null);
    setCreateStep(2);
  };

  const handleConfirmCreateTasks = (directDispatch: boolean) => {
    const newTasks: VisitTask[] = previewTargetGrids.map((g, index) => {
      const worker = persons.find(
        (p) => p.name === g.primaryWorkerName && p.contactGrid === g.gridCode
      );
      const gridHouses = households.filter((h) => h.gridCode === g.gridCode);
      const householdItems: VisitTaskHouseholdItem[] = gridHouses.map((h) => ({
        houseId: h.houseId,
        taskState: '待走访',
      }));
      return {
        taskId: `T-${Date.now()}-${index}`,
        taskName: formTaskName.trim(),
        street: g.street,
        community: g.community,
        gridCode: g.gridCode,
        primaryWorkerId: worker?.personId ?? 'P001',
        primaryWorkerName: g.primaryWorkerName,
        startDate: formStartDate,
        endDate: formEndDate,
        targetHouseholds:
          g.householdCount > 0 ? g.householdCount : gridHouses.length,
        baseVisitedHouseholds: 0,
        dispatchStatus: directDispatch ? '已下发' : '待下发',
        createdByRole: role.name,
        confirmedBy: directDispatch ? '赵××' : undefined,
        confirmedAt: directDispatch
          ? new Date().toISOString().slice(0, 10)
          : undefined,
        householdItems,
      };
    });
    onCreateTasks(newTasks);
    setCreateOpen(false);
    setFeedback(
      directDispatch
        ? `已核对任务量并下发 ${newTasks.length} 个网格任务至网格员小程序。`
        : `已生成 ${newTasks.length} 个网格任务预览，等待社区书记核对确认后下发。`
    );
  };

  if (activeTask) {
    const householdMap = new Map<string, HouseholdRecord>(
      households.map((h) => [h.houseId, h])
    );

    const resolvedItems: Array<{
      item: VisitTaskHouseholdItem;
      household: HouseholdRecord;
      lastVisit?: VisitRecord;
    }> = activeTask.householdItems.flatMap((item) => {
      const house = householdMap.get(item.houseId);
      if (!house) return [];
      const relatedVisits = visitRecords
        .filter((vr) => vr.houseId === item.houseId)
        .sort((a, b) => b.visitDate.localeCompare(a.visitDate));
      const latestVisit: VisitRecord | undefined = relatedVisits[0];
      const hasConfirmedEffective = relatedVisits.some(
        (vr) =>
          vr.visitStatus === '已确认' &&
          vr.residentConfirmType !== '未见面' &&
          !vr.isInvalidated
      );

      let computedState: '待走访' | '待补访' | '已走访' = item.taskState;
      if (hasConfirmedEffective) {
        computedState = '已走访';
      } else if (
        latestVisit?.residentConfirmType === '未见面' ||
        item.taskState === '待补访'
      ) {
        computedState = '待补访';
      } else {
        computedState = '待走访';
      }

      const resolvedItem: VisitTaskHouseholdItem = {
        ...item,
        taskState: computedState,
        lastVisitDate: latestVisit?.visitDate ?? item.lastVisitDate,
        lastVisitId: latestVisit?.visitId ?? item.lastVisitId,
        unvisitedReason: latestVisit?.unmetReason ?? item.unvisitedReason,
        unmetReasonDetail: latestVisit?.unmetDetail ?? item.unmetReasonDetail,
      };

      return [
        {
          item: resolvedItem,
          household: house,
          lastVisit: latestVisit,
        },
      ];
    });

    const pendingVisitList = resolvedItems.filter(
      (r) => r.item.taskState === '待走访'
    );
    const revisitList = resolvedItems.filter(
      (r) => r.item.taskState === '待补访'
    );
    const currentList = resolvedItems;

    const visitedCount = getDynamicVisitedCount(activeTask);
    const canDispatchThis =
      activeTask.dispatchStatus === '待下发' && canDispatchVisitTask(role.id);

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => {
                setInspectingItem(null);
                onSelectTaskId(undefined);
              }}
              className="mt-0.5 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>返回列表</span>
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>
                  {activeTask.street} · {activeTask.community} ·{' '}
                  {activeTask.gridCode}网格
                </span>
                <span className="text-slate-300">·</span>
                <span>主责网格员：{activeTask.primaryWorkerName}</span>
                <span className="text-slate-300">·</span>
                <span className="font-mono tabular-nums">
                  {activeTask.startDate} 至 {activeTask.endDate}
                </span>
                <span className="text-slate-300">·</span>
                <span
                  className={
                    activeTask.dispatchStatus === '已下发'
                      ? 'font-medium text-emerald-700'
                      : 'font-medium text-amber-700'
                  }
                >
                  {activeTask.dispatchStatus}
                </span>
              </div>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                {activeTask.taskName}
              </h2>
            </div>
          </div>

          {canDispatchThis && (
            <button
              type="button"
              onClick={() => {
                onDispatchTask(activeTask.taskId, '赵××');
                setFeedback(
                  `已核对「${activeTask.gridCode}网格」任务量并确认下发。`
                );
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              <Send className="h-3.5 w-3.5" />
              <span>核对任务量并确认下发</span>
            </button>
          )}
        </div>

        <TransientNotice message={feedback} onClose={() => setFeedback(null)} />

        <div className="grid grid-cols-2 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="px-5 py-4">
            <div className="text-xs text-slate-500">已走访户数</div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-semibold tabular-nums text-blue-700">
                {visitedCount}
              </span>
              <span className="text-xs text-slate-500">户</span>
            </div>
          </div>
          <div className="px-5 py-4">
            <div className="text-xs text-slate-500">应走访户数</div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
                {activeTask.targetHouseholds}
              </span>
              <span className="text-xs text-slate-500">户</span>
            </div>
          </div>
          <div className="px-5 py-4">
            <div className="text-xs text-slate-500">待走访（清单样例）</div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
                {pendingVisitList.length}
              </span>
              <span className="text-xs text-slate-500">户</span>
            </div>
          </div>
          <div className="px-5 py-4">
            <div className="text-xs text-slate-500">待补访（上次未见面）</div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-semibold tabular-nums text-amber-700">
                {revisitList.length}
              </span>
              <span className="text-xs text-slate-500">户</span>
            </div>
          </div>
        </div>

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">
              任务户清单
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    住户编号
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">户主</th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    房屋坐落
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    户类别
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    重点人群标识
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    上次走访日期
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    任务状态
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    未走访原因
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentList.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-8 text-center text-slate-500"
                    >
                      暂无符合条件的任务住户
                    </td>
                  </tr>
                ) : (
                  currentList.map(({ item, household, lastVisit }) => (
                    <tr key={household.houseId} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-800">
                        {household.houseCode}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                        {maskPersonNameDisplay(household.householderName)}
                      </td>
                      <td className="px-4 py-3 text-slate-800">
                        {household.address}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {household.houseCategory}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {household.specialTags.length > 0
                          ? household.specialTags.join('、')
                          : '无'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-600">
                        {item.lastVisitDate ?? '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={
                            item.taskState === '待补访'
                              ? 'font-medium text-amber-700'
                              : item.taskState === '已走访'
                                ? 'font-medium text-emerald-700'
                                : 'text-slate-700'
                          }
                        >
                          {item.taskState}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {item.taskState === '已走访'
                          ? '—'
                          : item.unvisitedReason ?? '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-3">
                          {item.taskState === '待补访' && (
                            <button
                              type="button"
                              onClick={() =>
                                setInspectingItem({
                                  item,
                                  household,
                                  lastVisit,
                                })
                              }
                              className="font-medium text-amber-700 hover:underline"
                            >
                              上次未见面记录
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onOpenHouseholdDetail(household)}
                            className="font-medium text-blue-700 hover:underline"
                          >
                            住户详情
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {inspectingItem && (
          <div className="rounded-lg border border-amber-200 bg-white">
            <div className="flex items-center justify-between border-b border-amber-100 bg-amber-50/50 px-5 py-3.5">
              <h3 className="text-sm font-semibold text-slate-900">
                待补访住户上次走访记录 · {inspectingItem.household.address}
              </h3>
              <button
                type="button"
                onClick={() => setInspectingItem(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
                aria-label="关闭记录面板"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 px-5 py-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-slate-500">住户编号 / 户主</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  <span className="font-mono">
                    {inspectingItem.household.houseCode}
                  </span>{' '}
                  · {maskPersonNameDisplay(inspectingItem.household.householderName)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">上次走访编号</dt>
                <dd className="mt-1 font-mono text-slate-900">
                  {inspectingItem.lastVisit?.visitCode ?? '—'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">上次走访日期 / 方式</dt>
                <dd className="mt-1 text-slate-900">
                  <span className="font-mono tabular-nums">
                    {inspectingItem.item.lastVisitDate ?? '—'}
                  </span>
                  {inspectingItem.lastVisit
                    ? ` · ${inspectingItem.lastVisit.visitWay}`
                    : ''}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">未见面原因</dt>
                <dd className="mt-1 font-medium text-amber-700">
                  {inspectingItem.item.unvisitedReason ?? '外出未归'}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-slate-500">上次走访情况</dt>
                <dd className="mt-1 text-slate-900">
                  {inspectingItem.item.unmetReasonDetail ??
                    inspectingItem.lastVisit?.summary ??
                    '—'}
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 px-5 py-3">
              {inspectingItem.lastVisit && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenVisitRecord(inspectingItem.lastVisit!.visitId)
                  }
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <span>查看上次走访台账</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenHouseholdDetail(inspectingItem.household)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#1D4ED8] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
              >
                <span>打开住户详情</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {canCreateVisitTask(role.id) && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>新建任务</span>
          </button>
        </div>
      )}

      <TransientNotice message={feedback} onClose={() => setFeedback(null)} />

      <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <select
          value={streetFilter}
          onChange={(e) => {
            setStreetFilter(e.target.value);
            setCommunityFilter('');
            setGridFilter('');
          }}
          aria-label="所属街道"
          className="rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-700"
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
          onChange={(e) => {
            setCommunityFilter(e.target.value);
            setGridFilter('');
          }}
          aria-label="所属社区"
          className="rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-700"
        >
          <option value="">全部社区</option>
          {communityOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={gridFilter}
          onChange={(e) => setGridFilter(e.target.value)}
          aria-label="所属网格"
          className="rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-700"
        >
          <option value="">全部网格</option>
          {gridOptions.map((g) => (
            <option key={g} value={g}>
              {g}网格
            </option>
          ))}
        </select>

        <select
          value={cycleFilter}
          onChange={(e) => setCycleFilter(e.target.value)}
          aria-label="任务周期"
          className="rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-700"
        >
          <option value="">全部任务周期</option>
          {cycleOptions.map((cycle) => (
            <option key={cycle} value={cycle}>
              {cycle}
            </option>
          ))}
        </select>

        <div className="flex items-center justify-end">
          {(streetFilter || communityFilter || gridFilter || cycleFilter) && (
            <button
              type="button"
              onClick={() => {
                setStreetFilter('');
                setCommunityFilter('');
                setGridFilter('');
                setCycleFilter('');
              }}
              className="whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
            >
              重置筛选
            </button>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  任务名称
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  所属网格
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  主责网格员
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  任务起始日期
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  要求完成日期
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  应走访户数
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  已走访户数
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    暂无符合条件的走访任务
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task) => {
                  const visitedCount = getDynamicVisitedCount(task);
                  const canDispatchThis =
                    task.dispatchStatus === '待下发' &&
                    canDispatchVisitTask(role.id);
                  return (
                    <tr key={task.taskId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => {
                            setInspectingItem(null);
                            onSelectTaskId(task.taskId);
                          }}
                          className="text-left font-medium text-blue-700 underline-offset-2 hover:underline"
                        >
                          {task.taskName}
                        </button>
                        {task.dispatchStatus === '待下发' && (
                          <span className="ml-2 text-amber-700">待下发</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-800">
                        {task.street} · {task.community} · {task.gridCode}网格
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-800">
                        {task.primaryWorkerName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-700">
                        {task.startDate}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-700">
                        {task.endDate}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-900">
                        {task.targetHouseholds}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono font-medium tabular-nums text-blue-700">
                        {visitedCount}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setInspectingItem(null);
                              onSelectTaskId(task.taskId);
                            }}
                            className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-blue-700"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>查看清单</span>
                          </button>
                          {canDispatchThis && (
                            <button
                              type="button"
                              onClick={() => {
                                onDispatchTask(task.taskId, '赵××');
                                setFeedback(
                                  `已核对「${task.gridCode}网格」任务量并确认下发。`
                                );
                              }}
                              className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>确认下发</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-lg border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="text-base font-semibold text-slate-900">
                {createStep === 1
                  ? '新建走访任务'
                  : canDispatchVisitTask(role.id)
                    ? '预览任务量并确认下发'
                    : '预览任务量并提交核对'}
              </h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
                aria-label="关闭弹窗"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {createStep === 1 ? (
              <form
                onSubmit={handleGoPreview}
                className="flex-1 space-y-4 overflow-y-auto px-5 py-4"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    任务名称 <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formTaskName}
                    onChange={(e) => setFormTaskName(e.target.value)}
                    placeholder="如：2026年下半年住户走访全覆盖"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      任务起始日期 <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="date"
                      value={formStartDate}
                      onChange={(e) => setFormStartDate(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      要求完成日期 <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="date"
                      value={formEndDate}
                      onChange={(e) => setFormEndDate(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      生效街道
                    </label>
                    <select
                      value={formStreet}
                      onChange={(e) => {
                        setFormStreet(e.target.value);
                        setFormCommunity('');
                        setFormGridCode('');
                      }}
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
                    >
                      {Array.from(
                        new Set(authorizedGridsForCreate.map((g) => g.street))
                      ).map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      生效社区
                    </label>
                    <select
                      value={formCommunity}
                      onChange={(e) => {
                        setFormCommunity(e.target.value);
                        setFormGridCode('');
                      }}
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
                    >
                      <option value="">全部社区</option>
                      {Array.from(
                        new Set(
                          authorizedGridsForCreate
                            .filter((g) => !formStreet || g.street === formStreet)
                            .map((g) => g.community)
                        )
                      ).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      生效网格
                    </label>
                    <select
                      value={formGridCode}
                      onChange={(e) => setFormGridCode(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
                    >
                      <option value="">全部网格</option>
                      {authorizedGridsForCreate
                        .filter(
                          (g) =>
                            (!formStreet || g.street === formStreet) &&
                            (!formCommunity || g.community === formCommunity)
                        )
                        .map((g) => (
                          <option key={g.gridId} value={g.gridCode}>
                            {g.name}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                {formError && (
                  <p className="text-xs text-red-600">{formError}</p>
                )}

                <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                  <button
                    type="button"
                    onClick={() => setCreateOpen(false)}
                    className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="rounded-md bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                  >
                    生成网格任务预览
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
                <div className="grid grid-cols-1 gap-3 rounded-md border border-slate-200 bg-slate-50/60 p-3 text-xs sm:grid-cols-3">
                  <div>
                    <span className="text-slate-500">任务名称：</span>
                    <span className="font-medium text-slate-900">
                      {formTaskName}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">任务周期：</span>
                    <span className="font-mono tabular-nums text-slate-900">
                      {formStartDate} 至 {formEndDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">覆盖网格数：</span>
                    <span className="font-mono font-semibold tabular-nums text-blue-700">
                      {previewTargetGrids.length}
                    </span>
                  </div>
                </div>

                <div className="overflow-hidden rounded-md border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-3 py-2.5 font-medium">街道</th>
                        <th className="px-3 py-2.5 font-medium">社区</th>
                        <th className="px-3 py-2.5 font-medium">网格</th>
                        <th className="px-3 py-2.5 font-medium">主责网格员</th>
                        <th className="px-3 py-2.5 font-medium">应走访户数</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {previewTargetGrids.map((g) => (
                        <tr key={g.gridId}>
                          <td className="px-3 py-2.5 text-slate-800">
                            {g.street}
                          </td>
                          <td className="px-3 py-2.5 text-slate-800">
                            {g.community}
                          </td>
                          <td className="px-3 py-2.5 text-slate-900">
                            {g.name}
                          </td>
                          <td className="px-3 py-2.5 font-medium text-slate-900">
                            {g.primaryWorkerName}
                          </td>
                          <td className="px-3 py-2.5 font-mono tabular-nums text-slate-900">
                            {g.householdCount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-4">
                  <button
                    type="button"
                    onClick={() => setCreateStep(1)}
                    className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700"
                  >
                    上一步
                  </button>
                  <div className="flex flex-wrap gap-2">
                    {canDispatchVisitTask(role.id) ? (
                      <button
                        type="button"
                        onClick={() => handleConfirmCreateTasks(true)}
                        className="rounded-md bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                      >
                        核对任务量并确认下发
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleConfirmCreateTasks(false)}
                        className="rounded-md bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                      >
                        提交社区书记核对
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
