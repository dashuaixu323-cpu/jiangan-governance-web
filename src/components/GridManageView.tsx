import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Edit3,
  Plus,
  Users,
  X,
} from 'lucide-react';
import {
  GridBindingRecord,
  GridRecord,
  HouseholdRecord,
  PendingGridBindingChange,
  PersonRecord,
  RoleDefinition,
  canManageGridOrHousehold,
} from '../data/platformData';
import { TransientNotice, useTransientNotice } from './TransientNotice';

interface GridManageViewProps {
  role: RoleDefinition;
  grids: GridRecord[];
  persons: PersonRecord[];
  bindings: GridBindingRecord[];
  pendingChanges: PendingGridBindingChange[];
  households: HouseholdRecord[];
  selectedGridCode?: string;
  onSelectGridCode: (gridCode: string) => void;
  onUpdateGrid: (updated: GridRecord) => void;
  onApplyBindingChange: (
    change: Omit<PendingGridBindingChange, 'changeId' | 'submittedAt' | 'status'>,
    immediate: boolean
  ) => void;
  onReviewPendingChange: (changeId: string, approved: boolean) => void;
  onViewHouseholds: (grid: GridRecord) => void;
  onOpenPersonDetail: (personId: string) => void;
}

export const GridManageView: React.FC<GridManageViewProps> = ({
  role,
  grids,
  persons,
  bindings,
  pendingChanges,
  households,
  selectedGridCode,
  onSelectGridCode,
  onUpdateGrid,
  onApplyBindingChange,
  onReviewPendingChange,
  onViewHouseholds,
  onOpenPersonDetail,
}) => {
  const [expandedStreets, setExpandedStreets] = useState<Record<string, boolean>>({});
  const [expandedCommunities, setExpandedCommunities] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useTransientNotice();

  const [editGridOpen, setEditGridOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBoundary, setEditBoundary] = useState('');
  const [editHouseholdCount, setEditHouseholdCount] = useState('');
  const [editGridError, setEditGridError] = useState<string | null>(null);

  const [bindModalOpen, setBindModalOpen] = useState(false);
  const [bindPersonId, setBindPersonId] = useState('');
  const [bindRole, setBindRole] = useState<'主责' | '协办'>('协办');
  const [bindError, setBindError] = useState<string | null>(null);

  const [adjustTarget, setAdjustTarget] = useState<GridBindingRecord | null>(null);
  const [adjustRole, setAdjustRole] = useState<'主责' | '协办'>('主责');

  const scopedGrids = useMemo(() => {
    return grids.filter((g) => {
      if (role.id === 'district_admin') return true;
      if (role.id === 'street_admin') return g.street === role.streetScope;
      if (role.id === 'community_secretary' || role.id === 'community_deputy') {
        return g.street === role.streetScope && g.community === role.communityScope;
      }
      if (role.id === 'committee_member' || role.id === 'grid_worker') {
        return (
          g.street === role.streetScope &&
          g.community === role.communityScope &&
          Boolean(role.authorizedGridCodes?.includes(g.gridCode))
        );
      }
      return false;
    });
  }, [grids, role]);

  const treeData = useMemo(() => {
    const streetMap = new Map<string, Map<string, GridRecord[]>>();
    scopedGrids.forEach((g) => {
      if (!streetMap.has(g.street)) {
        streetMap.set(g.street, new Map());
      }
      const commMap = streetMap.get(g.street)!;
      if (!commMap.has(g.community)) {
        commMap.set(g.community, []);
      }
      commMap.get(g.community)!.push(g);
    });
    return streetMap;
  }, [scopedGrids]);

  const activeGrid = useMemo(() => {
    if (selectedGridCode) {
      const found = scopedGrids.find((g) => g.gridCode === selectedGridCode);
      if (found) return found;
    }
    return scopedGrids[0];
  }, [scopedGrids, selectedGridCode]);

  useEffect(() => {
    if (activeGrid) {
      setExpandedStreets((prev) => ({ ...prev, [activeGrid.street]: true }));
      setExpandedCommunities((prev) => ({
        ...prev,
        [`${activeGrid.street}__${activeGrid.community}`]: true,
      }));
    }
  }, [activeGrid]);

  const gridBindings = useMemo(() => {
    if (!activeGrid) return [];
    return bindings
      .filter((b) => b.gridId === activeGrid.gridId)
      .sort((a, b) => {
        if (a.responsibilityRole === b.responsibilityRole) return 0;
        return a.responsibilityRole === '主责' ? -1 : 1;
      });
  }, [bindings, activeGrid]);

  const coveredAreas = useMemo(() => {
    if (!activeGrid) return [];
    const gridHouseholds = households.filter(
      (h) =>
        h.street === activeGrid.street &&
        h.community === activeGrid.community &&
        h.gridCode === activeGrid.gridCode
    );
    const map = new Map<string, Set<string>>();
    gridHouseholds.forEach((h) => {
      if (!map.has(h.neighborhood)) {
        map.set(h.neighborhood, new Set());
      }
      map.get(h.neighborhood)!.add(h.building);
    });
    return Array.from(map.entries()).map(([neighborhood, bldgs]) => ({
      neighborhood,
      buildings: Array.from(bldgs),
    }));
  }, [households, activeGrid]);

  const canMaintainCurrentGrid = activeGrid
    ? canManageGridOrHousehold(
        role,
        activeGrid.street,
        activeGrid.community,
        activeGrid.gridCode
      )
    : false;

  const isImmediateApprover =
    role.id === 'street_admin' || role.id === 'district_admin';

  const gridPendingChanges = useMemo(() => {
    if (!activeGrid) return [];
    return pendingChanges.filter(
      (c) => c.gridId === activeGrid.gridId && c.status === '待街道管理员审核'
    );
  }, [pendingChanges, activeGrid]);

  const selectablePersons = useMemo(() => {
    if (!activeGrid) return [];
    const boundIds = new Set(gridBindings.map((b) => b.personId));
    return persons.filter(
      (p) =>
        p.street === activeGrid.street &&
        !boundIds.has(p.personId)
    );
  }, [persons, gridBindings, activeGrid]);

  const canViewPersonDetail = (personId: string) => {
    if (role.id === 'grid_worker') {
      return personId === role.selfPersonId;
    }
    return true;
  };

  const openEditGrid = () => {
    if (!activeGrid) return;
    setEditName(activeGrid.name);
    setEditBoundary(activeGrid.boundary);
    setEditHouseholdCount(String(activeGrid.householdCount));
    setEditGridError(null);
    setEditGridOpen(true);
  };

  const handleSaveGrid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGrid) return;
    const countNum = Number(editHouseholdCount);
    if (!editName.trim() || !editBoundary.trim() || Number.isNaN(countNum) || countNum < 0) {
      setEditGridError('请填写完整且有效的网格名称、四至范围与户数');
      return;
    }
    onUpdateGrid({
      ...activeGrid,
      name: editName.trim(),
      boundary: editBoundary.trim(),
      householdCount: countNum,
    });
    setEditGridOpen(false);
    setFeedback(`已保存「${editName.trim()}」基础信息。`);
  };

  const openBindModal = () => {
    setBindPersonId(selectablePersons[0]?.personId ?? '');
    setBindRole('协办');
    setBindError(null);
    setBindModalOpen(true);
  };

  const handleSubmitBind = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGrid) return;
    if (!bindPersonId) {
      setBindError('请选择已建档人员');
      return;
    }
    const targetPerson = persons.find((p) => p.personId === bindPersonId);
    if (!targetPerson) return;

    onApplyBindingChange(
      {
        gridId: activeGrid.gridId,
        gridCode: activeGrid.gridCode,
        gridName: activeGrid.name,
        personId: targetPerson.personId,
        personName: targetPerson.name,
        actionType: '新增绑定',
        targetRole: bindRole,
        applicantRole: role.name,
      },
      isImmediateApprover
    );
    setBindModalOpen(false);
    setFeedback(
      isImmediateApprover
        ? `已将「${targetPerson.name}」绑定至「${activeGrid.name}」（${bindRole}），并同步至人员档案。`
        : `已提交「${targetPerson.name}」新增绑定申请，待街道管理员审核后生效。`
    );
  };

  const handleConfirmAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGrid || !adjustTarget) return;
    const person = persons.find((p) => p.personId === adjustTarget.personId);
    if (!person) return;

    if (
      adjustTarget.responsibilityRole === '主责' &&
      adjustRole === '协办' &&
      !gridBindings.some(
        (b) => b.bindingId !== adjustTarget.bindingId && b.responsibilityRole === '主责'
      )
    ) {
      setFeedback('一网格需保留一名主责网格员，请先指定其他人员为主责。');
      setAdjustTarget(null);
      return;
    }

    onApplyBindingChange(
      {
        gridId: activeGrid.gridId,
        gridCode: activeGrid.gridCode,
        gridName: activeGrid.name,
        personId: person.personId,
        personName: person.name,
        actionType: '调整绑定',
        targetRole: adjustRole,
        applicantRole: role.name,
      },
      isImmediateApprover
    );
    setAdjustTarget(null);
    setFeedback(
      isImmediateApprover
        ? `已调整「${person.name}」在本网格角色为「${adjustRole}」，并同步至人员档案。`
        : `已提交「${person.name}」绑定调整申请，待街道管理员审核后生效。`
    );
  };

  const handleUnbind = (binding: GridBindingRecord) => {
    if (!activeGrid) return;
    const person = persons.find((p) => p.personId === binding.personId);
    if (!person) return;

    if (binding.responsibilityRole === '主责') {
      setFeedback('主责网格员不可直接解除绑定，请先指定新的主责人后再调整。');
      return;
    }

    onApplyBindingChange(
      {
        gridId: activeGrid.gridId,
        gridCode: activeGrid.gridCode,
        gridName: activeGrid.name,
        personId: person.personId,
        personName: person.name,
        actionType: '解除绑定',
        applicantRole: role.name,
      },
      isImmediateApprover
    );
    setFeedback(
      isImmediateApprover
        ? `已解除「${person.name}」与「${activeGrid.name}」的绑定关系。`
        : `已提交「${person.name}」解除绑定申请，待街道管理员审核后生效。`
    );
  };

  return (
    <div className="space-y-5">
      <TransientNotice message={feedback} onClose={() => setFeedback(null)} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-lg border border-slate-200 bg-white lg:col-span-4">
          <div className="border-b border-slate-100 px-4 py-3">
            <h3 className="text-sm font-semibold text-slate-900">网格树</h3>
          </div>
          <div className="p-3 text-xs">
            {Array.from(treeData.entries()).map(([street, commMap]) => {
              const streetOpen = expandedStreets[street] ?? true;
              return (
                <div key={street} className="mb-1">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedStreets((prev) => ({
                        ...prev,
                        [street]: !streetOpen,
                      }))
                    }
                    className="flex w-full items-center gap-1.5 rounded px-2 py-1.5 font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    {streetOpen ? (
                      <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                    )}
                    <span>{street}</span>
                  </button>

                  {streetOpen && (
                    <div className="ml-3 space-y-1 border-l border-slate-100 pl-2">
                      {Array.from(commMap.entries()).map(([community, gridList]) => {
                        const commKey = `${street}__${community}`;
                        const commOpen = expandedCommunities[commKey] ?? true;
                        return (
                          <div key={commKey}>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedCommunities((prev) => ({
                                  ...prev,
                                  [commKey]: !commOpen,
                                }))
                              }
                              className="flex w-full items-center gap-1.5 rounded px-2 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
                            >
                              {commOpen ? (
                                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                              ) : (
                                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                              )}
                              <span>{community}</span>
                            </button>

                            {commOpen && (
                              <div className="ml-4 space-y-0.5 py-0.5">
                                {gridList.map((g) => {
                                  const isSelected = activeGrid?.gridId === g.gridId;
                                  return (
                                    <button
                                      key={g.gridId}
                                      type="button"
                                      onClick={() => onSelectGridCode(g.gridCode)}
                                      className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left transition-colors ${
                                        isSelected
                                          ? 'bg-blue-50 font-semibold text-blue-800'
                                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                      }`}
                                    >
                                      <span>{g.name}</span>
                                      <span className="font-mono text-[11px] tabular-nums text-slate-400">
                                        {g.householdCount}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-8">
          {activeGrid ? (
            <>
              <section className="rounded-lg border border-slate-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
                  <div>
                    <span className="text-xs text-slate-500">
                      {activeGrid.street} · {activeGrid.community}
                    </span>
                    <h3 className="text-base font-semibold text-slate-900">
                      {activeGrid.name}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewHouseholds(activeGrid)}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#1D4ED8] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                    >
                      <Users className="h-3.5 w-3.5" />
                      <span>查看住户</span>
                    </button>
                    {canMaintainCurrentGrid && (
                      <button
                        type="button"
                        onClick={openEditGrid}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>编辑网格</span>
                      </button>
                    )}
                  </div>
                </div>

                <dl className="grid grid-cols-1 gap-x-6 gap-y-4 px-5 py-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-slate-500">网格编号</dt>
                    <dd className="mt-1 font-mono font-medium text-slate-900">
                      {activeGrid.gridCode}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">名称</dt>
                    <dd className="mt-1 font-medium text-slate-900">
                      {activeGrid.name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">户数</dt>
                    <dd className="mt-1 font-mono font-semibold tabular-nums text-slate-900">
                      {activeGrid.householdCount}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">主责网格员</dt>
                    <dd className="mt-1 font-medium text-slate-900">
                      {activeGrid.primaryWorkerName}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-slate-500">四至范围</dt>
                    <dd className="mt-1 text-slate-800">{activeGrid.boundary}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-slate-500">覆盖小区与楼栋</dt>
                    <dd className="mt-1 text-slate-800">
                      {coveredAreas.length > 0
                        ? coveredAreas
                            .map((a) => `${a.neighborhood}（${a.buildings.join('、')}）`)
                            .join('；')
                        : '—'}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-lg border border-slate-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
                  <h3 className="text-sm font-semibold text-slate-900">
                    已绑定人员
                  </h3>
                  {canMaintainCurrentGrid && (
                    <button
                      type="button"
                      onClick={openBindModal}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:border-blue-400 hover:text-blue-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>新增绑定</span>
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th className="whitespace-nowrap px-4 py-2.5 font-medium">姓名</th>
                        <th className="whitespace-nowrap px-4 py-2.5 font-medium">岗位类别</th>
                        <th className="whitespace-nowrap px-4 py-2.5 font-medium">所属社区</th>
                        <th className="whitespace-nowrap px-4 py-2.5 font-medium">责任分工</th>
                        {canMaintainCurrentGrid && (
                          <th className="whitespace-nowrap px-4 py-2.5 font-medium">操作</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {gridBindings.length === 0 ? (
                        <tr>
                          <td
                            colSpan={canMaintainCurrentGrid ? 5 : 4}
                            className="px-4 py-6 text-center text-slate-500"
                          >
                            暂无已绑定人员
                          </td>
                        </tr>
                      ) : (
                        gridBindings.map((b) => {
                          const person = persons.find((p) => p.personId === b.personId);
                          if (!person) return null;
                          return (
                            <tr key={b.bindingId} className="hover:bg-slate-50/70">
                              <td className="whitespace-nowrap px-4 py-3 font-medium">
                                {canViewPersonDetail(person.personId) ? (
                                  <button
                                    type="button"
                                    onClick={() => onOpenPersonDetail(person.personId)}
                                    className="text-blue-700 underline-offset-2 hover:underline"
                                  >
                                    {person.name}
                                  </button>
                                ) : (
                                  <span className="text-slate-900">{person.name}</span>
                                )}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                                {person.postCategory}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                                {person.community}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3">
                                <span
                                  className={
                                    b.responsibilityRole === '主责'
                                      ? 'font-semibold text-blue-700'
                                      : 'text-slate-700'
                                  }
                                >
                                  {b.responsibilityRole}
                                </span>
                              </td>
                              {canMaintainCurrentGrid && (
                                <td className="whitespace-nowrap px-4 py-3">
                                  <div className="flex items-center gap-3">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAdjustTarget(b);
                                        setAdjustRole(b.responsibilityRole);
                                      }}
                                      className="text-blue-700 hover:underline"
                                    >
                                      调整绑定
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleUnbind(b)}
                                      className="text-red-600 hover:underline"
                                    >
                                      解除绑定
                                    </button>
                                  </div>
                                </td>
                              )}
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {gridPendingChanges.length > 0 && (
                  <div className="border-t border-slate-200 bg-slate-50/80 px-5 py-3.5">
                    <div className="mb-2 text-xs font-semibold text-slate-800">
                      待审核绑定变更
                    </div>
                    <div className="space-y-2">
                      {gridPendingChanges.map((item) => (
                        <div
                          key={item.changeId}
                          className="flex flex-wrap items-center justify-between gap-3 rounded border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                        >
                          <div className="text-slate-700">
                            <span className="font-medium text-slate-900">
                              {item.actionType}
                            </span>
                            <span className="mx-1.5 text-slate-300">·</span>
                            <span>{item.personName}</span>
                            {item.targetRole && (
                              <>
                                <span className="mx-1.5 text-slate-300">·</span>
                                <span>{item.targetRole}</span>
                              </>
                            )}
                            <span className="mx-1.5 text-slate-300">·</span>
                            <span className="text-slate-500">
                              申请人：{item.applicantRole}
                            </span>
                          </div>

                          {role.id === 'street_admin' ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onReviewPendingChange(item.changeId, true);
                                  setFeedback(`已审核通过「${item.personName}」的绑定变更，并同步至人员档案。`);
                                }}
                                className="inline-flex items-center gap-1 rounded bg-[#1D4ED8] px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-800"
                              >
                                <Check className="h-3 w-3" />
                                <span>通过</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onReviewPendingChange(item.changeId, false);
                                  setFeedback(`已驳回「${item.personName}」的绑定变更申请。`);
                                }}
                                className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                驳回
                              </button>
                            </div>
                          ) : (
                            <span className="font-medium text-amber-700">
                              {item.status}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
              当前范围内暂无可查看网格
            </div>
          )}
        </div>
      </div>

      {editGridOpen && activeGrid && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="text-base font-semibold text-slate-900">编辑网格</h3>
              <button
                type="button"
                onClick={() => setEditGridOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
                aria-label="关闭弹窗"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveGrid} className="space-y-4 px-5 py-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700">名称</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700">户数</label>
                <input
                  type="number"
                  min={0}
                  value={editHouseholdCount}
                  onChange={(e) => setEditHouseholdCount(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700">四至范围</label>
                <textarea
                  rows={2}
                  value={editBoundary}
                  onChange={(e) => setEditBoundary(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              {editGridError && (
                <p className="text-xs text-red-600">{editGridError}</p>
              )}
              <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                <button
                  type="button"
                  onClick={() => setEditGridOpen(false)}
                  className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                >
                  保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {bindModalOpen && activeGrid && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="text-base font-semibold text-slate-900">新增绑定</h3>
              <button
                type="button"
                onClick={() => setBindModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
                aria-label="关闭弹窗"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitBind} className="space-y-4 px-5 py-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700">
                  选择已建档人员
                </label>
                <select
                  value={bindPersonId}
                  onChange={(e) => setBindPersonId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {selectablePersons.length === 0 ? (
                    <option value="">暂无可选人员</option>
                  ) : (
                    selectablePersons.map((p) => (
                      <option key={p.personId} value={p.personId}>
                        {p.name} · {p.postCategory} · {p.community}
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700">
                  网格责任分工
                </label>
                <div className="mt-1.5 flex items-center gap-4">
                  <label className="inline-flex items-center gap-1.5 text-sm">
                    <input
                      type="radio"
                      name="bindRole"
                      checked={bindRole === '主责'}
                      onChange={() => setBindRole('主责')}
                    />
                    <span>主责</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-sm">
                    <input
                      type="radio"
                      name="bindRole"
                      checked={bindRole === '协办'}
                      onChange={() => setBindRole('协办')}
                    />
                    <span>协办</span>
                  </label>
                </div>
              </div>
              {bindError && <p className="text-xs text-red-600">{bindError}</p>}
              <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                <button
                  type="button"
                  onClick={() => setBindModalOpen(false)}
                  className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                >
                  确认
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {adjustTarget && activeGrid && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-sm rounded-lg border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="text-base font-semibold text-slate-900">调整绑定</h3>
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
                aria-label="关闭弹窗"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmAdjust} className="space-y-4 px-5 py-4 text-xs">
              <div>
                <span className="text-slate-500">人员：</span>
                <span className="font-semibold text-slate-900">
                  {persons.find((p) => p.personId === adjustTarget.personId)?.name}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <label className="inline-flex items-center gap-1.5 text-sm">
                  <input
                    type="radio"
                    name="adjustRole"
                    checked={adjustRole === '主责'}
                    onChange={() => setAdjustRole('主责')}
                  />
                  <span>主责</span>
                </label>
                <label className="inline-flex items-center gap-1.5 text-sm">
                  <input
                    type="radio"
                    name="adjustRole"
                    checked={adjustRole === '协办'}
                    onChange={() => setAdjustRole('协办')}
                  />
                  <span>协办</span>
                </label>
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                <button
                  type="button"
                  onClick={() => setAdjustTarget(null)}
                  className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                >
                  保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
