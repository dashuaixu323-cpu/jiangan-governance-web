import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import {
  ROLE_VISIBLE_MENUS,
  RoleDefinition,
  VISIT_REASONS,
  VISIT_WAYS,
  VisitPhotoMaterial,
  VisitRecord,
  canDisposeAbnormalVisit,
  canResubmitVisitRecord,
  canVerifyVisitRecord,
  isVisitRecordInRoleScope,
  maskPersonNameDisplay,
} from '../data/platformData';
import { TransientNotice, useTransientNotice } from './TransientNotice';

interface VisitLedgerViewProps {
  role: RoleDefinition;
  visitRecords: VisitRecord[];
  selectedVisitId?: string;
  initialQueueTab?: '全部' | '待确认' | '异常';
  initialPersonName?: string;
  initialDateFrom?: string;
  initialDateTo?: string;
  onSelectVisitId: (visitId?: string) => void;
  onConfirmVisit: (visitId: string) => void;
  onReturnVisitForCorrection: (visitId: string, reason: string) => void;
  onResubmitVisit: (visitId: string, updatedSummary: string) => void;
  onDisposeAbnormalVisit: (
    visitId: string,
    action: '确认有效' | '判定无效' | '退回补正',
    note?: string
  ) => void;
  onOpenIssueDetail: (issueId: string) => void;
  returnToIssueId?: string;
  returnToVisitTrack?: boolean;
  onReturnToIssue?: (issueId: string) => void;
  onReturnToVisitTrack?: () => void;
}

const PHOTO_BG_MAP: Record<VisitPhotoMaterial['tone'], string> = {
  door: 'bg-slate-800',
  corridor: 'bg-stone-800',
  living: 'bg-zinc-800',
  sign: 'bg-slate-900',
};

export const VisitLedgerView: React.FC<VisitLedgerViewProps> = ({
  role,
  visitRecords,
  selectedVisitId,
  initialQueueTab,
  initialPersonName,
  initialDateFrom,
  initialDateTo,
  onSelectVisitId,
  onConfirmVisit,
  onReturnVisitForCorrection,
  onResubmitVisit,
  onDisposeAbnormalVisit,
  onOpenIssueDetail,
  returnToIssueId,
  returnToVisitTrack,
  onReturnToIssue,
  onReturnToVisitTrack,
}) => {
  const [queueTab, setQueueTab] = useState<'全部' | '待确认' | '异常'>(
    initialQueueTab ?? '全部'
  );
  const [keyword, setKeyword] = useState('');
  const [streetFilter, setStreetFilter] = useState('');
  const [communityFilter, setCommunityFilter] = useState('');
  const [gridFilter, setGridFilter] = useState('');
  const [workerFilter, setWorkerFilter] = useState(initialPersonName ?? '');
  const [wayFilter, setWayFilter] = useState('');
  const [reasonFilter, setReasonFilter] = useState('');
  const [dateFromFilter, setDateFromFilter] = useState(initialDateFrom ?? '');
  const [dateToFilter, setDateToFilter] = useState(initialDateTo ?? '');
  const [feedback, setFeedback] = useTransientNotice();

  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [returnReasonText, setReturnReasonText] = useState('');
  const [returnError, setReturnError] = useState<string | null>(null);

  const [supplementModalOpen, setSupplementModalOpen] = useState(false);
  const [supplementText, setSupplementText] = useState('');
  const [supplementError, setSupplementError] = useState<string | null>(null);

  const [resubmitModalOpen, setResubmitModalOpen] = useState(false);
  const [resubmitSummary, setResubmitSummary] = useState('');

  const [previewPhoto, setPreviewPhoto] = useState<VisitPhotoMaterial | null>(
    null
  );
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);

  useEffect(() => {
    if (initialQueueTab) {
      setQueueTab(initialQueueTab);
    }
  }, [initialQueueTab]);

  useEffect(() => {
    if (initialPersonName !== undefined) {
      setWorkerFilter(initialPersonName);
    }
  }, [initialPersonName]);

  useEffect(() => {
    if (initialDateFrom !== undefined) {
      setDateFromFilter(initialDateFrom);
    }
    if (initialDateTo !== undefined) {
      setDateToFilter(initialDateTo);
    }
  }, [initialDateFrom, initialDateTo]);

  useEffect(() => {
    setAudioPlaying(false);
    setAudioProgress(0);
  }, [selectedVisitId]);

  useEffect(() => {
    if (!audioPlaying) return undefined;
    const timer = window.setInterval(() => {
      setAudioProgress((prev) => {
        if (prev >= 100) {
          setAudioPlaying(false);
          return 0;
        }
        return prev + 10;
      });
    }, 450);
    return () => window.clearInterval(timer);
  }, [audioPlaying]);

  const scopedRecords = useMemo(() => {
    return visitRecords
      .filter((r) => isVisitRecordInRoleScope(role, r))
      .sort((a, b) => {
        const dateCmp = b.visitDate.localeCompare(a.visitDate);
        if (dateCmp !== 0) return dateCmp;
        return b.visitCode.localeCompare(a.visitCode);
      });
  }, [visitRecords, role]);

  const pendingConfirmCount = useMemo(() => {
    return scopedRecords.filter(
      (r) => r.visitStatus === '已完成' && r.correctionStatus !== '待补正'
    ).length;
  }, [scopedRecords]);

  const abnormalCount = useMemo(() => {
    return scopedRecords.filter((r) => r.visitStatus === '异常').length;
  }, [scopedRecords]);

  const streetOptions = useMemo(
    () => Array.from(new Set(scopedRecords.map((r) => r.street))),
    [scopedRecords]
  );

  const communityOptions = useMemo(
    () =>
      Array.from(
        new Set(
          scopedRecords
            .filter((r) => !streetFilter || r.street === streetFilter)
            .map((r) => r.community)
        )
      ),
    [scopedRecords, streetFilter]
  );

  const gridOptions = useMemo(
    () =>
      Array.from(
        new Set(
          scopedRecords
            .filter(
              (r) =>
                (!streetFilter || r.street === streetFilter) &&
                (!communityFilter || r.community === communityFilter)
            )
            .map((r) => r.gridCode)
        )
      ),
    [scopedRecords, streetFilter, communityFilter]
  );

  const workerOptions = useMemo(
    () =>
      Array.from(
        new Set(
          scopedRecords
            .filter(
              (r) =>
                (!streetFilter || r.street === streetFilter) &&
                (!communityFilter || r.community === communityFilter) &&
                (!gridFilter || r.gridCode === gridFilter)
            )
            .map((r) => r.workerName)
        )
      ),
    [scopedRecords, streetFilter, communityFilter, gridFilter]
  );

  const filteredRecords = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return scopedRecords.filter((r) => {
      if (queueTab === '待确认') {
        if (r.visitStatus !== '已完成' || r.correctionStatus === '待补正') {
          return false;
        }
      } else if (queueTab === '异常') {
        if (r.visitStatus !== '异常') return false;
      }
      if (streetFilter && r.street !== streetFilter) return false;
      if (communityFilter && r.community !== communityFilter) return false;
      if (gridFilter && r.gridCode !== gridFilter) return false;
      if (workerFilter && r.workerName !== workerFilter) return false;
      if (wayFilter && r.visitWay !== wayFilter) return false;
      if (reasonFilter && r.visitReason !== reasonFilter) return false;
      if (dateFromFilter && r.visitDate < dateFromFilter) return false;
      if (dateToFilter && r.visitDate > dateToFilter) return false;
      if (q) {
        const matchVisitCode = r.visitCode.toLowerCase().includes(q);
        const matchHouseCode = r.houseCode.toLowerCase().includes(q);
        if (!matchVisitCode && !matchHouseCode) return false;
      }
      return true;
    });
  }, [
    scopedRecords,
    queueTab,
    streetFilter,
    communityFilter,
    gridFilter,
    workerFilter,
    wayFilter,
    reasonFilter,
    dateFromFilter,
    dateToFilter,
    keyword,
  ]);

  const activeRecord = useMemo(() => {
    if (!selectedVisitId) return undefined;
    return scopedRecords.find((r) => r.visitId === selectedVisitId);
  }, [scopedRecords, selectedVisitId]);

  const getStatusClass = (record: VisitRecord) => {
    if (record.isInvalidated) return 'font-medium text-slate-500';
    if (record.visitStatus === '已确认') return 'font-medium text-emerald-700';
    if (record.visitStatus === '异常') return 'font-medium text-red-700';
    if (record.visitStatus === '已完成') return 'font-medium text-blue-700';
    if (record.visitStatus === '进行中') return 'font-medium text-amber-700';
    return 'text-slate-600';
  };

  if (activeRecord) {
    const canSecretaryAct =
      canVerifyVisitRecord(role.id) &&
      activeRecord.visitStatus === '已完成' &&
      activeRecord.correctionStatus !== '待补正';

    const canStreetDispose =
      canDisposeAbnormalVisit(role.id) && activeRecord.visitStatus === '异常';

    const canWorkerResubmit =
      canResubmitVisitRecord(role.id) &&
      (activeRecord.correctionStatus === '待补正' ||
        activeRecord.correctionStatus === '待补充材料') &&
      activeRecord.workerId === role.selfPersonId;

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex flex-wrap items-center gap-2">
              {returnToIssueId && onReturnToIssue && (
                <button
                  type="button"
                  onClick={() => onReturnToIssue(returnToIssueId)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>返回原问题</span>
                </button>
              )}
              {returnToVisitTrack && onReturnToVisitTrack ? (
                <button
                  type="button"
                  onClick={onReturnToVisitTrack}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>返回走访轨迹</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelectVisitId(undefined)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>返回台账</span>
                </button>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>
                  {activeRecord.street} · {activeRecord.community} ·{' '}
                  {activeRecord.gridCode}网格
                </span>
                <span className="text-slate-300">·</span>
                <span className={getStatusClass(activeRecord)}>
                  {activeRecord.visitStatus}
                </span>
                {activeRecord.correctionStatus &&
                  activeRecord.correctionStatus !== '无' && (
                    <>
                      <span className="text-slate-300">·</span>
                      <span className="font-medium text-amber-700">
                        {activeRecord.correctionStatus}
                      </span>
                    </>
                  )}
                {activeRecord.isInvalidated && (
                  <>
                    <span className="text-slate-300">·</span>
                    <span className="font-medium text-red-700">判定无效</span>
                  </>
                )}
              </div>
              <h2 className="mt-1 font-mono text-xl font-bold text-slate-900">
                {activeRecord.visitCode}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canSecretaryAct && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setReturnReasonText('');
                    setReturnError(null);
                    setReturnModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>退回补正</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onConfirmVisit(activeRecord.visitId);
                    setFeedback(
                      `已确认走访记录「${activeRecord.visitCode}」，结果同步回小程序并计入有效走访。`
                    );
                  }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>确认走访</span>
                </button>
              </>
            )}

            {canStreetDispose && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setSupplementText('');
                    setSupplementError(null);
                    setSupplementModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <span>退回补正</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDisposeAbnormalVisit(activeRecord.visitId, '判定无效');
                    setFeedback(
                      `已将异常记录「${activeRecord.visitCode}」判定无效，不计入有效走访覆盖。`
                    );
                  }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-red-300 bg-white px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
                >
                  <span>判定无效</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDisposeAbnormalVisit(activeRecord.visitId, '确认有效');
                    setFeedback(
                      `已将异常记录「${activeRecord.visitCode}」确认有效并同步更新状态。`
                    );
                  }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>确认有效</span>
                </button>
              </>
            )}

            {canWorkerResubmit && (
              <button
                type="button"
                onClick={() => {
                  setResubmitSummary(activeRecord.summary);
                  setResubmitModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                <span>小程序补正重提</span>
              </button>
            )}
          </div>
        </div>

        <TransientNotice message={feedback} onClose={() => setFeedback(null)} />

        {activeRecord.visitStatus === '异常' && activeRecord.abnormalBasis && (
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50/60 px-4 py-3 text-xs text-red-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div>
              <div className="font-semibold">异常判定依据</div>
              <p className="mt-1">{activeRecord.abnormalBasis}</p>
            </div>
          </div>
        )}

        {activeRecord.returnReason && (
          <div className="rounded-lg border border-amber-200 bg-amber-50/60 px-4 py-3 text-xs text-amber-950">
            <span className="font-semibold">退回 / 补正意见：</span>
            <span>{activeRecord.returnReason}</span>
          </div>
        )}

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">基础信息</h3>
          </div>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 px-5 py-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-slate-500">走访编号</dt>
              <dd className="mt-1 font-mono font-medium text-slate-900">
                {activeRecord.visitCode}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">网格员</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {activeRecord.workerName}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">所属街道 / 社区 / 网格</dt>
              <dd className="mt-1 text-slate-900">
                {activeRecord.street} · {activeRecord.community} ·{' '}
                {activeRecord.gridCode}网格
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">住户编号</dt>
              <dd className="mt-1 font-mono text-slate-900">
                {activeRecord.houseCode}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">户主</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {maskPersonNameDisplay(activeRecord.householderName)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">房屋坐落</dt>
              <dd className="mt-1 text-slate-900">{activeRecord.address}</dd>
            </div>
            <div>
              <dt className="text-slate-500">户类别</dt>
              <dd className="mt-1 text-slate-900">
                {activeRecord.houseCategory}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">重点人群标识</dt>
              <dd className="mt-1 text-slate-900">
                {activeRecord.specialTags.length > 0
                  ? activeRecord.specialTags.join('、')
                  : '无'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">走访日期</dt>
              <dd className="mt-1 font-mono tabular-nums text-slate-900">
                {activeRecord.visitDate}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">走访方式</dt>
              <dd className="mt-1 text-slate-900">{activeRecord.visitWay}</dd>
            </div>
            <div>
              <dt className="text-slate-500">走访事项</dt>
              <dd className="mt-1 text-slate-900">{activeRecord.visitReason}</dd>
            </div>
            <div>
              <dt className="text-slate-500">居民确认方式</dt>
              <dd className="mt-1 text-slate-900">
                {activeRecord.residentConfirmType}
                {activeRecord.residentConfirmType === '未见面' &&
                activeRecord.unmetReason
                  ? `（${activeRecord.unmetReason}）`
                  : ''}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">定位信息</h3>
          </div>
          <div className="grid grid-cols-1 gap-4 px-5 py-4 text-xs sm:grid-cols-2">
            <div className="rounded-md border border-slate-200 bg-slate-50/50 p-3.5">
              <div className="flex items-center gap-1.5 font-medium text-slate-800">
                <MapPin className="h-3.5 w-3.5 text-blue-700" />
                <span>开始定位</span>
              </div>
              {activeRecord.startPoint ? (
                <dl className="mt-2 space-y-1">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">坐标</dt>
                    <dd className="font-mono tabular-nums text-slate-900">
                      {activeRecord.startPoint.lat.toFixed(5)}°N,{' '}
                      {activeRecord.startPoint.lng.toFixed(5)}°E
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">采集时间</dt>
                    <dd className="font-mono tabular-nums text-slate-900">
                      {activeRecord.startPoint.collectedAt}
                    </dd>
                  </div>
                </dl>
              ) : (
                <div className="mt-2 text-slate-500">无开始定位数据</div>
              )}
            </div>

            <div className="rounded-md border border-slate-200 bg-slate-50/50 p-3.5">
              <div className="flex items-center gap-1.5 font-medium text-slate-800">
                <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                <span>结束定位</span>
              </div>
              {activeRecord.endPoint ? (
                <dl className="mt-2 space-y-1">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">坐标</dt>
                    <dd className="font-mono tabular-nums text-slate-900">
                      {activeRecord.endPoint.lat.toFixed(5)}°N,{' '}
                      {activeRecord.endPoint.lng.toFixed(5)}°E
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">采集时间</dt>
                    <dd className="font-mono tabular-nums text-slate-900">
                      {activeRecord.endPoint.collectedAt}
                    </dd>
                  </div>
                </dl>
              ) : (
                <div className="mt-2 text-slate-500">无结束定位数据</div>
              )}
            </div>
          </div>

          {activeRecord.isOfflineDeferred && (
            <div className="grid grid-cols-1 gap-4 border-t border-slate-100 px-5 py-3.5 text-xs sm:grid-cols-2">
              <div>
                <span className="text-slate-500">实际结束时间：</span>
                <span className="font-mono font-medium tabular-nums text-slate-900">
                  {activeRecord.actualEndTime}
                </span>
              </div>
              <div>
                <span className="text-slate-500">提交时间：</span>
                <span className="font-mono font-medium tabular-nums text-blue-700">
                  {activeRecord.submitTime}
                </span>
              </div>
            </div>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">
              走访情况及附件
            </h3>
          </div>
          <div className="space-y-4 px-5 py-4">
            <div className="text-xs">
              <div className="text-slate-500">走访情况摘要</div>
              <div className="mt-1 leading-relaxed text-slate-900">
                {activeRecord.summary || '—'}
              </div>
            </div>

            {activeRecord.photos.length === 0 && !activeRecord.audioLabel ? (
              <div className="border-t border-slate-100 pt-3 text-xs text-slate-500">
                暂无现场照片或录音附件
              </div>
            ) : (
              <div className="space-y-4 border-t border-slate-100 pt-4">
                {activeRecord.photos.length > 0 && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {activeRecord.photos.map((photo) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setPreviewPhoto(photo)}
                        className="group overflow-hidden rounded-md border border-slate-200 text-left transition-colors hover:border-blue-400"
                      >
                        <div
                          className={`relative flex h-36 flex-col justify-between p-3 text-white ${PHOTO_BG_MAP[photo.tone]}`}
                        >
                          <div className="flex items-center justify-between text-[11px] text-slate-300">
                            <span className="inline-flex items-center gap-1">
                              <Camera className="h-3.5 w-3.5" />
                              <span>现场照片</span>
                            </span>
                            <span className="font-mono tabular-nums">
                              {photo.watermarkTime}
                            </span>
                          </div>
                          <div className="space-y-0.5 text-[11px] text-slate-200">
                            <div className="truncate font-medium">
                              {photo.watermarkAddress}
                            </div>
                            <div className="font-mono text-[10px] text-slate-300">
                              {photo.watermarkCoords} · {photo.watermarkWorker}
                            </div>
                          </div>
                        </div>
                        <div className="bg-white px-3 py-2 text-xs font-medium text-slate-800 group-hover:text-blue-700">
                          {photo.title}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {activeRecord.audioLabel && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setAudioPlaying((prev) => !prev)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#1D4ED8] text-white hover:bg-blue-800"
                        aria-label={audioPlaying ? '暂停播放' : '播放录音'}
                      >
                        {audioPlaying ? (
                          <Pause className="h-3.5 w-3.5" />
                        ) : (
                          <Play className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <div>
                        <div className="flex items-center gap-1.5 font-medium text-slate-900">
                          <Volume2 className="h-3.5 w-3.5 text-slate-500" />
                          <span>{activeRecord.audioLabel}</span>
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500">
                          时长 {activeRecord.audioDuration ?? '01:00'}
                        </div>
                      </div>
                    </div>

                    <div className="flex min-w-[180px] flex-1 items-center gap-3 sm:max-w-xs">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-sm bg-slate-200">
                        <div
                          className="h-full bg-blue-600 transition-all"
                          style={{ width: `${audioProgress}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] tabular-nums text-slate-500">
                        {audioProgress}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">关联问题</h3>
          </div>
          {activeRecord.linkedIssues.length === 0 ? (
            <div className="px-5 py-6 text-xs text-slate-500">
              本次走访未发现待立账问题
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">
                      问题编号
                    </th>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">
                      类别
                    </th>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">
                      问题描述
                    </th>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">
                      处置状态
                    </th>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">
                      办结日期
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeRecord.linkedIssues.map((issue) => (
                    <tr key={issue.issueId} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums">
                        {ROLE_VISIBLE_MENUS[role.id].includes('issue_ledger') ? (
                          <button
                            type="button"
                            onClick={() => onOpenIssueDetail(issue.issueId)}
                            className="font-medium text-blue-700 underline-offset-2 hover:underline"
                          >
                            {issue.issueId}
                          </button>
                        ) : (
                          <span className="font-medium text-slate-800">
                            {issue.issueId}
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-800">
                        {issue.category}
                      </td>
                      <td className="px-4 py-3 text-slate-900">
                        {issue.description}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={
                            issue.handleStatus === '已办结' ||
                            issue.handleStatus === '已回访' ||
                            issue.handleStatus === '已归档'
                              ? 'font-medium text-emerald-700'
                              : 'font-medium text-amber-700'
                          }
                        >
                          {issue.handleStatus}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-600">
                        {issue.closedDate ?? '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {previewPhoto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="w-full max-w-lg overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                <span className="text-sm font-semibold text-slate-900">
                  {previewPhoto.title}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewPhoto(null)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100"
                  aria-label="关闭预览"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div
                className={`flex h-64 flex-col justify-between p-5 text-white ${PHOTO_BG_MAP[previewPhoto.tone]}`}
              >
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>江岸区基层治理现场水印</span>
                  <span className="font-mono tabular-nums">
                    {previewPhoto.watermarkTime}
                  </span>
                </div>
                <div className="space-y-1 text-xs text-slate-100">
                  <div>坐落：{previewPhoto.watermarkAddress}</div>
                  <div className="font-mono text-slate-300">
                    经纬度：{previewPhoto.watermarkCoords}
                  </div>
                  <div>网格员：{previewPhoto.watermarkWorker}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {returnModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
            <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <h3 className="text-base font-semibold text-slate-900">
                  退回补正
                </h3>
                <button
                  type="button"
                  onClick={() => setReturnModalOpen(false)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!returnReasonText.trim()) {
                    setReturnError('请填写退回补正原因');
                    return;
                  }
                  onReturnVisitForCorrection(
                    activeRecord.visitId,
                    returnReasonText.trim()
                  );
                  setReturnModalOpen(false);
                  setFeedback(
                    `已退回「${activeRecord.visitCode}」，网格员在小程序补正后将重新进入待确认队列。`
                  );
                }}
                className="space-y-4 px-5 py-4"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    退回原因 <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={returnReasonText}
                    onChange={(e) => setReturnReasonText(e.target.value)}
                    placeholder="请填写需网格员在小程序补充核实或完善的内容"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                  />
                  {returnError && (
                    <p className="mt-1 text-xs text-red-600">{returnError}</p>
                  )}
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReturnModalOpen(false)}
                    className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="rounded-md bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                  >
                    确认退回
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {supplementModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
            <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <h3 className="text-base font-semibold text-slate-900">
                  退回补正
                </h3>
                <button
                  type="button"
                  onClick={() => setSupplementModalOpen(false)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!supplementText.trim()) {
                    setSupplementError('请填写退回补正原因');
                    return;
                  }
                  onDisposeAbnormalVisit(
                    activeRecord.visitId,
                    '退回补正',
                    supplementText.trim()
                  );
                  setSupplementModalOpen(false);
                  setFeedback(
                    `已将「${activeRecord.visitCode}」退回补正，网格员可在小程序查看并重提。`
                  );
                }}
                className="space-y-4 px-5 py-4"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    退回补正原因 <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={supplementText}
                    onChange={(e) => setSupplementText(e.target.value)}
                    placeholder="如：请补充现场水印照片或说明定位偏移情况"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                  />
                  {supplementError && (
                    <p className="mt-1 text-xs text-red-600">
                      {supplementError}
                    </p>
                  )}
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSupplementModalOpen(false)}
                    className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="rounded-md bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                  >
                    确认退回
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {resubmitModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
            <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <h3 className="text-base font-semibold text-slate-900">
                  小程序补正重提
                </h3>
                <button
                  type="button"
                  onClick={() => setResubmitModalOpen(false)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onResubmitVisit(activeRecord.visitId, resubmitSummary.trim());
                  setResubmitModalOpen(false);
                  setFeedback(
                    `已完成补正并重提「${activeRecord.visitCode}」，记录已重新进入待确认队列。`
                  );
                }}
                className="space-y-4 px-5 py-4"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    补正后走访情况说明
                  </label>
                  <textarea
                    rows={3}
                    value={resubmitSummary}
                    onChange={(e) => setResubmitSummary(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setResubmitModalOpen(false)}
                    className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="rounded-md bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                  >
                    确认重提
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
          {(
            [
              { key: '全部', count: scopedRecords.length },
              { key: '待确认', count: pendingConfirmCount },
              { key: '异常', count: abnormalCount },
            ] as const
          ).map((tab) => {
            const isActive = queueTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setQueueTab(tab.key)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="tabular-nums">
                  {tab.key}（{tab.count}）
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <TransientNotice message={feedback} onClose={() => setFeedback(null)} />

      <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索走访编号或住户编号"
              className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={dateFromFilter}
              onChange={(e) => setDateFromFilter(e.target.value)}
              aria-label="起始走访日期"
              className="rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-700"
            />
            <span className="text-xs text-slate-400">至</span>
            <input
              type="date"
              value={dateToFilter}
              onChange={(e) => setDateToFilter(e.target.value)}
              aria-label="结束走访日期"
              className="rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-700"
            />
          </div>

          {(streetFilter ||
            communityFilter ||
            gridFilter ||
            workerFilter ||
            wayFilter ||
            reasonFilter ||
            dateFromFilter ||
            dateToFilter ||
            keyword) && (
            <button
              type="button"
              onClick={() => {
                setKeyword('');
                setStreetFilter('');
                setCommunityFilter('');
                setGridFilter('');
                setWorkerFilter('');
                setWayFilter('');
                setReasonFilter('');
                setDateFromFilter('');
                setDateToFilter('');
              }}
              className="whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
            >
              重置筛选
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <select
            value={streetFilter}
            onChange={(e) => {
              setStreetFilter(e.target.value);
              setCommunityFilter('');
              setGridFilter('');
              setWorkerFilter('');
            }}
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
            value={communityFilter}
            onChange={(e) => {
              setCommunityFilter(e.target.value);
              setGridFilter('');
              setWorkerFilter('');
            }}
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
            value={gridFilter}
            onChange={(e) => {
              setGridFilter(e.target.value);
              setWorkerFilter('');
            }}
            aria-label="网格"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部网格</option>
            {gridOptions.map((o) => (
              <option key={o} value={o}>
                {o}网格
              </option>
            ))}
          </select>

          <select
            value={workerFilter}
            onChange={(e) => setWorkerFilter(e.target.value)}
            aria-label="网格员"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部网格员</option>
            {workerOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            value={wayFilter}
            onChange={(e) => setWayFilter(e.target.value)}
            aria-label="走访方式"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部走访方式</option>
            {VISIT_WAYS.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>

          <select
            value={reasonFilter}
            onChange={(e) => setReasonFilter(e.target.value)}
            aria-label="走访事项"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部走访事项</option>
            {VISIT_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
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
                  走访编号
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">街道</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">社区</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  网格编号
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  网格员
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  走访日期
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  走访方式
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">户主</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  房屋坐落
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  走访事项
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  走访记录状态
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  问题数
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={13}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    暂无符合条件的走访记录
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r) => (
                  <tr key={r.visitId} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 font-mono font-medium tabular-nums text-slate-900">
                      {r.visitCode}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {r.street}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {r.community}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-700">
                      {r.gridCode}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-900">
                      {r.workerName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-700">
                      {r.visitDate}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {r.visitWay}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                      {maskPersonNameDisplay(r.householderName)}
                    </td>
                    <td className="px-4 py-3 text-slate-800">{r.address}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {r.visitReason}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className={getStatusClass(r)}>{r.visitStatus}</span>
                      {r.correctionStatus === '待补正' && (
                        <span className="ml-1.5 text-amber-700">待补正</span>
                      )}
                      {r.isInvalidated && (
                        <span className="ml-1.5 text-red-700">无效</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-900">
                      {r.linkedIssues.length}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onSelectVisitId(r.visitId)}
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
  );
};
