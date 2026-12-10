import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Upload,
  X,
} from 'lucide-react';
import {
  AssessmentBatch,
  EvidenceItemStatus,
  EvidenceSubmissionItem,
  resolveSelfPersonIdForRole,
} from '../data/assessmentData';
import {
  MenuId,
  PersonRecord,
  ROLE_VISIBLE_MENUS,
  RoleDefinition,
  TABLE5_ISSUE_SAMPLE,
  VisitRecord,
} from '../data/platformData';
import { TransientNotice, useTransientNotice } from './TransientNotice';

interface EvidenceUploadViewProps {
  role: RoleDefinition;
  batches: AssessmentBatch[];
  persons: PersonRecord[];
  submissions: EvidenceSubmissionItem[];
  visitRecords: VisitRecord[];
  initialFilterLabel?: string;
  initialBatchId?: string;
  onUploadSubmissionFile: (
    submissionId: string,
    fileName: string,
    fileSize: string,
    isCorrection: boolean
  ) => void;
  onNavigateModule: (
    menuId: MenuId,
    options?: {
      selectedRecordId?: string;
      activeTab?: string;
      selectedPersonId?: string;
      selectedPersonName?: string;
      filterLabel?: string;
    }
  ) => void;
}

export const EvidenceUploadView: React.FC<EvidenceUploadViewProps> = ({
  role,
  batches,
  persons,
  submissions,
  visitRecords,
  initialFilterLabel,
  initialBatchId,
  onUploadSubmissionFile,
  onNavigateModule,
}) => {
  const defaultSelfId = resolveSelfPersonIdForRole(role.id);
  const canSwitchCommunityPerson = role.id === 'community_secretary';

  const [selectedBatchId, setSelectedBatchId] = useState<string>(
    initialBatchId ?? (initialFilterLabel?.includes('2026Q1') ? 'B-2026Q1' : 'B-2026Q1')
  );
  const [selectedPersonId, setSelectedPersonId] = useState<string>(defaultSelfId);
  const [statusFilter, setStatusFilter] = useState<string>(
    initialFilterLabel === '待补正'
      ? '已退回'
      : initialFilterLabel === '待提交'
        ? '未提交'
        : '全部'
  );
  const [previewItem, setPreviewItem] = useState<EvidenceSubmissionItem | null>(null);
  const [feedback, setFeedback] = useTransientNotice();

  const activePersonId = canSwitchCommunityPerson ? selectedPersonId : defaultSelfId;
  const activePerson =
    persons.find((p) => p.personId === activePersonId) ?? persons[0];

  const scopedBatches = batches.filter(
    (b) => b.batchId === 'B-2026Q1' || b.batchId === 'B-2026Q2' || b.batchId === 'B-2026Y'
  );

  const personSubmissions = useMemo(() => {
    return submissions
      .filter(
        (item) =>
          item.batchId === selectedBatchId && item.personId === activePersonId
      )
      .filter((item) => {
        if (statusFilter === '全部') return true;
        return item.status === statusFilter;
      });
  }, [submissions, selectedBatchId, activePersonId, statusFilter]);

  const groupedDimensions = useMemo(() => {
    const order: string[] = [];
    const map = new Map<string, EvidenceSubmissionItem[]>();
    for (const item of personSubmissions) {
      if (!map.has(item.dimension)) {
        map.set(item.dimension, []);
        order.push(item.dimension);
      }
      map.get(item.dimension)?.push(item);
    }
    return order.map((dimension) => ({
      dimension,
      items: map.get(dimension) ?? [],
    }));
  }, [personSubmissions]);

  const confirmedVisitsCount = visitRecords.filter(
    (v) => v.workerId === activePersonId && v.visitStatus === '已确认'
  ).length;

  const totalVisitsCount = visitRecords.filter(
    (v) => v.workerId === activePersonId
  ).length;

  const handleFileSelected = (
    item: EvidenceSubmissionItem,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel =
      sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    const isCorrection = item.status === '已退回';
    onUploadSubmissionFile(item.submissionId, file.name, sizeLabel, isCorrection);
    setFeedback(
      isCorrection
        ? `已补正提交「${item.materialName}」（${file.name}），已同步进入佐证审核`
        : `已上传提交「${item.materialName}」（${file.name}）`
    );
    e.target.value = '';
  };

  const handleExportVisitMonthly = (format: 'XLSX' | 'PDF') => {
    const workerVisits = visitRecords.filter((v) => v.workerId === activePersonId);
    const lines = [
      '走访编号,走访日期,走访方式,住户姓名,门牌地址,走访状态,居民确认方式',
      ...workerVisits.map(
        (v) =>
          `${v.visitCode},${v.visitDate},${v.visitWay},${v.householderName},${v.address},${v.visitStatus},${v.residentConfirmType}`
      ),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], {
      type:
        format === 'XLSX'
          ? 'text/csv;charset=utf-8;'
          : 'application/pdf;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activePerson?.name ?? '社区工作者'}_${selectedBatchId}_走访记录导出.${format === 'XLSX' ? 'csv' : 'txt'}`;
    link.click();
    URL.revokeObjectURL(url);
    setFeedback(`已导出 ${activePerson?.name ?? ''} 走访记录清单（${format}）`);
  };

  const renderStatusText = (status: EvidenceItemStatus) => {
    if (status === '审核通过') return 'text-emerald-700';
    if (status === '已退回') return 'text-rose-700';
    if (status === '已补正' || status === '已提交') return 'text-blue-700';
    if (status === '随测评延期') return 'text-amber-700';
    if (status === '系统自动关联') return 'text-slate-700';
    return 'text-slate-500';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-700">考核批次</span>
            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900"
            >
              {scopedBatches.map((b) => (
                <option key={b.batchId} value={b.batchId}>
                  {b.batchCode} · {b.cycleType}
                </option>
              ))}
            </select>
          </div>

          {canSwitchCommunityPerson && (
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-700">报送对象</span>
              <select
                value={selectedPersonId}
                onChange={(e) => setSelectedPersonId(e.target.value)}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900"
              >
                {persons
                  .filter((p) => p.community === role.communityScope)
                  .map((p) => (
                    <option key={p.personId} value={p.personId}>
                      {p.name}（{p.postCategory}）
                    </option>
                  ))}
              </select>
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-700">资料状态</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900"
            >
              <option value="全部">全部</option>
              <option value="未提交">未提交</option>
              <option value="已提交">已提交</option>
              <option value="已退回">已退回</option>
              <option value="已补正">已补正</option>
              <option value="审核通过">审核通过</option>
              <option value="系统自动关联">系统自动关联</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <span>
            已确认走访：
            <strong className="ml-1 font-mono tabular-nums text-slate-900">
              {confirmedVisitsCount} / {totalVisitsCount}
            </strong>
          </span>
          <span>
            已上传/关联：
            <strong className="ml-1 font-mono tabular-nums text-blue-700">
              {
                submissions.filter(
                  (s) =>
                    s.batchId === selectedBatchId &&
                    s.personId === activePersonId &&
                    s.status !== '未提交' &&
                    s.status !== '随测评延期'
                ).length
              }{' '}
              项
            </strong>
          </span>
        </div>
      </div>

      <TransientNotice
        message={feedback}
        onClose={() => setFeedback(null)}
        variant="emerald"
      />

      <div className="space-y-5">
        {groupedDimensions.map((group) => (
          <section
            key={group.dimension}
            className="rounded-lg border border-slate-200 bg-white"
          >
            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
              <h3 className="text-sm font-semibold text-slate-900">
                {group.dimension}
              </h3>
            </div>

            <div className="divide-y divide-slate-100">
              {group.items.map((item) => {
                const isDeferred = item.status === '随测评延期';
                const isReturned = item.status === '已退回';
                const isVisitExport = item.templateSeq === 5;
                const isCoverageItem = item.templateSeq === 7;
                const isIssueLedgerItem = item.templateSeq === 8;
                const isIssueCallbackItem = item.templateSeq === 9;
                const isAnnualItem = item.templateSeq === 14;

                return (
                  <div
                    key={item.submissionId}
                    className="flex flex-col justify-between gap-4 p-4 lg:flex-row lg:items-center"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold text-slate-500">
                          {String(item.templateSeq).padStart(2, '0')}
                        </span>
                        <span className="text-sm font-semibold text-slate-900">
                          {item.materialName}
                        </span>
                        <span
                          className={`font-semibold ${renderStatusText(item.status)}`}
                        >
                          · {item.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600">
                        <span>资料形式：{item.formType}</span>
                        <span>来源渠道：{item.sourceChannel}</span>
                        <span>提供主体：{item.providerSubject}</span>
                        <span>报送要求：{item.requirement}</span>
                        <span>审核主体：{item.reviewerSubject}</span>
                      </div>

                      {item.fileName && (
                        <div className="flex flex-wrap items-center gap-2 text-slate-700">
                          <FileText className="h-3.5 w-3.5 text-blue-700" />
                          <span className="font-medium">{item.fileName}</span>
                          {item.fileSize && (
                            <span className="font-mono text-slate-500">
                              （{item.fileSize}）
                            </span>
                          )}
                          {item.uploadedAt && (
                            <span className="font-mono text-slate-500">
                              上传于 {item.uploadedAt}
                            </span>
                          )}
                        </div>
                      )}

                      {item.linkedSummary && (
                        <div className="text-slate-600">
                          系统关联：{item.linkedSummary}
                        </div>
                      )}

                      {isReturned && item.returnReason && (
                        <div className="flex items-start gap-1.5 rounded border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800">
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>退回原因：{item.returnReason}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {isDeferred && (
                        <span className="text-xs font-medium text-amber-700">
                          随居民满意度测评延期报送
                        </span>
                      )}

                      {isVisitExport && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              onNavigateModule('visit_ledger', {
                                selectedPersonName: activePerson?.name,
                              })
                            }
                            className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>查看走访记录</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleExportVisitMonthly('XLSX')}
                            className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>导出月度台账</span>
                          </button>
                        </>
                      )}

                      {isCoverageItem && (
                        <button
                          type="button"
                          onClick={() =>
                            onNavigateModule('visit_stats', {
                              selectedRecordId: 'COVERAGE-202612',
                              activeTab: '网格覆盖率',
                            })
                          }
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>查看覆盖率统计</span>
                        </button>
                      )}

                      {(isIssueLedgerItem || isIssueCallbackItem) &&
                        ROLE_VISIBLE_MENUS[role.id].includes('issue_ledger') && (
                        <button
                          type="button"
                          onClick={() =>
                            onNavigateModule('issue_ledger', {
                              selectedRecordId:
                                item.linkedRefId ?? TABLE5_ISSUE_SAMPLE.issueId,
                              filterLabel:
                                item.linkedRefId ?? TABLE5_ISSUE_SAMPLE.issueId,
                            })
                          }
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>
                            {isIssueCallbackItem ? '查看回访记录' : '查看关联问题'}
                          </span>
                        </button>
                      )}

                      {isAnnualItem && (
                        <button
                          type="button"
                          onClick={() =>
                            onNavigateModule('assessment_stats', {
                              activeTab: '个人考核档案',
                              selectedPersonId: activePersonId,
                              selectedPersonName: activePerson?.name,
                            })
                          }
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>查看年度考核登记表</span>
                        </button>
                      )}

                      {item.fileName && (
                        <button
                          type="button"
                          onClick={() => setPreviewItem(item)}
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>预览</span>
                        </button>
                      )}

                      {!isDeferred &&
                        !isVisitExport &&
                        !isCoverageItem &&
                        !isIssueCallbackItem && (
                          <label
                            className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                              isReturned
                                ? 'bg-rose-700 text-white hover:bg-rose-800'
                                : 'bg-blue-700 text-white hover:bg-blue-800'
                            }`}
                          >
                            <Upload className="h-3.5 w-3.5" />
                            <span>
                              {isReturned
                                ? '补正上传'
                                : item.fileName
                                  ? '替换附件'
                                  : isIssueLedgerItem
                                    ? '补充外部 PDF'
                                    : '上传附件'}
                            </span>
                            <input
                              type="file"
                              accept=".pdf,.png,.jpg,.jpeg,.xlsx,.docx"
                              className="hidden"
                              onChange={(e) => handleFileSelected(item, e)}
                            />
                          </label>
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        {groupedDimensions.length === 0 && (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            当前筛选条件下暂无佐证资料项目
          </div>
        )}
      </div>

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
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                <div>文件名：{previewItem.fileName}</div>
                <div>文件大小：{previewItem.fileSize ?? '1.0 MB'}</div>
                <div>上传日期：{previewItem.uploadedAt ?? '—'}</div>
                <div>报送人：{previewItem.personName}</div>
                <div>审核主体：{previewItem.reviewerSubject}</div>
                <div>当前状态：{previewItem.status}</div>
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
