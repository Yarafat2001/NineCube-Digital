import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCheck,
  Copy,
  CornerDownLeft,
  ExternalLink,
  GripVertical,
  Loader2,
  Maximize2,
  MessageSquare,
  Minimize2,
  PanelRightClose,
  PanelRightOpen,
  Send,
  Sparkles,
  Trash2,
  X
} from "lucide-react";
import { api, AuthUser } from "../lib/api";
import {
  canAccessWorkspaceRoute,
  fallbackGuestReply,
  formatGuideTime,
  guestWelcome,
  GUIDE_MAX_LENGTH,
  GuideAction,
  GuideMsg,
  guidePrompts,
  normalizeGuideMessage,
  workspaceWelcome
} from "../lib/guide";
import { CubeMark } from "./CubeMark";
import { GuideMessageBody } from "./GuideMessageBody";

const GUEST_STORAGE_KEY = "nc_guide_guest_v3";
const GUIDE_POS_KEY = "nc_guide_pos_v1";

type GuidePos = { x: number; y: number };

function readGuidePos(): GuidePos | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(GUIDE_POS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Number.isFinite(parsed?.x) && Number.isFinite(parsed?.y)
      ? { x: parsed.x, y: parsed.y }
      : null;
  } catch {
    return null;
  }
}

function saveGuidePos(pos: GuidePos) {
  try {
    window.localStorage.setItem(GUIDE_POS_KEY, JSON.stringify(pos));
  } catch {
    // Position persistence is optional; dragging still works in memory.
  }
}

function clampGuidePos(x: number, y: number, width: number, height: number): GuidePos {
  const margin = 8;
  const maxX = Math.max(margin, window.innerWidth - width - margin);
  const maxY = Math.max(margin, window.innerHeight - height - margin);
  return {
    x: Math.min(Math.max(x, margin), maxX),
    y: Math.min(Math.max(y, margin), maxY)
  };
}

function readGuestMessages(): GuideMsg[] {
  if (typeof window === "undefined") return [];
  try {
    // Evict old storage keys from previous turns so stale claims are never restored
    window.sessionStorage.removeItem("nc_guide_guest_v1");
    window.sessionStorage.removeItem("nc_guide_guest_v2");
    const raw = window.sessionStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeGuideMessage)
      .filter((m) => m.text && !m.welcome && !/Merchant Club/i.test(m.text));
  } catch {
    return [];
  }
}

function writeGuestMessages(messages: GuideMsg[]) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(messages.slice(-40)));
  } catch {
    // Storage can be blocked; the conversation still works in memory.
  }
}

function initials(name?: string) {
  const parts = String(name || "You").trim().split(/\s+/);
  return `${parts[0]?.[0] || "Y"}${parts[1]?.[0] || ""}`.toUpperCase();
}

function TypingDots() {
  return (
    <span className="flex items-center gap-1 py-0.5" aria-label="Guide is typing">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#A85F00]"
          style={{ animationDelay: `${i * 140}ms`, animationDuration: "900ms" }}
        />
      ))}
    </span>
  );
}

export function FloatingGuideWidget({
  user,
  onNavigateWorkspace,
  onGoAuth,
  onGoSignUp,
  onTrySandbox,
  onOpenFullPage,
  onToast
}: {
  user: AuthUser | null;
  onNavigateWorkspace?: (page: string) => void;
  onGoAuth?: () => void;
  onGoSignUp?: () => void;
  onTrySandbox?: () => Promise<void>;
  onOpenFullPage?: () => void;
  onToast?: (msg: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<GuideMsg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [docked, setDocked] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pos, setPos] = useState<GuidePos | null>(readGuidePos);
  const [autoPos, setAutoPos] = useState<GuidePos | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const lastUserTextRef = useRef("");
  const rootRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef<GuidePos | null>(pos);
  const dragRef = useRef<{
    pointerId: number;
    dx: number;
    dy: number;
    width: number;
    height: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const sessionKey = user?.userId || "guest";
  const sessionKeyRef = useRef(sessionKey);

  useEffect(() => {
    posRef.current = pos;
  }, [pos]);

  // Keep a saved position inside the viewport after the panel resizes.
  useLayoutEffect(() => {
    if (expanded || docked) return;
    const el = rootRef.current;
    const p = posRef.current;
    if (!el || !p) return;
    const rect = el.getBoundingClientRect();
    const next = clampGuidePos(p.x, p.y, rect.width, rect.height);
    if (next.x !== p.x || next.y !== p.y) {
      setPos(next);
      saveGuidePos(next);
    }
  }, [open, expanded, docked]);

  // Keep the widget on screen when the window is resized.
  useEffect(() => {
    if (expanded || docked) return;
    const onResize = () => {
      const el = rootRef.current;
      const p = posRef.current;
      if (!el || !p) return;
      const rect = el.getBoundingClientRect();
      const next = clampGuidePos(p.x, p.y, rect.width, rect.height);
      if (next.x !== p.x || next.y !== p.y) setPos(next);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [expanded, docked]);

  useEffect(() => {
    if (expanded || open) {
      setAutoPos(null);
      return;
    }

    let frame = 0;
    const updatePosition = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const launcher = rootRef.current;
        const avoidRects = Array.from(
          document.querySelectorAll<HTMLElement>("[data-guide-avoid]")
        ).map((element) => element.getBoundingClientRect());
        if (!launcher || !avoidRects.length) {
          setAutoPos((current) => current ? null : current);
          return;
        }

        const rect = launcher.getBoundingClientRect();
        const defaultX = window.innerWidth - rect.width - 20;
        const defaultY = window.innerHeight - rect.height - 20;
        const overlaps = (x: number, y: number) =>
          avoidRects.some((avoidRect) =>
            avoidRect.bottom > 0 &&
            avoidRect.top < window.innerHeight &&
            x < avoidRect.right &&
            x + rect.width > avoidRect.left &&
            y < avoidRect.bottom &&
            y + rect.height > avoidRect.top
          );

        if (!overlaps(pos?.x ?? defaultX, pos?.y ?? defaultY)) {
          setAutoPos((current) => current ? null : current);
          return;
        }

        const headerBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
        const alternatives: Array<[number, number]> = pos
          ? [
              [defaultX, defaultY],
              [20, defaultY],
              [defaultX, headerBottom + 12],
              [20, headerBottom + 12],
            ]
          : [
              [defaultX, headerBottom + 12],
              [20, headerBottom + 12],
            ];
        const [x, y] = alternatives.find(([candidateX, candidateY]) =>
          !overlaps(candidateX, candidateY)
        ) ?? [defaultX, headerBottom + 12];
        const next = clampGuidePos(
          x,
          y,
          rect.width,
          rect.height
        );
        setAutoPos((current) =>
          current?.x === next.x && current.y === next.y ? current : next
        );
      });
    };

    updatePosition();
    const observer = new MutationObserver(updatePosition);
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", updatePosition, { passive: true });
    window.addEventListener("resize", updatePosition);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
    };
  }, [expanded, open, pos]);

  function startDrag(e: React.PointerEvent<HTMLElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const target = e.target as HTMLElement;
    // Drag only from the grip/handle (or the panel header), never from a control.
    if (target.closest("button, a, input, textarea, select") && !target.closest("[data-drag-handle]")) {
      return;
    }
    const el = rootRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragRef.current = {
      pointerId: e.pointerId,
      dx: e.clientX - rect.left,
      dy: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      startX: e.clientX,
      startY: e.clientY,
      moved: false
    };
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // Pointer capture is best-effort.
    }
    e.preventDefault();
  }

  function moveDrag(e: React.PointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (!drag.moved) {
      if (Math.abs(e.clientX - drag.startX) < 3 && Math.abs(e.clientY - drag.startY) < 3) return;
      drag.moved = true;
    }
    setPos(
      clampGuidePos(
        e.clientX - drag.dx,
        e.clientY - drag.dy,
        drag.width,
        drag.height
      )
    );
  }

  function endDrag(e: React.PointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(drag.pointerId);
    } catch {
      // Pointer capture is best-effort.
    }
    if (!drag.moved) return;
    // A drag must not also open the panel.
    suppressClickRef.current = true;
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 400);
    setPos((current) => {
      if (current) saveGuidePos(current);
      return current;
    });
  }

  useEffect(() => {
    sessionKeyRef.current = sessionKey;
  }, [sessionKey]);

  // Reset the conversation when the signed-in identity changes (guest → role).
  useEffect(() => {
    setInput("");
    setError(null);
    setNotice(null);
    setExpanded(false);
    if (user) {
      setMessages([]);
      setHistoryLoaded(false);
    } else {
      const stored = readGuestMessages();
      setMessages(stored.length ? stored : [guestWelcome()]);
      setHistoryLoaded(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionKey]);

  // Persist guest conversations for the browser session.
  useEffect(() => {
    if (user || !historyLoaded) return;
    writeGuestMessages(messages);
  }, [messages, user, historyLoaded]);

  // Load persisted workspace history the first time the panel opens.
  useEffect(() => {
    if (!open || !user || historyLoaded) return;
    let cancelled = false;
    setLoadingHistory(true);
    setError(null);
    api<{ messages: any[] }>("/api/guide/chat")
      .then((r) => {
        if (cancelled) return;
        const list = (r.messages || []).map(normalizeGuideMessage).filter((m) => m.text);
        setMessages(list.length ? list : [workspaceWelcome(user.role, user.businessName || "your workspace")]);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Could not load your saved conversation. You can still ask a question.");
        setMessages([workspaceWelcome(user.role, user.businessName || "your workspace")]);
      })
      .finally(() => {
        if (cancelled) return;
        setLoadingHistory(false);
        setHistoryLoaded(true);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, user?.userId, historyLoaded]);

  useEffect(() => {
    if (!open) return;
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, busy, open, loadingHistory, expanded]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 120);
    return () => clearTimeout(t);
  }, [open, expanded]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (expanded) setExpanded(false);
      else if (docked) setDocked(false);
      else setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, expanded, docked]);

  // Full-screen mode owns the viewport: lock page scroll behind the panel.
  useEffect(() => {
    if (!expanded) return;
    const bodyPrevious = document.body.style.overflow;
    const htmlPrevious = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = bodyPrevious;
      document.documentElement.style.overflow = htmlPrevious;
    };
  }, [expanded]);

  // Always reopen as the compact floating panel after it is dismissed.
  useEffect(() => {
    if (!open) {
      setExpanded(false);
      setDocked(false);
    }
  }, [open]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 2800);
    return () => clearTimeout(t);
  }, [notice]);

  // Auto-grow the composer without a layout jump.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
  }, [input, open]);

  async function handleSend(raw: string) {
    const text = raw.trim().slice(0, GUIDE_MAX_LENGTH);
    if (!text || busy || clearing) return;

    const requestSession = sessionKey;
    setInput("");
    setError(null);
    setNotice(null);
    lastUserTextRef.current = text;
    setMessages((prev) => [...prev, { role: "user", text, createdAt: new Date().toISOString() }]);
    setBusy(true);

    try {
      const res = await api<{ reply: any }>(user ? "/api/guide/chat" : "/api/guide/public", {
        method: "POST",
        body: JSON.stringify({ text })
      });
      if (sessionKeyRef.current !== requestSession) return;
      setMessages((prev) => [...prev, normalizeGuideMessage(res.reply)]);
    } catch (err: any) {
      if (sessionKeyRef.current !== requestSession) return;
      if (user) {
        setMessages((prev) => [
          ...prev,
          {
            role: "bot",
            text:
              err?.message && !/request failed|failed to fetch|network/i.test(err.message)
                ? `I couldn't complete that check: ${err.message}`
                : "I couldn't reach the Guide service. Check your connection and try again.",
            actions: [{ label: "Retry", route: "retry" }],
            error: true,
            createdAt: new Date().toISOString()
          }
        ]);
      } else {
        // The public endpoint is stateless; a local, catalog-accurate answer
        // keeps the widget useful if the API is briefly unavailable.
        const fb = fallbackGuestReply(text);
        setMessages((prev) => [
          ...prev,
          {
            role: "bot",
            text: fb.text,
            actions: fb.actions,
            suggestions: fb.suggestions,
            createdAt: new Date().toISOString()
          }
        ]);
      }
    } finally {
      if (sessionKeyRef.current === requestSession) setBusy(false);
    }
  }

  async function handleClear() {
    if (!canClear) return;
    setError(null);
    setInput("");
    if (user) {
      // Reset the screen immediately so the action always has a visible result,
      // then delete the persisted history. Sending is paused until the delete
      // settles so a fresh message can never be removed by the clear request.
      setMessages([workspaceWelcome(user.role, user.businessName || "your workspace")]);
      setNotice("Conversation cleared.");
      setClearing(true);
      try {
        await api("/api/guide/chat", { method: "DELETE" });
      } catch {
        onToast?.("Cleared on screen, but saved history could not be deleted.");
      } finally {
        setClearing(false);
      }
    } else {
      writeGuestMessages([]);
      setMessages([guestWelcome()]);
      setNotice("Conversation cleared.");
    }
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }

  function handleAction(action: GuideAction) {
    const route = action.route;

    if (route === "retry") {
      if (lastUserTextRef.current) void handleSend(lastUserTextRef.current);
      return;
    }
    if (route === "sandbox") {
      setOpen(false);
      if (!user) {
        if (onGoSignUp) onGoSignUp();
        else onGoAuth?.();
        onToast?.("Please sign up or sign in to access a workspace or sandbox.");
        return;
      }
      const p = onTrySandbox?.();
      if (p && typeof p.catch === "function") p.catch(() => {});
      return;
    }
    if (route === "signup") {
      setOpen(false);
      if (onGoSignUp) onGoSignUp();
      else onGoAuth?.();
      return;
    }
    if (route === "auth") {
      setOpen(false);
      onGoAuth?.();
      return;
    }
    if (route.startsWith("#")) {
      setOpen(false);
      if (user) {
        onToast?.("Switch back to the public site to browse marketing sections.");
        return;
      }
      window.location.hash = route;
      window.setTimeout(() => {
        const el = document.querySelector(route);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        else window.scrollTo({ top: 0, behavior: "smooth" });
      }, 40);
      return;
    }
    if (route.startsWith("/")) {
      window.location.href = route;
      return;
    }
    if (user && onNavigateWorkspace && canAccessWorkspaceRoute(user.role, route)) {
      setOpen(false);
      onNavigateWorkspace(route);
      return;
    }
    if (!user && (onGoSignUp || onGoAuth)) {
      setOpen(false);
      if (onGoSignUp) onGoSignUp();
      else onGoAuth?.();
      onToast?.("Please sign up or sign in to access this feature.");
      return;
    }
    onToast?.("That action is not available for your current role.");
  }

  const prompts = guidePrompts(user?.role);
  const lastBotIndex = (() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === "bot") return i;
    }
    return -1;
  })();
  const canClear = messages.length > 1 && !busy && !clearing && !loadingHistory;
  const lastBotSuggestions =
    lastBotIndex >= 0 ? messages[lastBotIndex].suggestions || [] : [];
  const showQuickPrompts = !loadingHistory && lastBotSuggestions.length === 0;
  const effectivePos = autoPos ?? pos;

  return (
    <div
      ref={rootRef}
      className={`no-print fixed z-40 ${
        open && expanded
          ? "inset-x-0 top-0 flex h-[100dvh] items-center justify-center p-0 sm:p-4 lg:p-6"
          : open && docked
            ? "inset-y-0 right-0 flex h-[100dvh] w-[min(430px,100vw)] justify-end"
            : effectivePos
              ? ""
              : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-3 md:bottom-4 md:right-4"
      }`}
      style={
        open && (expanded || docked)
          ? undefined
          : effectivePos
            ? { left: effectivePos.x, top: effectivePos.y }
            : undefined
      }
    >
      {open && expanded && (
        <div
          aria-hidden="true"
          onClick={() => setExpanded(false)}
          className="absolute inset-0 bg-[#141112]/55 backdrop-blur-[2px]"
        />
      )}
      {open ? (
        <section
          role="dialog"
          aria-modal={expanded || undefined}
          aria-label="NineCube Guide assistant"
          className={`font-sans relative z-10 flex flex-col overflow-hidden bg-[#F8F5F0] shadow-[0_28px_72px_-20px_rgba(20,18,19,0.55)] ${
            expanded
              ? "h-full w-full max-w-[1120px] rounded-none border border-[#CFC9BE] sm:rounded-2xl"
              : docked
                ? "h-full w-full rounded-none border-l border-[#CFC9BE] shadow-[-16px_0_48px_-16px_rgba(20,18,19,0.28)]"
                : "h-[min(600px,calc(100dvh-6rem))] w-[min(390px,calc(100vw-1.5rem))] rounded-2xl border border-[#CFC9BE]"
          }`}
        >
          {/* Header — drag handle while floating, static while docked or full screen */}
          <div
            onPointerDown={expanded || docked ? undefined : startDrag}
            onPointerMove={expanded || docked ? undefined : moveDrag}
            onPointerUp={expanded || docked ? undefined : endDrag}
            onPointerCancel={expanded || docked ? undefined : endDrag}
            title={expanded || docked ? undefined : "Drag to move"}
            className={`flex select-none items-center justify-between gap-2 border-b-2 border-[#f59e0b] bg-[#22231F] text-[#F3EFEA] ${
              expanded || docked
                ? "px-4 py-3 sm:px-5"
                : "cursor-grab touch-none px-3.5 py-2.5 active:cursor-grabbing"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              {!expanded && !docked && (
                <span
                  data-drag-handle
                  aria-hidden="true"
                  className="flex h-8 w-4 shrink-0 cursor-grab items-center justify-center text-[#8D8A7E] active:cursor-grabbing"
                >
                  <GripVertical className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
              )}
              <span
                className={`flex shrink-0 items-center justify-center rounded-xl border border-[#3f4038] bg-[#2a2b25] ${
                  expanded ? "h-9 w-9" : "h-8 w-8"
                }`}
              >
                <CubeMark size={expanded ? 20 : 18} darkPanel />
              </span>
              <div className="min-w-0">
                <div className="font-display truncate text-[13.5px] font-semibold leading-tight tracking-[-0.02em]">
                  NineCube Guide
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 font-sans text-[10.5px] text-[#c7c5bb]">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4CC38A]" />
                  <span className="truncate">
                    {user ? `${user.role} · ${user.businessName}` : "AI commerce advisor"}
                    {expanded ? " · Full" : docked ? " · Side panel" : ""}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setExpanded(false);
                  setDocked((v) => !v);
                }}
                aria-label={docked ? "Switch to floating widget" : "Dock as side panel"}
                title={docked ? "Undock to floating widget" : "Dock as sidebar (ChatGPT/Gemini style)"}
                className={`nc-transition hidden h-8 w-8 cursor-pointer items-center justify-center rounded-xl border sm:flex ${
                  docked
                    ? "border-[#f59e0b]/60 bg-[#f59e0b]/15 text-[#f6b23d]"
                    : "border-transparent text-[#c7c5bb] hover:border-[#3f4038] hover:bg-[#2a2b25] hover:text-white"
                }`}
              >
                {docked ? (
                  <PanelRightClose className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <PanelRightOpen className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDocked(false);
                  setExpanded((v) => !v);
                }}
                aria-label={expanded ? "Exit full screen" : "Open full screen"}
                title={expanded ? "Exit full screen (Esc)" : "Open full screen"}
                className="nc-transition flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-transparent text-[#c7c5bb] hover:border-[#3f4038] hover:bg-[#2a2b25] hover:text-white"
              >
                {expanded ? (
                  <Minimize2 className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <Maximize2 className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
              {expanded && onOpenFullPage && user && canAccessWorkspaceRoute(user.role, "assistant") && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setExpanded(false);
                    onOpenFullPage();
                  }}
                  aria-label="Open the full Guide page"
                  title="Open the dedicated Guide page"
                  className="nc-transition flex h-8 w-8 items-center justify-center rounded-xl border border-transparent text-[#c7c5bb] hover:border-[#3f4038] hover:bg-[#2a2b25] hover:text-white"
                >
                  <ExternalLink className="h-4 w-4" strokeWidth={1.75} />
                </button>
              )}
              <button
                type="button"
                onClick={handleClear}
                disabled={!canClear}
                aria-label="Clear conversation"
                title={canClear ? "Clear conversation" : "No conversation to clear"}
                className="nc-transition flex h-8 w-8 items-center justify-center rounded-xl border border-transparent text-[#c7c5bb] hover:border-[#3f4038] hover:bg-[#2a2b25] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setExpanded(false);
                }}
                aria-label="Close Guide"
                className="nc-transition flex h-8 w-8 items-center justify-center rounded-xl border border-transparent text-[#c7c5bb] hover:border-[#3f4038] hover:bg-[#2a2b25] hover:text-white"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {notice && (
            <div
              role="status"
              className="flex items-center gap-1.5 border-b border-[#F59626]/25 bg-[#FFF8EF] px-3.5 py-1.5 text-[11px] font-medium text-[#A85F00]"
            >
              <CheckCheck className="h-3 w-3 shrink-0" strokeWidth={2.4} />
              {notice}
            </div>
          )}

          {/* Messages */}
          <div
            ref={scrollRef}
            aria-live="polite"
            className={`nc-thin-scroll flex-1 overflow-y-auto bg-[#F8F5F0] ${
              expanded ? "px-4 py-5 sm:px-8" : "px-3.5 py-3.5"
            }`}
          >
            <div className={`space-y-3.5 ${expanded ? "mx-auto w-full max-w-[860px]" : ""}`}>
            {loadingHistory && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 font-sans text-[12px] text-[#66605C]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#9E5700]" /> Loading your conversation…
                </div>
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-14 animate-pulse rounded-xl border border-[#E0DCD4] bg-white"
                    style={{ width: i === 1 ? "72%" : "86%" }}
                  />
                ))}
              </div>
            )}

            {!loadingHistory &&
              messages.map((m, idx) => {
                const isLastBot = m.role === "bot" && idx === lastBotIndex;
                const actions = (m.actions || []).filter(
                  (a) => !user || canAccessWorkspaceRoute(user.role, a.route)
                );
                return (
                  <React.Fragment key={m.id || `${m.role}-${idx}`}>
                    <div
                      className={`nc-stage-fade flex items-end gap-2 ${
                        m.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      {m.role === "bot" && (
                        <span className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#3f4038] bg-[#22231F]">
                          <CubeMark size={15} darkPanel />
                        </span>
                      )}
                      <div
                        className={`max-w-[86%] rounded-2xl px-3.5 py-3 font-sans text-[13px] ${
                          m.role === "user"
                            ? "rounded-br-md bg-[#22231F] text-[#F8F5F0] shadow-sm"
                            : m.error
                              ? "rounded-bl-md border border-[#C24444]/30 bg-[#FCEBEB] text-[#7A2323]"
                              : m.welcome
                                ? "rounded-bl-md border border-[#f59e0b]/40 bg-[#FFF8EF] text-[#141213] shadow-[0_2px_12px_-6px_rgba(168,95,0,0.2)]"
                                : "rounded-bl-md border border-[#E0DCD4] bg-white text-[#141213] shadow-[0_2px_10px_-4px_rgba(20,18,19,0.06)]"
                        }`}
                      >
                        {m.welcome && (
                          <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#f59e0b]/25 pb-1.5">
                            <span className="inline-flex items-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9E5700]">
                              <Sparkles className="h-3 w-3" /> {user ? `${user.role} brief` : "Executive guide"}
                            </span>
                            <span className="font-mono-num text-[10px] font-medium text-[#66605C]">
                              Live
                            </span>
                          </div>
                        )}
                        <GuideMessageBody text={m.text} tone={m.error ? "error" : m.role} />

                        {actions.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#ECE7DE] pt-2.5">
                            {actions.map((a, aIdx) => (
                              <button
                                key={`${a.label}-${a.route}`}
                                type="button"
                                onClick={() => handleAction(a)}
                                className={`nc-transition inline-flex min-h-8 items-center gap-1.5 rounded-xl px-3 font-sans text-[11.5px] font-semibold ${
                                  aIdx === 0 && !m.error
                                    ? "nc-neu-accent text-[#141213]"
                                    : "border border-[#ded7c8] bg-[#F8F5F0] text-[#141213] hover:border-[#f59e0b] hover:bg-white"
                                }`}
                              >
                                <span>{a.label}</span>
                                <ArrowRight className="h-3 w-3" strokeWidth={2} />
                              </button>
                            ))}
                          </div>
                        )}

                        {m.createdAt && !m.welcome && (
                          <div
                            className={`font-mono-num mt-1.5 flex items-center justify-between gap-2 text-[10px] ${
                              m.role === "user" ? "text-[#B5AEA7]" : "text-[#8E8780]"
                            }`}
                          >
                            {m.role === "bot" ? (
                              <button
                                type="button"
                                onClick={() => {
                                  const key = m.id || String(idx);
                                  navigator.clipboard?.writeText(m.text).catch(() => {});
                                  setCopiedId(key);
                                  window.setTimeout(() => setCopiedId((cur) => (cur === key ? null : cur)), 1600);
                                }}
                                title="Copy response"
                                className="inline-flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 text-[10px] font-sans font-medium text-[#7A746E] transition-colors hover:bg-[#F3EFEA] hover:text-[#1E1B1C]"
                              >
                                {copiedId === (m.id || String(idx)) ? (
                                  <>
                                    <Check className="h-2.5 w-2.5 text-[#067647]" />
                                    <span className="text-[#067647]">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-2.5 w-2.5" />
                                    Copy
                                  </>
                                )}
                              </button>
                            ) : (
                              <span />
                            )}
                            <span className="inline-flex items-center gap-1">
                              {m.role === "user" && <CheckCheck className="h-2.5 w-2.5 text-[#f6b23d]" />}
                              {formatGuideTime(m.createdAt)}
                            </span>
                          </div>
                        )}
                      </div>
                      {m.role === "user" && (
                        <span className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#ded7c8] bg-[#EAE5DC] font-sans text-[10px] font-semibold text-[#141213]">
                          {initials(user?.fullName)}
                        </span>
                      )}
                    </div>

                    {isLastBot && !busy && m.suggestions && m.suggestions.length > 0 && (
                      <div className="ml-9 flex flex-wrap gap-1.5">
                        {m.suggestions.slice(0, 4).map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => void handleSend(s)}
                            className="nc-transition rounded-xl border border-[#ded7c8] bg-white px-2.5 py-1.5 font-sans text-[11px] font-medium text-[#504C4A] hover:border-[#f59e0b] hover:bg-[#FFF4E4] hover:text-[#141213]"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </React.Fragment>
                );
              })}

            {busy && (
              <div className="flex items-end gap-2">
                <span className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#3f4038] bg-[#22231F]">
                  <CubeMark size={15} darkPanel />
                </span>
                <div className="rounded-2xl rounded-bl-md border border-[#E0DCD4] bg-white px-3.5 py-3">
                  <TypingDots />
                </div>
              </div>
            )}

            {error && !loadingHistory && (
              <div className="rounded-xl border border-[#C24444]/25 bg-[#FCEBEB] px-3 py-2 font-sans text-[11.5px] text-[#7A2323]">
                {error}
              </div>
            )}
            </div>
          </div>

          {/* Quick prompts — hidden when the latest reply already offers suggestions */}
          {showQuickPrompts && (
            <div
              className={`nc-no-scrollbar overflow-x-auto border-t border-[#E0DCD4] bg-[#F2EEE6] ${
                expanded ? "px-4 py-2.5 sm:px-8" : "px-3 py-2"
              }`}
            >
              <div className={`flex gap-1.5 ${expanded ? "mx-auto w-full max-w-[860px]" : ""}`}>
                {prompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void handleSend(q)}
                    disabled={busy || clearing}
                    className="nc-transition shrink-0 rounded-xl border border-[#ded7c8] bg-white px-2.5 py-1.5 font-sans text-[11px] font-medium text-[#504C4A] hover:border-[#f59e0b] hover:bg-[#FFF4E4] hover:text-[#141213] disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend(input);
            }}
            className="border-t border-[#E0DCD4] bg-white p-2.5"
          >
            <div className={expanded ? "mx-auto w-full max-w-[860px]" : ""}>
            <div className="flex items-end gap-2 rounded-xl border border-[#CFC9BE] bg-[#FBF9F5] px-2.5 py-1.5 transition-colors focus-within:border-[#f59e0b] focus-within:bg-white">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={GUIDE_MAX_LENGTH}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend(input);
                  }
                }}
                placeholder={
                  user
                    ? user.role === "Customer"
                      ? "Ask about orders, invoices or support…"
                      : "Ask about stock, invoices, orders, webhooks…"
                    : "Ask about plans, enablement, webhooks…"
                }
                aria-label="Ask NineCube Guide"
                className="max-h-24 min-h-[30px] flex-1 resize-none bg-transparent py-1 font-sans text-[13px] leading-relaxed text-[#141213] outline-none placeholder:text-[#8E8780]"
              />
              <button
                type="submit"
                disabled={busy || clearing || !input.trim()}
                aria-label="Send message"
                className="nc-neu-accent mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[#141213] transition-opacity disabled:cursor-not-allowed disabled:opacity-45"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.9} />
                ) : (
                  <Send className="h-4 w-4" strokeWidth={1.9} />
                )}
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between px-1 font-sans text-[10px] text-[#6E6966]">
              <span className="flex items-center gap-1">
                <CornerDownLeft className="h-3 w-3" /> Enter to send · Shift+Enter for new line
              </span>
              {input.length > GUIDE_MAX_LENGTH * 0.8 && (
                <span className="font-mono-num">
                  {input.length}/{GUIDE_MAX_LENGTH}
                </span>
              )}
            </div>
            </div>
          </form>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => {
            if (suppressClickRef.current) {
              suppressClickRef.current = false;
              return;
            }
            // On phones the floating card is cramped; open the assistant as a
            // full-screen sheet. Desktop keeps the compact panel and can expand.
            setExpanded(window.matchMedia("(max-width: 639px)").matches);
            setOpen(true);
          }}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          aria-label="Open NineCube Guide assistant"
          title="Ask Guide · click to open, drag grip to move"
          className="group nc-transition flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#3f4038] bg-[#22231F]/95 pl-1.5 pr-2.5 font-sans text-[12.5px] font-semibold text-[#F3EFEA] shadow-[0_10px_24px_-8px_rgba(20,18,19,0.55)] backdrop-blur-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-[#f59e0b]/80 hover:shadow-[0_14px_28px_-8px_rgba(20,18,19,0.65)] active:translate-y-0 active:scale-[0.98]"
        >
          <span className="nc-neu-accent relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#141213]">
            <MessageSquare className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#4CC38A] ring-2 ring-[#22231F]" />
          </span>
          <span className="font-display whitespace-nowrap text-[12.5px] font-semibold tracking-[-0.01em] text-white">
            Ask Guide
          </span>
          <span
            data-drag-handle
            aria-hidden="true"
            title="Drag to move"
            className="flex h-6 w-3.5 shrink-0 touch-none cursor-grab items-center justify-center rounded text-[#8D8A7E] transition-colors group-hover:text-[#c7c5bb] active:cursor-grabbing"
          >
            <GripVertical className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
        </button>
      )}
    </div>
  );
}
