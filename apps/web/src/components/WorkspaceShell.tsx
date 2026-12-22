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
  RefreshCw,
  ScrollText,
  Search,
  Store,
  UserCircle2,
  Wallet,
  Zap
} from "lucide-react";
import { ACTIVE_CURRENCIES, AuthUser, CURRENCIES, CurrencyCode, MerchantEntitlements, Role } from "../lib/api";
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
    label: "Ask Guide",
    detail: "Live checks & quick actions",
    icon: Compass,
    roles: ["Owner", "Staff", "Inventory", "Customer"],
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
    id: "merchants",
    label: "My services & renewals",
    detail: "Owner-only plan, billing & reviews",
    icon: RefreshCw,
    roles: ["Owner"],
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

export const HQ_NAV_ITEMS: NavItem[] = [
  {
    id: "hq-dashboard",
    label: "Executive summary",
    detail: "Revenue, funnel, reviews & SLA",
    icon: Gauge,
    roles: ["Owner"],
    group: "Executive CMP"
  },
  {
    id: "hq-merchants",
    label: "Registered merchants",
    detail: "All clients, 360 reports & renewals",
    icon: Store,
    roles: ["Owner"],
    group: "Executive CMP"
  },
  {
    id: "hq-catalog",
    label: "Service catalog",
    detail: "Categories, pricing & availability",
    icon: Blocks,
    roles: ["Owner"],
    group: "Executive CMP"
  },
  {
    id: "hq-inbox",
    label: "Leads & tickets",
    detail: "Public leads, requests & outbox",
    icon: Headset,
    roles: ["Owner"],
    group: "Executive CMP"
  },
  {
    id: "audit",
    label: "Platform audit logs",
    detail: "Immutable HQ & tenant diffs",
    icon: ScrollText,
    roles: ["Owner"],
    group: "Executive CMP"
  },
  {
    id: "assistant",
    label: "Ask Guide",
    detail: "AI assistant & quick checks",
    icon: Compass,
    roles: ["Owner"],
    group: "Account"
  },
  {
    id: "account",
    label: "HQ account",
    detail: "Platform Admin identity",
    icon: UserCircle2,
    roles: ["Owner"],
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
  entitlements,
  page,
  currency,
  onCurrencyChange,
  onNavigate,
  onLogout,
  onToast,
  children
}: {
  user: AuthUser;
  entitlements?: MerchantEntitlements | null;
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

  const isHqAdmin = Boolean(user.isPlatformAdmin);
  const activePool = isHqAdmin ? HQ_NAV_ITEMS : NAV_ITEMS;
  const hiddenSet = new Set(isHqAdmin ? [] : (entitlements?.hiddenModules || []));
  const allowedSet = !isHqAdmin && Array.isArray(entitlements?.allowedRoutes)
    ? new Set(entitlements.allowedRoutes)
    : null;
  const labelOverrides = isHqAdmin ? {} : (entitlements?.moduleLabels || {});
  const visibleItems = activePool
    .filter(
      (item) =>
        item.roles.includes(user.role) &&
        !hiddenSet.has(item.id) &&
        (!allowedSet || allowedSet.has(item.id))
    )
    .map((item) =>
      labelOverrides[item.id] ? { ...item, label: labelOverrides[item.id] } : item
    );
  const activeNavItem =
    visibleItems.find((item) => item.id === page) ||
    activePool.find((item) => item.id === page) || {
      id: page,
      label: page,
      detail: "",
      icon: Home,
      roles: [user.role],
      group: "Start" as const
    };
  const siblingGroupItems = visibleItems.filter((item) => item.group === activeNavItem.group);
  const groups: NavItem["group"][] = isHqAdmin
    ? ["Executive CMP", "Account"]
    : ["Start", "Run my business", "Executive CMP", "Account"];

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
      {/* Executive Corporate Topbar */}
      <header className="no-print z-30 flex h-[60px] shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#141112]/96 px-3.5 text-[#F3EFEA] backdrop-blur-md sm:px-5 lg:px-6">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand navigation sidebar" : "Minimize navigation sidebar"}
            aria-expanded={!collapsed}
            className="hidden h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#A39B93] transition-colors hover:bg-white/[0.07] hover:text-white md:inline-flex"
          >
            {collapsed ? <PanelLeftOpen className="h-[17px] w-[17px]" strokeWidth={1.6} /> : <PanelLeftClose className="h-[17px] w-[17px]" strokeWidth={1.6} />}
          </button>

          <div className="flex min-w-0 items-center gap-2.5">
            <CubeMark size={26} darkPanel />
            <div className="min-w-0 flex items-center gap-2.5">
              <span className="truncate font-sans text-[15px] font-bold tracking-[-0.03em] text-white">
                <span className="text-[#F59626]">Nine</span>Cube
              </span>
              <span aria-hidden="true" className="hidden h-4 w-px bg-white/[0.14] sm:inline-block" />
              <div className="hidden min-w-0 items-center gap-2 sm:flex">
                <span className="truncate text-[12.5px] font-medium text-[#DED8D0]">
                  {isHqAdmin ? "Platform HQ" : user.businessName}
                </span>
                <span className="hidden truncate rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-[#9A928B] lg:inline-block">
                  {isHqAdmin
                    ? "Admin Control"
                    : user.isSandbox
                      ? "24h Sandbox"
                      : (entitlements?.profileLabel || "Merchant Portal")}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            aria-label="Open command bar"
            className="hidden h-9 cursor-pointer items-center gap-2 rounded-lg border border-white/[0.09] bg-white/[0.04] px-3 text-[12px] text-[#A8A097] transition-colors hover:border-white/[0.18] hover:bg-white/[0.07] hover:text-white md:inline-flex"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Jump to...</span>
            <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono-num text-[10.5px] text-[#A8A097]">Ctrl K</kbd>
          </button>

          <select
            aria-label="Display currency"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            className="h-9 cursor-pointer rounded-lg border border-white/[0.09] bg-white/[0.04] px-2.5 font-mono-num text-[12px] font-medium text-[#EAE4DC] transition-colors hover:border-white/[0.18] focus:border-[#F59626] focus:outline-none"
          >
            {ACTIVE_CURRENCIES.map((c) => (
              <option key={c} value={c} className="bg-[#1C191A] text-white">{c}</option>
            ))}
          </select>

          {!isHqAdmin && (
            <button
              type="button"
              onClick={() => setQuickDrawerOpen(true)}
              aria-label="Open instant merchant billing and inventory audit drawer"
              title="Open instant merchant billing and inventory audit drawer (Alt+Q)"
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#F59626] px-3 text-[12px] font-semibold text-[#141112] transition-colors hover:bg-[#E58A1E]"
            >
              <Zap className="h-3.5 w-3.5" strokeWidth={2} />
              <span className="hidden sm:inline">Quick actions</span>
              <span className="inline sm:hidden">Desk</span>
              <kbd className="hidden rounded bg-black/15 px-1 py-0.5 font-mono-num text-[10px] font-bold text-[#141112] xl:inline">
                Alt+Q
              </kbd>
            </button>
          )}

          <span aria-hidden="true" className="mx-0.5 hidden h-5 w-px bg-white/[0.12] lg:inline-block" />

          <span className="hidden items-center rounded-md border border-[#F59626]/30 bg-[#F59626]/12 px-2.5 py-1 text-[11px] font-semibold text-[#F6B45E] lg:inline-flex">
            {isHqAdmin ? "Platform Admin" : (entitlements?.departmentScope || user.role)}
          </span>

          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            aria-label="Help"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-[12px] font-medium text-[#C7C0B8] transition-colors hover:bg-white/[0.07] hover:text-white sm:w-auto sm:px-2.5"
          >
            <HelpCircle className="h-4 w-4" strokeWidth={1.6} />
            <span className="hidden sm:inline">Help</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-[12px] font-medium text-[#C7C0B8] transition-colors hover:bg-white/[0.07] hover:text-white sm:w-auto sm:px-2.5"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.6} />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      {/* Static Sidebar + Dynamic Scrolling Page Container */}
      <div className="nc-print-body flex min-h-0 flex-1 overflow-hidden">
        <aside
          className={`no-print nc-thin-scroll hidden h-full shrink-0 flex-col justify-between overflow-y-auto border-r border-white/[0.07] bg-gradient-to-b from-[#171415] via-[#1B1718] to-[#141112] text-[#E6E0D8] shadow-[4px_0_24px_-12px_rgba(0,0,0,0.45)] transition-[width] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] md:flex ${
            collapsed ? "w-16 px-2 py-3.5" : "w-60 p-3.5 xl:w-64 xl:p-4"
          }`}
        >
          <div>
            <nav aria-label="Workspace navigation" className="space-y-5">
              {groups.map((grp, gIdx) => {
                const items = visibleItems.filter((i) => i.group === grp);
                if (!items.length) return null;
                const displayGroup = isHqAdmin
                  ? (grp === "Executive CMP" ? "Platform HQ" : grp)
                  : (entitlements?.groupLabels?.[grp] || grp);
                return (
                  <div key={grp}>
                    {!collapsed ? (
                      <div className="mb-2 px-2.5 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#9A928B]">
                        {displayGroup}
                      </div>
                    ) : (
                      gIdx > 0 && <div className="mx-auto my-2.5 h-px w-6 bg-white/10" />
                    )}
                    <div className={collapsed ? "space-y-1.5" : "space-y-1"}>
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
                            className={`nc-transition relative flex w-full cursor-pointer items-center rounded-xl text-left text-[13.5px] ${
                              collapsed ? "mx-auto h-10 w-10 justify-center px-0" : "min-h-10 gap-2.5 px-2.5"
                            } ${
                              active
                                ? "border border-[#F59626]/40 bg-[#F59626]/14 font-semibold text-white shadow-[0_6px_18px_-8px_rgba(245,150,38,0.5)]"
                                : "border border-transparent text-[#CFC8C0] hover:bg-white/[0.06] hover:text-white"
                            }`}
                          >
                            {active && !collapsed && (
                              <span
                                aria-hidden="true"
                                className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#F59626]"
                              />
                            )}
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                active
                                  ? "bg-[#F59626] text-[#141112]"
                                  : "bg-white/[0.05] text-[#B8B0A7]"
                              }`}
                            >
                              <Icon className="h-[15px] w-[15px]" strokeWidth={active ? 2.1 : 1.7} />
                            </span>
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
            <div className="mt-6 rounded-xl border border-white/[0.08] bg-white/[0.04] p-3 text-[11.5px] text-[#B5AEA7]">
              <div className="flex items-center justify-between gap-2">
                <span>Access</span>
                <span className="rounded-md bg-[#F59626]/15 px-2 py-0.5 font-semibold text-[#F59626]">
                  {isHqAdmin ? "Platform Admin" : (entitlements?.departmentScope || user.role)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#8E8780]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
                <span>Audit-logged workspace</span>
              </div>
            </div>
          )}
        </aside>

        <main ref={mainRef} className="nc-print-main nc-thin-scroll min-h-0 min-w-0 flex-1 overflow-y-auto px-3 pb-28 pt-4 sm:px-5 sm:pb-16 sm:pt-6 lg:px-7">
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
        className="no-print nc-glass-light z-30 flex shrink-0 items-center gap-1 overflow-x-auto rounded-none border-x-0 border-b-0 px-2 pb-[max(0.375rem,env(safe-area-inset-bottom))] pt-1.5 md:hidden"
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
