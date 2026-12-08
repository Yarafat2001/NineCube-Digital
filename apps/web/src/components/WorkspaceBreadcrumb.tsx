import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronRight, Home } from "lucide-react";

export interface BreadcrumbCrumb {
  label: string;
  onClick?: () => void;
}

export interface BreadcrumbModuleItem {
  id: string;
  label: string;
  detail: string;
  group: string;
}

interface BreadcrumbContextValue {
  setTrail: (items: BreadcrumbCrumb[], onModuleReset?: () => void) => void;
}

export const BreadcrumbContext = createContext<BreadcrumbContextValue>({
  setTrail: () => {}
});

/**
 * Allows workspace pages with internal tabs, selected departments, or detail
 * drawers to reflect their deeper path inside WorkspaceBreadcrumb.
 */
export function useBreadcrumbTrail(items: BreadcrumbCrumb[], onModuleReset?: () => void) {
  const { setTrail } = useContext(BreadcrumbContext);
  const itemsRef = useRef(items);
  const resetRef = useRef(onModuleReset);
  itemsRef.current = items;
  resetRef.current = onModuleReset;

  const signature = items.map((item) => `${item.label}:${item.onClick ? "1" : "0"}`).join("|");

  useEffect(() => {
    const wrappedItems = itemsRef.current.map((item, idx) => ({
      label: item.label,
      onClick: item.onClick ? () => itemsRef.current[idx]?.onClick?.() : undefined
    }));
    const wrappedReset = resetRef.current ? () => resetRef.current?.() : undefined;
    setTrail(wrappedItems, wrappedReset);
  }, [signature, setTrail]);

  useEffect(() => {
    return () => {
      setTrail([], undefined);
    };
  }, [setTrail]);
}

export function WorkspaceBreadcrumb({
  businessName,
  isSandbox,
  activeItem,
  siblingItems,
  subTrail,
  onModuleReset,
  onNavigate
}: {
  businessName: string;
  isSandbox?: boolean;
  activeItem: BreadcrumbModuleItem;
  siblingItems: BreadcrumbModuleItem[];
  subTrail: BreadcrumbCrumb[];
  onModuleReset?: () => void;
  onNavigate: (page: string) => void;
}) {
  const [groupMenuOpen, setGroupMenuOpen] = useState(false);
  const menuRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    setGroupMenuOpen(false);
  }, [activeItem.id]);

  useEffect(() => {
    if (!groupMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGroupMenuOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setGroupMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [groupMenuOpen]);

  const isHomePage = activeItem.id === "home" && subTrail.length === 0;
  const hasGroupMenu = siblingItems.length > 1;
  const hasSubTrail = subTrail.length > 0;

  return (
    <nav aria-label="Breadcrumb" className="no-print mb-3.5 sm:mb-4">
      <ol className="nc-text-xs flex flex-wrap items-center gap-x-1 gap-y-1 text-[#5A5552]">
        {/* Root Organization / Workspace Crumb */}
        <li className="inline-flex min-w-0 items-center">
          {isHomePage ? (
            <span className="inline-flex min-h-7 items-center gap-1.5 rounded-md px-1 font-medium text-[#5A5552]">
              <Home className="h-3.5 w-3.5 shrink-0 text-[#9A5200]" strokeWidth={1.75} aria-hidden="true" />
              <span className="max-w-[140px] truncate sm:max-w-[220px]">{businessName}</span>
              {isSandbox && (
                <span className="hidden font-mono-num text-[11px] text-[#7A736D] sm:inline">
                  (Sandbox)
                </span>
              )}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate("home")}
              title={`Go to ${businessName} Overview`}
              className="nc-transition inline-flex min-h-7 items-center gap-1.5 rounded-md px-1.5 font-medium text-[#5A5552] hover:bg-[#DFDAD1]/75 hover:text-[#141213]"
            >
              <Home className="h-3.5 w-3.5 shrink-0 text-[#9A5200]" strokeWidth={1.75} aria-hidden="true" />
              <span className="max-w-[130px] truncate sm:max-w-[220px]">{businessName}</span>
            </button>
          )}
        </li>

        <li aria-hidden="true" className="inline-flex items-center text-[#8E8780]">
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        </li>

        {/* Workspace Section Group Crumb (interactive sibling switcher when > 1 module in group) */}
        <li ref={menuRef} className="relative inline-flex min-w-0 items-center">
          {hasGroupMenu ? (
            <>
              <button
                type="button"
                aria-expanded={groupMenuOpen}
                aria-haspopup="menu"
                onClick={() => setGroupMenuOpen((open) => !open)}
                className={`nc-transition inline-flex min-h-7 items-center gap-1 whitespace-nowrap rounded-md px-1.5 font-medium ${
                  groupMenuOpen
                    ? "bg-[#DFDAD1] text-[#141213]"
                    : "text-[#5A5552] hover:bg-[#DFDAD1]/75 hover:text-[#141213]"
                }`}
              >
                <span className="max-w-[140px] truncate sm:max-w-none">{activeItem.group}</span>
                <ChevronDown
                  className={`h-3 w-3 shrink-0 text-[#7A736D] transition-transform duration-150 ${
                    groupMenuOpen ? "rotate-180 text-[#9A5200]" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {groupMenuOpen && (
                <div
                  role="menu"
                  aria-label={`${activeItem.group} sections`}
                  className="nc-neu-card absolute left-0 top-[calc(100%+6px)] z-40 w-[min(270px,calc(100vw-2rem))] rounded-xl p-1.5"
                >
                  <div className="nc-eyebrow px-2.5 py-1 text-[10px] text-[#7A736D]">
                    {activeItem.group}
                  </div>
                  <div className="space-y-0.5">
                    {siblingItems.map((sib) => {
                      const isCurrent = sib.id === activeItem.id;
                      return (
                        <button
                          key={sib.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setGroupMenuOpen(false);
                            if (sib.id === activeItem.id) {
                              onModuleReset?.();
                            } else {
                              onNavigate(sib.id);
                            }
                          }}
                          className={`nc-transition flex w-full flex-col rounded-lg px-2.5 py-2 text-left ${
                            isCurrent
                              ? "nc-nav-active-expanded text-[#141213]"
                              : "text-[#4B4644] hover:bg-[#EAE5DC]/75 hover:text-[#141213]"
                          }`}
                        >
                          <span className="nc-text-xs font-semibold">{sib.label}</span>
                          <span className="truncate text-[11px] text-[#6E6966]">{sib.detail}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            <span className="inline-flex min-h-7 items-center whitespace-nowrap px-1 font-medium text-[#5A5552]">
              {activeItem.group}
            </span>
          )}
        </li>

        <li aria-hidden="true" className="inline-flex items-center text-[#8E8780]">
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        </li>

        {/* Active Module Crumb */}
        <li className="inline-flex min-w-0 items-center">
          {hasSubTrail ? (
            onModuleReset ? (
              <button
                type="button"
                onClick={() => onModuleReset()}
                className="nc-transition inline-flex min-h-7 items-center whitespace-nowrap rounded-md px-1.5 font-medium text-[#5A5552] hover:bg-[#DFDAD1]/75 hover:text-[#141213]"
              >
                <span className="max-w-[160px] truncate sm:max-w-none">{activeItem.label}</span>
              </button>
            ) : (
              <span className="inline-flex min-h-7 items-center whitespace-nowrap px-1 font-medium text-[#5A5552]">
                <span className="max-w-[160px] truncate sm:max-w-none">{activeItem.label}</span>
              </span>
            )
          ) : (
            <span
              aria-current="page"
              className="inline-flex min-h-7 items-center whitespace-nowrap px-1 font-semibold text-[#141213]"
            >
              <span className="max-w-[180px] truncate sm:max-w-none">{activeItem.label}</span>
            </span>
          )}
        </li>

        {/* Optional Deeper Sub-Path Segments (Tabs, Selected Department, Active Order/Invoice) */}
        {subTrail.map((crumb, idx) => {
          const isLast = idx === subTrail.length - 1;
          return (
            <React.Fragment key={`${crumb.label}-${idx}`}>
              <li aria-hidden="true" className="inline-flex items-center text-[#8E8780]">
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
              </li>
              <li className="inline-flex min-w-0 items-center">
                {!isLast && crumb.onClick ? (
                  <button
                    type="button"
                    onClick={crumb.onClick}
                    className="nc-transition inline-flex min-h-7 items-center whitespace-nowrap rounded-md px-1.5 font-medium text-[#5A5552] hover:bg-[#DFDAD1]/75 hover:text-[#141213]"
                  >
                    <span className="max-w-[160px] truncate sm:max-w-none">{crumb.label}</span>
                  </button>
                ) : (
                  <span
                    aria-current={isLast ? "page" : undefined}
                    className={`inline-flex min-h-7 items-center whitespace-nowrap px-1 ${
                      isLast ? "font-semibold text-[#141213]" : "font-medium text-[#5A5552]"
                    }`}
                  >
                    <span className="max-w-[180px] truncate sm:max-w-none">{crumb.label}</span>
                  </span>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
