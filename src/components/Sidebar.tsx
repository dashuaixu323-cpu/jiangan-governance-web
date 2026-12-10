import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  FileWarning,
  Home,
  MapPin,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  GroupId,
  MENU_GROUPS,
  MenuId,
  ROLES,
  ROLE_VISIBLE_MENUS,
  RoleDefinition,
  RoleId,
} from '../data/platformData';

interface SidebarProps {
  role: RoleDefinition;
  onChangeRole: (roleId: RoleId) => void;
  activeMenu: MenuId;
  expandedGroups: Record<GroupId, boolean>;
  onToggleGroup: (groupId: GroupId, forceExpand?: boolean) => void;
  onSelectMenu: (menuId: MenuId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const GROUP_ICONS: Record<GroupId, React.ComponentType<{ className?: string }>> = {
  person_grid: Users,
  visit_manage: MapPin,
  issue_handle: FileWarning,
  assessment_manage: ClipboardCheck,
};

export const Sidebar: React.FC<SidebarProps> = ({
  role,
  onChangeRole,
  activeMenu,
  expandedGroups,
  onToggleGroup,
  onSelectMenu,
  mobileOpen,
  onCloseMobile,
}) => {
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const roleBoxRef = useRef<HTMLDivElement>(null);
  const visibleMenus = new Set(ROLE_VISIBLE_MENUS[role.id]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        roleBoxRef.current &&
        !roleBoxRef.current.contains(event.target as Node)
      ) {
        setRoleMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (menuId: MenuId) => {
    onSelectMenu(menuId);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-[#101E33] text-slate-200 select-none">
      <div className="border-b border-white/10 px-5 py-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-[15px] font-semibold leading-snug tracking-tight text-white">
              江岸区基层治理一体化管理平台
            </h1>
            <p className="mt-1.5 text-xs font-medium text-blue-300/90">
              社区工作者考核管理
            </p>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="关闭导航菜单"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="主导航">
        <button
          type="button"
          onClick={() => handleSelect('home')}
          aria-current={activeMenu === 'home' ? 'page' : undefined}
          className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-sm font-medium transition-colors ${
            activeMenu === 'home'
              ? 'bg-[#1D4ED8] text-white'
              : 'text-slate-200 hover:bg-white/8 hover:text-white'
          }`}
        >
          <Home className="h-4 w-4 shrink-0" />
          <span className="truncate">首页</span>
        </button>

        <div className="mt-2 space-y-1">
          {MENU_GROUPS.map((group) => {
            const visibleChildren = group.children.filter((child) =>
              visibleMenus.has(child.id)
            );
            if (visibleChildren.length === 0) return null;

            const isExpanded = expandedGroups[group.id];
            const hasActiveChild = visibleChildren.some(
              (child) => child.id === activeMenu
            );
            const GroupIcon = GROUP_ICONS[group.id];

            const handleGroupClick = () => {
              if (group.id === 'person_grid') {
                if (!isExpanded || !hasActiveChild) {
                  onToggleGroup(group.id, true);
                  if (!hasActiveChild && visibleMenus.has('person_archive')) {
                    handleSelect('person_archive');
                  }
                  return;
                }
              }
              onToggleGroup(group.id);
            };

            return (
              <div key={group.id} className="pt-1">
                <button
                  type="button"
                  onClick={handleGroupClick}
                  aria-expanded={isExpanded}
                  className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
                    hasActiveChild
                      ? 'text-white'
                      : 'text-slate-300 hover:bg-white/6 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <GroupIcon className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">{group.label}</span>
                  </span>
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                </button>

                {isExpanded && (
                  <ul className="mt-1 space-y-0.5 pl-4" role="list">
                    {visibleChildren.map((item) => {
                      const isActive = activeMenu === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => handleSelect(item.id)}
                            aria-current={isActive ? 'page' : undefined}
                            className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-[13.5px] transition-colors ${
                              isActive
                                ? 'bg-[#1D4ED8] font-medium text-white'
                                : 'text-slate-300 hover:bg-white/8 hover:text-white'
                            }`}
                          >
                            <span className="truncate">{item.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      <div
        className="relative border-t border-white/10 p-3"
        ref={roleBoxRef}
      >
        {roleMenuOpen && (
          <div
            role="listbox"
            aria-label="角色切换"
            className="absolute bottom-full left-3 right-3 z-50 mb-1.5 rounded-lg border border-slate-700 bg-[#0B1524] py-1 shadow-xl"
          >
            {ROLES.map((item) => {
              const isSelected = item.id === role.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChangeRole(item.id);
                    setRoleMenuOpen(false);
                    onCloseMobile();
                  }}
                  className={`flex w-full flex-col gap-0.5 px-3 py-2 text-left text-xs transition-colors ${
                    isSelected
                      ? 'bg-[#1D4ED8]/30 font-semibold text-white'
                      : 'text-slate-300 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <span>{item.name}</span>
                  <span className="truncate text-[11px] font-normal text-slate-400">
                    {item.dataScope}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={() => setRoleMenuOpen((prev) => !prev)}
          aria-expanded={roleMenuOpen}
          aria-haspopup="listbox"
          className="flex w-full items-center justify-between gap-2 rounded-md border border-white/12 bg-white/5 px-3 py-2.5 text-left transition-colors hover:bg-white/10"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <UserCheck className="h-4 w-4 shrink-0 text-blue-300" />
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-white">
                {role.name}
              </div>
              <div className="truncate text-[11px] text-slate-400">
                {role.dataScope}
              </div>
            </div>
          </div>
          <ChevronUp
            className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
              roleMenuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-[260px] shrink-0 border-r border-slate-800/40 lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[82vw] shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
