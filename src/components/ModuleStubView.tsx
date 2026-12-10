import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FileCheck,
  Filter,
  Send,
  Upload,
  X,
} from 'lucide-react';
import {
  MenuId,
  NavigationContext,
  PagePermissionAction,
  PersonRecord,
  ROLE_PAGE_PERMISSIONS,
  RoleDefinition,
  TABLE16_EVIDENCE_SAMPLE,
  TABLE4_COVERAGE_SAMPLE,
  TABLE5_ISSUE_SAMPLE,
  getMenuLabel,
  getMenuMeta,
} from '../data/platformData';

interface ModuleStubViewProps {
  role: RoleDefinition;
  context: NavigationContext;
  persons: PersonRecord[];
  onUpdateContext: (ctx: NavigationContext) => void;
  onBackHome: () => void;
}

const ACTION_ICONS: Partial<
  Record<PagePermissionAction, React.ComponentType<{ className?: string }>>
> = {
  查看: Eye,
  编辑: Edit3,
  维护: Edit3,
  上传: Upload,
  审核: FileCheck,
  打分: FileCheck,
  审定: CheckCircle2,
  公示: Send,
  下发: Send,
  导出: Download,
  导入: Upload,
};

export const ModuleStubView: React.FC<ModuleStubViewProps> = ({
  role,
  context,
  persons,
  onUpdateContext,
  onBackHome,
}) => {
  const menuId: MenuId = context.menuId;
  const pageTitle = getMenuLabel(menuId);
  const menuMeta = getMenuMeta(menuId);
  const permMeta = ROLE_PAGE_PERMISSIONS[role.id]?.[menuId];

  const availableTabs = permMeta?.allowedTabs ?? menuMeta?.mergedTabs;
  const [selectedTab, setSelectedTab] = useState<string | undefined>(
    context.activeTab ?? availableTabs?.[0]
  );

  useEffect(() => {
    setSelectedTab(context.activeTab ?? availableTabs?.[0]);
  }, [menuId, role.id, context.activeTab, availableTabs]);

  const actions = permMeta?.actions ?? ['查看'];
  const carriedPerson = context.selectedPersonId
    ? persons.find((p) => p.personId === context.selectedPersonId)
    : undefined;

  return (
    <div className="space-y-6">
      {actions.length > 0 && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          {actions.map((action) => {
            const Icon = ACTION_ICONS[action] ?? Eye;
            const isPrimary =
              action === '审核' ||
              action === '打分' ||
              action === '审定' ||
              action === '上传' ||
              action === '编辑' ||
              action === '维护';
            return (
              <button
                key={action}
                type="button"
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
                  isPrimary
                    ? 'bg-[#1D4ED8] text-white hover:bg-blue-800'
                    : 'border border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{action}</span>
              </button>
            );
          })}
        </div>
      )}

      {availableTabs && availableTabs.length > 0 && (
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          {availableTabs.map((tab) => {
            const isActive = selectedTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setSelectedTab(tab);
                  onUpdateContext({ ...context, activeTab: tab });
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
      )}

      {context.filterLabel && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs text-blue-950">
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 shrink-0 text-blue-700" />
            <span className="font-semibold">
              筛选条件：{context.filterLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateContext({
                menuId,
                activeTab: selectedTab,
              })
            }
            className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded px-2 py-1 text-xs font-medium text-blue-800 hover:bg-blue-100"
          >
            <X className="h-3.5 w-3.5" />
            <span>清除</span>
          </button>
        </div>
      )}

      {menuId === 'assessment_stats' && carriedPerson && (
        <div className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {carriedPerson.name} · 个人历年考核档案
            </h3>
          </div>
          <dl className="grid grid-cols-2 gap-4 px-5 py-4 text-xs sm:grid-cols-4">
            <div>
              <dt className="text-slate-400">人员编号</dt>
              <dd className="mt-1 font-mono text-slate-900">
                {carriedPerson.personCode}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">岗位类别 / 现任职务</dt>
              <dd className="mt-1 text-slate-900">
                {carriedPerson.postCategory} · {carriedPerson.currentPosition}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">所属街道 / 社区</dt>
              <dd className="mt-1 text-slate-900">
                {carriedPerson.street} · {carriedPerson.community}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">联系网格 / 任职时间</dt>
              <dd className="mt-1 font-mono text-slate-900">
                {carriedPerson.contactGrid} · {carriedPerson.tenureStartDate}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {context.selectedRecordId === TABLE5_ISSUE_SAMPLE.issueId &&
        menuId === 'issue_ledger' && (
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-3">
              <h3 className="text-sm font-semibold text-slate-900">
                {TABLE5_ISSUE_SAMPLE.issueId}
              </h3>
            </div>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 px-5 py-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-slate-400">类别</dt>
                <dd className="mt-0.5 text-slate-900">
                  {TABLE5_ISSUE_SAMPLE.category}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">处置层级 / 承办人</dt>
                <dd className="mt-0.5 text-slate-900">
                  {TABLE5_ISSUE_SAMPLE.handleLevel} · {TABLE5_ISSUE_SAMPLE.handler}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">状态</dt>
                <dd className="mt-0.5 font-medium text-emerald-700">
                  {TABLE5_ISSUE_SAMPLE.status}
                </dd>
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <dt className="text-slate-400">描述</dt>
                <dd className="mt-0.5 text-slate-900">
                  {TABLE5_ISSUE_SAMPLE.description}
                </dd>
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <dt className="text-slate-400">办理结果</dt>
                <dd className="mt-0.5 text-slate-900">
                  {TABLE5_ISSUE_SAMPLE.result}
                </dd>
              </div>
            </dl>
          </div>
        )}

      {context.selectedRecordId === TABLE16_EVIDENCE_SAMPLE.recordId &&
        (menuId === 'evidence_audit' || menuId === 'evidence_upload') && (
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-3">
              <h3 className="text-sm font-semibold text-slate-900">
                {TABLE16_EVIDENCE_SAMPLE.personName} ·{' '}
                {TABLE16_EVIDENCE_SAMPLE.community} ·{' '}
                {TABLE16_EVIDENCE_SAMPLE.cycle}
              </h3>
            </div>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 px-5 py-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-slate-400">应报 / 实报</dt>
                <dd className="mt-0.5 tabular-nums text-slate-900">
                  {TABLE16_EVIDENCE_SAMPLE.requiredCount} 项 /{' '}
                  {TABLE16_EVIDENCE_SAMPLE.submittedCount} 项
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">审核结论</dt>
                <dd className="mt-0.5 font-medium text-emerald-700">
                  {TABLE16_EVIDENCE_SAMPLE.conclusion}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">审核人 / 审核日期</dt>
                <dd className="mt-0.5 tabular-nums text-slate-900">
                  {TABLE16_EVIDENCE_SAMPLE.reviewer} ·{' '}
                  {TABLE16_EVIDENCE_SAMPLE.reviewDate}
                </dd>
              </div>
            </dl>
          </div>
        )}

      {context.selectedRecordId === 'COVERAGE-202612' &&
        menuId === 'visit_stats' && (
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-3">
              <h3 className="text-sm font-semibold text-slate-900">
                {TABLE4_COVERAGE_SAMPLE.street} ·{' '}
                {TABLE4_COVERAGE_SAMPLE.community} ·{' '}
                {TABLE4_COVERAGE_SAMPLE.gridCode}
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-4 px-5 py-4 text-xs sm:grid-cols-4">
              <div>
                <div className="text-slate-400">网格员</div>
                <div className="mt-1 font-medium text-slate-900">
                  {TABLE4_COVERAGE_SAMPLE.gridWorker}
                </div>
              </div>
              <div>
                <div className="text-slate-400">
                  {TABLE4_COVERAGE_SAMPLE.currentMonthLabel} / 累计已走访
                </div>
                <div className="mt-1 font-mono tabular-nums text-slate-900">
                  {TABLE4_COVERAGE_SAMPLE.currentMonthVisited} 户 /{' '}
                  {TABLE4_COVERAGE_SAMPLE.cumulativeVisited} 户
                </div>
              </div>
              <div>
                <div className="text-slate-400">应走访</div>
                <div className="mt-1 font-mono tabular-nums text-slate-900">
                  {TABLE4_COVERAGE_SAMPLE.targetHouseholds} 户
                </div>
              </div>
              <div>
                <div className="text-slate-400">覆盖率</div>
                <div className="mt-1 font-mono font-semibold tabular-nums text-blue-700">
                  {TABLE4_COVERAGE_SAMPLE.coverageRate.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        )}

      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <p className="text-sm text-slate-600">
          「{pageTitle}」功能页面待后续生成。
        </p>
        <div className="mt-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>返回首页</span>
          </button>
        </div>
      </div>
    </div>
  );
};
