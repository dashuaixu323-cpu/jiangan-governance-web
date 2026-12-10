import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import {
  GridRecord,
  PersonRecord,
  RoleDefinition,
  VisitGeoPoint,
  VisitRecord,
  isVisitRecordInRoleScope,
  maskPersonNameDisplay,
} from '../data/platformData';

interface VisitTrackViewProps {
  role: RoleDefinition;
  visitRecords: VisitRecord[];
  grids: GridRecord[];
  persons: PersonRecord[];
  onOpenVisitRecord: (visitId: string) => void;
}

interface TrackPointNode {
  nodeId: string;
  seq: number;
  pointType: '开始定位' | '结束定位';
  point: VisitGeoPoint;
  visit: VisitRecord;
}

export const VisitTrackView: React.FC<VisitTrackViewProps> = ({
  role,
  visitRecords,
  grids,
  persons,
  onOpenVisitRecord,
}) => {
  const scopedRecords = useMemo(() => {
    return visitRecords.filter(
      (r) => isVisitRecordInRoleScope(role, r) && (r.startPoint || r.endPoint)
    );
  }, [visitRecords, role]);

  const [selectedStreet, setSelectedStreet] = useState(
    role.streetScope ?? '××街道'
  );
  const [selectedCommunity, setSelectedCommunity] = useState(
    role.communityScope ?? '××社区'
  );
  const [selectedGridCode, setSelectedGridCode] = useState('××××');
  const [selectedWorkerId, setSelectedWorkerId] = useState(
    role.selfPersonId ?? 'P001'
  );
  const [selectedDate, setSelectedDate] = useState('2026-12-05');
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);

  const streetOptions = useMemo(() => {
    const fromGrids = grids
      .filter((g) => {
        if (role.id === 'district_admin') return true;
        if (role.id === 'street_admin') return g.street === role.streetScope;
        return g.street === role.streetScope && g.community === role.communityScope;
      })
      .map((g) => g.street);
    return Array.from(new Set(fromGrids));
  }, [grids, role]);

  const communityOptions = useMemo(() => {
    return Array.from(
      new Set(
        grids
          .filter((g) => {
            if (g.street !== selectedStreet) return false;
            if (
              role.id === 'community_secretary' ||
              role.id === 'community_deputy' ||
              role.id === 'grid_worker'
            ) {
              return g.community === role.communityScope;
            }
            return true;
          })
          .map((g) => g.community)
      )
    );
  }, [grids, selectedStreet, role]);

  const gridOptions = useMemo(() => {
    return grids.filter((g) => {
      if (g.street !== selectedStreet || g.community !== selectedCommunity) {
        return false;
      }
      if (role.id === 'grid_worker') {
        return Boolean(role.authorizedGridCodes?.includes(g.gridCode));
      }
      return true;
    });
  }, [grids, selectedStreet, selectedCommunity, role]);

  const personOptions = useMemo(() => {
    if (role.id === 'grid_worker' && role.selfPersonId) {
      return persons.filter((p) => p.personId === role.selfPersonId);
    }
    const candidates = persons.filter(
      (p) =>
        p.street === selectedStreet &&
        p.community === selectedCommunity &&
        (p.contactGrid === selectedGridCode ||
          scopedRecords.some(
            (r) => r.workerId === p.personId && r.gridCode === selectedGridCode
          ))
    );
    return candidates.length > 0
      ? candidates
      : persons.filter(
          (p) => p.street === selectedStreet && p.community === selectedCommunity
        );
  }, [
    persons,
    role,
    selectedStreet,
    selectedCommunity,
    selectedGridCode,
    scopedRecords,
  ]);

  useEffect(() => {
    if (!streetOptions.includes(selectedStreet) && streetOptions.length > 0) {
      setSelectedStreet(streetOptions[0]);
    }
  }, [streetOptions, selectedStreet]);

  useEffect(() => {
    if (
      !communityOptions.includes(selectedCommunity) &&
      communityOptions.length > 0
    ) {
      setSelectedCommunity(communityOptions[0]);
    }
  }, [communityOptions, selectedCommunity]);

  useEffect(() => {
    if (
      !gridOptions.some((g) => g.gridCode === selectedGridCode) &&
      gridOptions.length > 0
    ) {
      setSelectedGridCode(gridOptions[0].gridCode);
    }
  }, [gridOptions, selectedGridCode]);

  useEffect(() => {
    if (
      !personOptions.some((p) => p.personId === selectedWorkerId) &&
      personOptions.length > 0
    ) {
      setSelectedWorkerId(personOptions[0].personId);
    }
  }, [personOptions, selectedWorkerId]);

  const availableDates = useMemo(() => {
    const dates = scopedRecords
      .filter(
        (r) =>
          r.gridCode === selectedGridCode && r.workerId === selectedWorkerId
      )
      .map((r) => r.visitDate);
    return Array.from(new Set(dates)).sort((a, b) => b.localeCompare(a));
  }, [scopedRecords, selectedGridCode, selectedWorkerId]);

  useEffect(() => {
    if (availableDates.length > 0 && !availableDates.includes(selectedDate)) {
      setSelectedDate(availableDates[0]);
    }
  }, [availableDates, selectedDate]);

  const currentGrid = useMemo(() => {
    return grids.find(
      (g) =>
        g.street === selectedStreet &&
        g.community === selectedCommunity &&
        g.gridCode === selectedGridCode
    );
  }, [grids, selectedStreet, selectedCommunity, selectedGridCode]);

  const dayVisits = useMemo(() => {
    return scopedRecords
      .filter(
        (r) =>
          r.street === selectedStreet &&
          r.community === selectedCommunity &&
          r.gridCode === selectedGridCode &&
          r.workerId === selectedWorkerId &&
          r.visitDate === selectedDate
      )
      .sort((a, b) => {
        const tA = a.startPoint?.collectedAt ?? a.visitCode;
        const tB = b.startPoint?.collectedAt ?? b.visitCode;
        return tA.localeCompare(tB);
      });
  }, [
    scopedRecords,
    selectedStreet,
    selectedCommunity,
    selectedGridCode,
    selectedWorkerId,
    selectedDate,
  ]);

  const trackNodes = useMemo(() => {
    const raw: Array<Omit<TrackPointNode, 'seq'>> = [];
    dayVisits.forEach((v) => {
      if (v.startPoint) {
        raw.push({
          nodeId: `${v.visitId}-start`,
          pointType: '开始定位',
          point: v.startPoint,
          visit: v,
        });
      }
      if (v.endPoint) {
        raw.push({
          nodeId: `${v.visitId}-end`,
          pointType: '结束定位',
          point: v.endPoint,
          visit: v,
        });
      }
    });
    raw.sort((a, b) =>
      a.point.collectedAt.localeCompare(b.point.collectedAt)
    );
    return raw.map((item, idx) => ({
      ...item,
      seq: idx + 1,
    }));
  }, [dayVisits]);

  useEffect(() => {
    if (trackNodes.length > 0) {
      if (!activeNodeId || !trackNodes.some((n) => n.nodeId === activeNodeId)) {
        setActiveNodeId(trackNodes[0].nodeId);
      }
    } else {
      setActiveNodeId(null);
    }
  }, [trackNodes, activeNodeId]);

  const activeNode = useMemo(() => {
    if (!activeNodeId) return undefined;
    return trackNodes.find((n) => n.nodeId === activeNodeId);
  }, [trackNodes, activeNodeId]);

  const polylinePoints = useMemo(() => {
    return trackNodes
      .map((n) => `${n.point.mapX * 6},${n.point.mapY * 3.8}`)
      .join(' ');
  }, [trackNodes]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="block text-[11px] font-medium text-slate-500">
            街道
          </label>
          <select
            value={selectedStreet}
            onChange={(e) => setSelectedStreet(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
          >
            {streetOptions.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500">
            社区
          </label>
          <select
            value={selectedCommunity}
            onChange={(e) => setSelectedCommunity(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
          >
            {communityOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500">
            网格
          </label>
          <select
            value={selectedGridCode}
            onChange={(e) => setSelectedGridCode(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
          >
            {gridOptions.map((g) => (
              <option key={g.gridId} value={g.gridCode}>
                {g.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500">
            人员
          </label>
          <select
            value={selectedWorkerId}
            onChange={(e) => setSelectedWorkerId(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
          >
            {personOptions.map((p) => (
              <option key={p.personId} value={p.personId}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500">
            日期
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-800"
          />
        </div>
      </div>

      {currentGrid && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900">
              责任网格范围：
            </span>
            <span className="text-slate-700">{currentGrid.boundary}</span>
          </div>
          <div className="font-mono tabular-nums text-slate-600">
            当日走访记录 {dayVisits.length} 条 · 走访点 {trackNodes.length} 个
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-lg border border-slate-200 bg-white lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h3 className="text-sm font-semibold text-slate-900">
              责任网格与走访点分布
            </h3>
            <div className="flex items-center gap-4 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-sm bg-blue-600" />
                <span>开始定位</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-600" />
                <span>结束定位</span>
              </span>
            </div>
          </div>

          <div className="p-4">
            {trackNodes.length === 0 ? (
              <div className="flex h-[360px] items-center justify-center rounded-md border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-500">
                所选日期暂无走访点位采集记录
              </div>
            ) : (
              <div className="overflow-hidden rounded-md border border-slate-200 bg-[#F8FAFC]">
                <svg
                  viewBox="0 0 600 380"
                  className="h-[360px] w-full"
                  role="img"
                  aria-label="责任网格走访点位图"
                >
                  <defs>
                    <pattern
                      id="grid-lines"
                      width="40"
                      height="40"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 40 0 L 0 0 0 40"
                        fill="none"
                        stroke="#E2E8F0"
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>

                  <rect width="600" height="380" fill="url(#grid-lines)" />

                  <polygon
                    points="60,48 540,42 555,326 52,334"
                    fill="#EFF6FF"
                    fillOpacity="0.6"
                    stroke="#2563EB"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />

                  <text
                    x="74"
                    y="70"
                    fontSize="12"
                    fontWeight="600"
                    fill="#1E40AF"
                  >
                    {currentGrid?.name ?? `${selectedGridCode}网格`} 责任范围
                  </text>

                  {polylinePoints && (
                    <polyline
                      points={polylinePoints}
                      fill="none"
                      stroke="#475569"
                      strokeWidth="1.75"
                      strokeDasharray="4 4"
                    />
                  )}

                  {trackNodes.map((node) => {
                    const cx = node.point.mapX * 6;
                    const cy = node.point.mapY * 3.8;
                    const isSelected = activeNodeId === node.nodeId;
                    const fill =
                      node.pointType === '开始定位' ? '#1D4ED8' : '#059669';
                    return (
                      <g
                        key={node.nodeId}
                        onClick={() => setActiveNodeId(node.nodeId)}
                        className="cursor-pointer"
                      >
                        {isSelected && (
                          <circle
                            cx={cx}
                            cy={cy}
                            r={16}
                            fill={fill}
                            fillOpacity={0.18}
                          />
                        )}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isSelected ? 11 : 9}
                          fill={fill}
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                        <text
                          x={cx}
                          y={cy + 3.5}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="700"
                          fill="#FFFFFF"
                        >
                          {node.seq}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-4 py-3">
              <h3 className="text-sm font-semibold text-slate-900">
                当日走访点时间序列
              </h3>
            </div>
            {trackNodes.length === 0 ? (
              <div className="px-4 py-6 text-xs text-slate-500">
                暂无走访点数据
              </div>
            ) : (
              <ul className="max-h-[210px] divide-y divide-slate-100 overflow-y-auto">
                {trackNodes.map((node) => {
                  const isSelected = activeNodeId === node.nodeId;
                  return (
                    <li key={node.nodeId}>
                      <button
                        type="button"
                        onClick={() => setActiveNodeId(node.nodeId)}
                        className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-xs transition-colors ${
                          isSelected
                            ? 'bg-blue-50/70 text-blue-950'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-slate-800 font-mono text-[11px] font-semibold text-white">
                              {node.seq}
                            </span>
                            <span className="font-medium text-slate-900">
                              {node.pointType} ·{' '}
                              {maskPersonNameDisplay(
                                node.visit.householderName
                              )}
                            </span>
                          </div>
                          <div className="mt-1 truncate text-[11px] text-slate-500">
                            {node.visit.address}
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-600">
                          {node.point.collectedAt.slice(11)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {activeNode && (
            <div className="rounded-lg border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  走访点详情（第 {activeNode.seq} 点 · {activeNode.pointType}）
                </h3>
                <button
                  type="button"
                  onClick={() => onOpenVisitRecord(activeNode.visit.visitId)}
                  className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-xs font-medium text-blue-700 hover:underline"
                >
                  <span>查看走访记录</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-3 px-4 py-3.5 text-xs">
                <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <dt className="text-slate-500">采集时间</dt>
                    <dd className="mt-0.5 flex items-center gap-1 font-mono tabular-nums text-slate-900">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>{activeNode.point.collectedAt}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">坐标</dt>
                    <dd className="mt-0.5 flex items-center gap-1 font-mono tabular-nums text-slate-900">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>
                        {activeNode.point.lat.toFixed(5)}°N,{' '}
                        {activeNode.point.lng.toFixed(5)}°E
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">户主</dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {maskPersonNameDisplay(activeNode.visit.householderName)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">走访编号</dt>
                    <dd className="mt-0.5 font-mono text-slate-900">
                      {activeNode.visit.visitCode}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-slate-500">房屋坐落</dt>
                    <dd className="mt-0.5 text-slate-900">
                      {activeNode.visit.address}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
