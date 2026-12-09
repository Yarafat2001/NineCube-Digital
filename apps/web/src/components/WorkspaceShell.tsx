import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Blocks,
  Building2,
  Compass,
  Gauge,
  Globe2,
  Headset,
  Home,
  HelpCircle,
  ListChecks,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Plug,
  Receipt,
  ScrollText,
  Search,
  Store,
  UserCircle2,
  Wallet,
  Zap
} from "lucide-react";
import { ACTIVE_CURRENCIES, AuthUser, CURRENCIES, CurrencyCode, Role } from "../lib/api";
import { prefetchRouteData } from "../lib/routePreload";
import { CubeMark, ModalDialog } from "./CubeMark";
import { BreadcrumbContext, BreadcrumbCrumb, WorkspaceBreadcrumb } from "./WorkspaceBreadcrumb";
import { QuickActionsDrawer, QuickActionsTab } from "./QuickActionsDrawer";

export interface NavItem {
  id: string;
  label: string;
  detail: string;
  icon: React.ComponentType<any>;
  roles: Role[];
  group: "Start" | "Run my business" | "Executive CMP" | "Account";
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: "home",
    label: "Overview",
    detail: "Checklist, alerts & live KPIs",
    icon: Home,
    roles: ["Owner", "Staff", "Inventory", "Customer"],
    group: "Start"
  },
  {
    id: "solutions",
    label: "Find tools & services",
    detail: "8 SaaS + 14 custom services",
    icon: Blocks,
    roles: ["Owner", "Staff"],
    group: "Start"
  },
  {
    id: "assistant",
    label: "Ask the Guide",
    detail: "Live checks & quick actions",
    icon: Compass,
    roles: ["Owner", "Staff", "Inventory"],
    group: "Start"
  },
  {
    id: "store",
    label: "My online shop",
    detail: "SKUs, stock ledger & Steadfast",
    icon: Store,
    roles: ["Owner", "Staff", "Inventory", "Customer"],
    group: "Run my business"
  },
  {
    id: "billing",
    label: "Billing & invoices",
    detail: "Invoices, pay links & settlements",
    icon: Receipt,
    roles: ["Owner", "Staff", "Customer"],
    group: "Run my business"
  },
  {
    id: "departments",
    label: "Teams & budgets",
    detail: "7 teams, KPIs & projects",
    icon: Building2,
    roles: ["Owner", "Staff"],
    group: "Run my business"
  },
  {
    id: "tickets",
    label: "Customer help desk",
    detail: "Support queue & order tickets",
    icon: Headset,
    roles: ["Owner", "Staff", "Customer"],
    group: "Run my business"
  },
  {
    id: "cmp",
    label: "CMP executive cockpit",
    detail: "Dark Layer 4 metrics & alerts",
    icon: Gauge,
    roles: ["Owner"],
    group: "Executive CMP"
  },
  {
    id: "finance",
    label: "Money & profit",
    detail: "SQL revenue, expenses & margin",
    icon: Wallet,
    roles: ["Owner"],
    group: "Executive CMP"
  },
  {
    id: "connectors",
    label: "Connectors hub",
    detail: "WooCommerce, Stripe, Steadfast",
    icon: Plug,
    roles: ["Owner"],
    group: "Executive CMP"
  },
  {
    id: "club",
    label: "Merchant Club",
    detail: "Verified B2B trade network",
    icon: Globe2,
    roles: ["Owner", "Staff"],
    group: "Executive CMP"
  },
  {
    id: "audit",
    label: "Audit logs",
    detail: "Immutable actor & diff trail",
    icon: ScrollText,
    roles: ["Owner"],
    group: "Executive CMP"
  },
  {
    id: "activation",
    label: "Getting started",
    detail: "4-step launch checklist",
    icon: ListChecks,
    roles: ["Owner", "Staff", "Inventory"],
    group: "Account"
  },
  {
    id: "account",
    label: "My account",
    detail: "Profile & RBAC role scope",
    icon: UserCircle2,
    roles: ["Owner", "Staff", "Inventory", "Customer"],
    group: "Account"
  }
];

const GLOSSARY_PREVIEW: [string, string][] = [
  ["Minor units", "All amounts stored as exact integers + currency code (no floating-point errors)."],
  ["3-way reconciliation", "Matching storefront/connector orders to courier scans and gateway IPN settlements."],
  ["CCE v1 (Layer 3)", "NineCube's Connector Engine syncing WooCommerce, Stripe, SSLCommerz and Steadfast."],
  ["Audit logs", "Immutable record of every stock lock, voided invoice, expense, and RBAC login."]
];

export function WorkspaceShell({
  user,
  page,
  currency,
  onCurrencyChange,
  onNavigate,
  onLogout,
  onToast,
  children
}: {
  user: AuthUser;
  page: string;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  onNavigate: (page: string) => void;
  onLogout: () => Promise<void>;
  onToast?: (msg: string) => void;
  children: React.ReactNode;
}) {
  const [quickDrawerOpen, setQuickDrawerOpen] = useState(false);
  const [quickDrawerTab, setQuickDrawerTab] = useState<QuickActionsTab>("billing");
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [helpOpen, setHelpOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem("nc_sidebar_collapsed") === "1";
    } catch {
      return false;
    }
  });
  const [hoverInfo, setHoverInfo] = useState<{ item: NavItem; top: number; left: number } | null>(null);
  const [subTrail, setSubTrail] = useState<BreadcrumbCrumb[]>([]);
  const [moduleResetFn, setModuleResetFn] = useState<(() => void) | undefined>(undefined);
  const mainRef = useRef<HTMLElement | null>(null);

  const setTrail = useCallback((items: BreadcrumbCrumb[], onModuleReset?: () => void) => {
    setSubTrail(items);
    setModuleResetFn(() => onModuleReset);
  }, []);

  const breadcrumbContextValue = useMemo(() => ({ setTrail }), [setTrail]);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(user.role));
  const activeNavItem =
    visibleItems.find((item) => item.id === page) ||
    NAV_ITEMS.find((item) => item.id === page) || {
      id: page,
      label: page,
      detail: "",
      icon: Home,
      roles: [user.role],
      group: "Start" as const
    };
  const siblingGroupItems = visibleItems.filter((item) => item.group === activeNavItem.group);
  const groups: NavItem["group"][] = ["Start", "Run my business", "Executive CMP", "Account"];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
      } else if (e.altKey && e.key.toLowerCase() === "q") {
        e.preventDefault();
        setQuickDrawerOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onOpenQuick = (e: any) => {
      const requestedTab = e?.detail?.tab;
      if (requestedTab === "billing" || requestedTab === "inventory") {
        setQuickDrawerTab(requestedTab);
      }
      setQuickDrawerOpen(true);
    };
    window.addEventListener("nc:open-quick-actions", onOpenQuick);
    return () => window.removeEventListener("nc:open-quick-actions", onOpenQuick);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("nc_sidebar_collapsed", next ? "1" : "0");
      } catch {}
      setHoverInfo(null);
      return next;
    });
  };

  const handleHoverEnter = (item: NavItem, el: HTMLElement) => {
    prefetchRouteData(item.id, user.role);
    if (!collapsed) return;
    const rect = el.getBoundingClientRect();
    setHoverInfo({
      item,
      top: Math.max(72, Math.min(window.innerHeight - 84, rect.top + rect.height / 2)),
      left: rect.right + 10
    });
  };

  const cmdFiltered = visibleItems.filter(
    (i) => i.label.toLowerCase().includes(cmdQuery.toLowerCase()) || i.detail.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  return (
    <div className="nc-print-shell flex h-dvh flex-col overflow-hidden text-[#1E1B1C]">
      {/* Static Smoked Glass Topbar */}
      <header className="no-print nc-glass-dark nc-header-row z-30 flex shrink-0 items-center justify-between gap-2.5 border-b-2 border-b-[#F59626] px-3.5 text-[#F3EFEA] sm:px-5 lg:px-7">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand navigation sidebar" : "Minimize navigation sidebar"}
            aria-expanded={!collapsed}
            className="hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[rgba(239,233,222,0.14)] bg-[#1C191A] text-[#B5AEA7] hover:border-[#F59626] hover:text-white md:inline-flex"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" strokeWidth={1.5} /> : <PanelLeftClose className="h-4 w-4" strokeWidth={1.5} />}
          </button>
          <CubeMark size={30} darkPanel />
          <div className="min-w-0">
            <div className="nc-text-sm truncate font-semibold leading-none tracking-[-0.01em]">
              <span className="text-[#F59626]">Nine</span>Cube
            </div>
            <div className="nc-text-xs mt-1 hidden truncate text-[#8E8780] sm:block">
              {user.businessName} · {user.isSandbox ? "24h Sandbox" : "Hub"}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Responsive Quick Actions Drawer Trigger */}
          <button
            type="button"
            onClick={() => setQuickDrawerOpen(true)}
            aria-label="Open instant merchant billing and inventory audit drawer"
            title="Open instant merchant billing and inventory audit drawer (Alt+Q)"
            className="nc-neu-accent nc-btn-press nc-text-xs inline-flex min-h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 font-semibold text-[#141112] sm:min-h-11 sm:px-3"
          >
            <Zap className="h-3.5 w-3.5 text-[#141112]" />
            <span className="hidden sm:inline">Quick actions</span>
            <span className="inline sm:hidden">Desk</span>
            <kbd className="hidden rounded bg-black/18 px-1 py-0.2 font-mono-num text-[10.5px] font-bold text-[#141112] xl:inline">
              Alt+Q
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            aria-label="Open command bar"
            className="nc-text-xs hidden min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-[rgba(239,233,222,0.14)] bg-[#1C191A] px-3 text-[#B5AEA7] hover:border-[#F59626] md:inline-flex"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Jump to...</span>
            <kbd className="rounded bg-[#262223] px-1.5 py-0.5 font-mono-num text-[11px] text-[#8E8780]">Ctrl K</kbd>
          </button>

          <select
            aria-label="Display currency"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            className="nc-text-xs min-h-10 cursor-pointer rounded-lg border border-[rgba(239,233,222,0.14)] bg-[#1C191A] px-2.5 font-mono-num text-[#F3EFEA] sm:min-h-11"
          >
            {ACTIVE_CURRENCIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <span className="nc-text-xs hidden rounded-md bg-[#262223] px-2.5 py-1.5 font-medium text-[#F59626] lg:inline-block">
            {user.role}
          </span>

          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="nc-text-xs inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[rgba(239,233,222,0.14)] px-2.5 text-[#F3EFEA] hover:bg-[#262223] sm:min-h-11 sm:px-3"
          >
            <HelpCircle className="h-4 w-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">Help</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="nc-text-xs inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[rgba(239,233,222,0.14)] px-2.5 text-[#F3EFEA] hover:bg-[#262223] sm:min-h-11 sm:px-3"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      {/* Static Sidebar + Dynamic Scrolling Page Container */}
      <div className="nc-print-body flex min-h-0 flex-1 overflow-hidden">
        <aside
          className={`no-print nc-glass-light nc-thin-scroll hidden h-full shrink-0 flex-col justify-between overflow-y-auto rounded-none border-y-0 border-l-0 transition-[width] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] md:flex ${
            collapsed ? "w-16 px-2 py-3.5" : "w-56 p-3.5 xl:w-64 xl:p-4"
          }`}
        >
          <div>
            <nav aria-label="Workspace navigation" className="space-y-4">
              {groups.map((grp, gIdx) => {
                const items = visibleItems.filter((i) => i.group === grp);
                if (!items.length) return null;
                return (
                  <div key={grp}>
                    {!collapsed ? (
                      <div className="nc-text-xs mb-1.5 px-2.5 font-medium text-[#6B6C6E]">{grp}</div>
                    ) : (
                      gIdx > 0 && <div className="mx-auto my-2 h-px w-6 bg-[#E3E0DB]" />
                    )}
                    <div className={collapsed ? "space-y-1.5" : "space-y-0.5"}>
                      {items.map((item) => {
                        const active = page === item.id;
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setHoverInfo(null);
                              onNavigate(item.id);
                            }}
                            onMouseEnter={(e) => handleHoverEnter(item, e.currentTarget)}
                            onMouseLeave={() => setHoverInfo(null)}
                            onFocus={(e) => handleHoverEnter(item, e.currentTarget)}
                            onBlur={() => setHoverInfo(null)}
                            aria-label={item.label}
                            aria-current={active ? "page" : undefined}
                            className={`nc-transition nc-text-sm flex w-full cursor-pointer items-center rounded-xl text-left ${
                              collapsed ? "mx-auto h-10 w-10 justify-center px-0" : "min-h-10 gap-2.5 px-2.5"
                            } ${
                              active
                                ? collapsed
                                  ? "nc-nav-active-icon font-semibold text-[#141112]"
                                  : "nc-nav-active-expanded font-semibold text-[#1E1B1C]"
                                : "text-[#55514F] hover:bg-[#EAE5DC]/70 hover:text-[#1E1B1C]"
                            }`}
                          >
                            <Icon
                              className={`h-[17px] w-[17px] shrink-0 ${
                                active ? (collapsed ? "text-[#141112]" : "text-[#B86500]") : "text-[#6B6C6E]"
                              }`}
                              strokeWidth={active ? 2 : 1.6}
                            />
                            {!collapsed && <span className="truncate">{item.label}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </nav>
          </div>

          {!collapsed && (
            <div className="nc-text-xs mt-6 border-t border-[#E3E0DB] pt-4 text-[#6B6C6E]">
              Role: <strong className="text-[#1E1B1C]">{user.role}</strong>
              <div className="mt-0.5">100% recordable ledger active</div>
            </div>
          )}
        </aside>

        <main ref={mainRef} className="nc-print-main nc-thin-scroll min-h-0 min-w-0 flex-1 overflow-y-auto px-3.5 pb-24 pt-5 sm:px-5 sm:pb-16 sm:pt-6 lg:px-7">
          <BreadcrumbContext.Provider value={breadcrumbContextValue}>
            <div className="nc-ws-container">
              <WorkspaceBreadcrumb
                businessName={user.businessName}
                isSandbox={user.isSandbox}
                activeItem={activeNavItem}
                siblingItems={siblingGroupItems}
                subTrail={subTrail}
                onModuleReset={moduleResetFn}
                onNavigate={onNavigate}
              />
              {children}
            </div>
          </BreadcrumbContext.Provider>
        </main>
      </div>

      {/* Compact Hover Tooltip in Minimized Icon-Only Rail */}
      {collapsed && hoverInfo && (
        <div
          role="tooltip"
          style={{ top: hoverInfo.top, left: hoverInfo.left }}
          className="pointer-events-none fixed z-50 hidden max-w-[210px] -translate-y-1/2 rounded-lg border border-[rgba(255,255,255,0.14)] bg-[#141112]/95 px-2.5 py-1.5 text-[#F3EFEA] shadow-lg backdrop-blur-md md:block"
        >
          <div className="text-[12.5px] font-medium leading-tight text-[#F3EFEA]">{hoverInfo.item.label}</div>
          <div className="mt-0.5 text-[11px] leading-snug text-[#B5AEA7]">{hoverInfo.item.detail}</div>
        </div>
      )}

      {/* Static Mobile Bottom Frosted Glass Dock (>=44px tap targets, all role-permitted items reachable) */}
      <nav
        aria-label="Mobile workspace navigation"
        className="no-print nc-glass-light z-30 flex shrink-0 items-center gap-1 overflow-x-auto rounded-none border-x-0 border-b-0 px-2 py-1.5 md:hidden"
      >
        {visibleItems.map((item) => {
          const active = page === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 min-w-[74px] shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg px-2 text-[11px] font-medium ${
                active ? "bg-[#FFF3E3] font-semibold text-[#A85F00]" : "text-[#55514F]"
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={active ? 2 : 1.5} />
              <span className="max-w-[68px] truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Cmd+K Command Palette */}
      <ModalDialog open={cmdOpen} onOpenChange={setCmdOpen} title="Quick command" description="Jump directly to any role-permitted NineCube module.">
        <input
          autoFocus
          value={cmdQuery}
          onChange={(e) => setCmdQuery(e.target.value)}
          placeholder="Type a module or capability..."
          className="nc-neu-input nc-body min-h-11 w-full rounded-lg px-3"
        />
        <div className="mt-3 max-h-64 divide-y divide-[#E3E0DB] overflow-y-auto">
          {cmdFiltered.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  setCmdOpen(false);
                  setCmdQuery("");
                }}
                className="nc-text-sm flex min-h-12 w-full cursor-pointer items-center gap-3 px-2 py-2 text-left hover:bg-[#F7F5F2]"
              >
                <Icon className="h-4 w-4 shrink-0 text-[#A85F00]" />
                <div className="min-w-0 flex-1">
                  <div className="font-medium">{item.label}</div>
                  <div className="nc-text-xs truncate text-[#6B6C6E]">{item.detail}</div>
                </div>
                <span className="nc-text-xs shrink-0 text-[#6B6C6E]">{item.group}</span>
              </button>
            );
          })}
        </div>
      </ModalDialog>

      {/* Plain-English Glossary Modal */}
      <ModalDialog open={helpOpen} onOpenChange={setHelpOpen} title="Plain-words glossary & RBAC summary">
        <div className="divide-y divide-[#E3E0DB]">
          {GLOSSARY_PREVIEW.map(([term, def]) => (
            <div key={term} className="py-3">
              <div className="nc-text-sm font-semibold text-[#1E1B1C]">{term}</div>
              <div className="nc-text-sm mt-0.5 text-[#55514F]">{def}</div>
            </div>
          ))}
        </div>
      </ModalDialog>

      {/* Responsive Quick-Actions Drawer */}
      <QuickActionsDrawer
        open={quickDrawerOpen}
        onClose={() => setQuickDrawerOpen(false)}
        user={user}
        currency={currency}
        onToast={onToast}
        onNavigate={onNavigate}
        initialTab={quickDrawerTab}
      />
    </div>
  );
}
