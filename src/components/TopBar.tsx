import React from 'react';
import { Menu } from 'lucide-react';
import {
  MenuId,
  RoleDefinition,
  getMenuLabel,
  getParentGroup,
} from '../data/platformData';

interface TopBarProps {
  role: RoleDefinition;
  activeMenu: MenuId;
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  role,
  activeMenu,
  onOpenMobileMenu,
}) => {
  const parentGroup = activeMenu === 'home' ? undefined : getParentGroup(activeMenu);
  const pageTitle = getMenuLabel(activeMenu);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
            aria-label="打开导航菜单"
          >
            <Menu className="h-4 w-4" />
          </button>

          <nav
            aria-label="当前位置"
            className="flex min-w-0 items-center gap-2 text-sm text-slate-500"
          >
            <span className="hidden truncate sm:inline">社区工作者考核管理</span>
            {parentGroup && (
              <>
                <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
                  /
                </span>
                <span className="hidden truncate md:inline">{parentGroup.label}</span>
              </>
            )}
            <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
              /
            </span>
            <span className="truncate font-semibold text-slate-900">{pageTitle}</span>
          </nav>
        </div>

        <div className="flex shrink-0 items-center">
          <span className="truncate text-xs font-medium text-slate-600 sm:text-sm">
            {role.name} · {role.dataScope}
          </span>
        </div>
      </div>
    </header>
  );
};
