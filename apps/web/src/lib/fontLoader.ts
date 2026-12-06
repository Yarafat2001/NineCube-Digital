/**
 * Two-stage Google Fonts preloading orchestrator.
 *
 * Stage 1 (Critical): Promotes the preloaded Plus Jakarta Sans + DM Sans stylesheet
 * and warms above-the-fold heading/body glyphs via the CSS Font Loading API without
 * blocking First Paint or LCP.
 *
 * Stage 2 (Deferred): Loads JetBrains Mono (400/500) during browser idle time for
 * tabular financial figures, respecting Save-Data connections.
 */

const CRITICAL_LINK_ID = "nc-critical-fonts";
const DEFERRED_LINK_ID = "nc-deferred-fonts";
const FONT_READY_CLASS = "nc-fonts-ready";
const SESSION_KEY = "nc_fonts_ready";

const CRITICAL_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap";

const DEFERRED_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap";

let initialized = false;

function ensureCriticalStylesheet(): void {
  const existing = document.getElementById(CRITICAL_LINK_ID) as HTMLLinkElement | null;
  if (existing) {
    if (existing.rel !== "stylesheet") {
      const alreadyLoaded = Boolean(existing.sheet);
      if (alreadyLoaded) {
        existing.rel = "stylesheet";
      } else {
        existing.addEventListener(
          "load",
          () => {
            existing.rel = "stylesheet";
          },
          { once: true }
        );
        window.setTimeout(() => {
          if (existing.rel !== "stylesheet") {
            existing.rel = "stylesheet";
          }
        }, 600);
      }
    }
    return;
  }

  const link = document.createElement("link");
  link.id = CRITICAL_LINK_ID;
  link.rel = "stylesheet";
  link.href = CRITICAL_FONTS_HREF;
  document.head.appendChild(link);
}

function injectDeferredStylesheet(): void {
  if (document.getElementById(DEFERRED_LINK_ID)) return;

  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return;

  const link = document.createElement("link");
  link.id = DEFERRED_LINK_ID;
  link.rel = "stylesheet";
  link.href = DEFERRED_FONTS_HREF;
  link.media = "print";
  link.onload = () => {
    link.media = "all";
  };
  document.head.appendChild(link);
}

function scheduleIdle(task: () => void): void {
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === "function") {
    win.requestIdleCallback(task, { timeout: 1800 });
  } else {
    window.setTimeout(task, 350);
  }
}

function markFontsReady(): void {
  document.documentElement.classList.add(FONT_READY_CLASS);
  try {
    window.sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    // Ignore restricted storage contexts
  }
}

export function initFontPreloader(): void {
  if (initialized || typeof window === "undefined" || typeof document === "undefined") {
    return;
  }
  initialized = true;

  ensureCriticalStylesheet();

  const warmCriticalFaces = async () => {
    try {
      if ("fonts" in document && document.fonts) {
        const criticalLoads = Promise.allSettled([
          document.fonts.load('600 1em "Plus Jakarta Sans"', "NineCube Digital"),
          document.fonts.load('700 1em "Plus Jakarta Sans"', "Unified commerce"),
          document.fonts.load('400 1em "DM Sans"', "NineCube Digital"),
          document.fonts.load('500 1em "DM Sans"', "NineCube Digital")
        ]);
        const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, 1400));
        await Promise.race([criticalLoads, timeout]);
      }
    } catch {
      // Fall back gracefully to metric-matched system fonts
    } finally {
      markFontsReady();
      scheduleIdle(injectDeferredStylesheet);
    }
  };

  void warmCriticalFaces();
}
