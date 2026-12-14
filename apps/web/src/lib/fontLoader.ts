/** Warm the locally bundled Inter face without blocking first paint. */

let initialized = false;

export function initFontPreloader(): void {
  if (initialized || typeof window === "undefined" || typeof document === "undefined") {
    return;
  }
  initialized = true;

  const warmCriticalFaces = async () => {
    if ("fonts" in document && document.fonts) {
      const criticalLoads = Promise.allSettled([
        document.fonts.load('400 1em "Inter Variable"', "NineCube Digital"),
        document.fonts.load('500 1em "Inter Variable"', "NineCube Digital"),
        document.fonts.load('600 1em "Inter Variable"', "NineCube Digital"),
        document.fonts.load('700 1em "Inter Variable"', "One organized business system")
      ]);
      const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, 1400));
      await Promise.race([criticalLoads, timeout]);
    }
  };

  void warmCriticalFaces();
}
