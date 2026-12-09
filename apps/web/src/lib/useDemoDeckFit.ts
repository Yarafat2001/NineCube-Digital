import { useLayoutEffect, type RefObject } from "react";

/**
 * Shared sizing for the Manage and How It Works demo decks.
 *
 * The heading (when it sits outside the frame), the tab cards, and the screen
 * all share one width, and that block is narrowed only when it would otherwise
 * run past the bottom of a desktop screen.
 *
 * The measurement depends only on the viewport and the sticky top chrome
 * (announcement bar + site header), never on the current scroll position, so a
 * restored scroll or a layout shift can no longer leave the deck oversized.
 * The fit is applied as a max-width, so a container that gets narrower (for
 * example when a scrollbar appears) can never push the deck off the page.
 */
export function useDemoDeckFit<T extends HTMLElement>(
  frameRef: RefObject<T | null>,
  activeKey: string,
) {
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const head = frame.previousElementSibling as HTMLElement | null;
    const section = frame.closest("section");
    const container = frame.parentElement;
    const desktopQuery = window.matchMedia("(min-width: 1024px)");

    let raf = 0;
    let disposed = false;
    let lastContainerWidth = 0;

    // Height of the sticky chrome that stays above the section: the site
    // header plus the dismissible announcement bar rendered above it.
    const topChrome = () => {
      const header = document.querySelector("header");
      if (!header) return 0;
      const above = header.previousElementSibling as HTMLElement | null;
      return (
        header.getBoundingClientRect().height +
        (above ? above.getBoundingClientRect().height : 0)
      );
    };

    const clear = () => {
      frame.style.removeProperty("width");
      frame.style.removeProperty("max-width");
      if (head) {
        head.style.removeProperty("width");
        head.style.removeProperty("max-width");
      }
    };

    const apply = (width: number) => {
      const px = `${Math.round(width)}px`;
      frame.style.maxWidth = px;
      if (head) head.style.maxWidth = px;
    };

    const blockHeight = () => {
      const frameRect = frame.getBoundingClientRect();
      if (!head) return frameRect.height;
      // Include the gap between the heading and the frame, which lives outside
      // the frame box because the cards row's top margin collapses through it.
      return frameRect.bottom - head.getBoundingClientRect().top;
    };

    const measure = () => {
      if (disposed) return;

      clear();
      if (!desktopQuery.matches) return;

      const fullWidth = frame.getBoundingClientRect().width;
      if (fullWidth < 320) return;

      const style = section ? getComputedStyle(section) : null;
      const padTop = style ? parseFloat(style.paddingTop) || 0 : 0;
      const padBottom = style ? parseFloat(style.paddingBottom) || 0 : 0;
      const limit = window.innerHeight - topChrome() - padTop - padBottom - 2;
      if (limit < 200) return;

      const minWidth = Math.min(fullWidth, 860);
      let width = fullWidth;
      let total = blockHeight();

      for (let i = 0; i < 6 && total > limit; i += 1) {
        const next = Math.max(minWidth, Math.round((width * limit) / total));
        if (next >= width - 4) break;

        apply(next);
        const trial = blockHeight();
        if (trial >= total - 1) {
          // Narrowing the deck made it taller (the action panel can drive the
          // height), so keep the previous width and let the page scroll.
          apply(width);
          break;
        }
        width = next;
        total = trial;
      }

      apply(width);
    };

    const schedule = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(measure);
    };

    measure();
    raf = window.requestAnimationFrame(measure);

    window.addEventListener("resize", measure);
    window.addEventListener("nc:announcement-change", schedule);

    const header = document.querySelector("header");
    const headerObserver =
      typeof ResizeObserver !== "undefined" && header ? new ResizeObserver(schedule) : null;
    headerObserver?.observe(header as Element);

    // Scrollbar appear/disappear changes the container width without firing a
    // window resize. Re-fit only when the container gets narrower (never grow
    // back here), which prevents both overflow and fit/scrollbar oscillation.
    const widthObserver =
      typeof ResizeObserver !== "undefined" && container
        ? new ResizeObserver(() => {
            const width = container.getBoundingClientRect().width;
            if (!lastContainerWidth) {
              lastContainerWidth = width;
              return;
            }
            if (width < lastContainerWidth - 0.5) {
              lastContainerWidth = width;
              schedule();
            } else if (width > lastContainerWidth) {
              lastContainerWidth = width;
            }
          })
        : null;
    widthObserver?.observe(container as Element);

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!disposed) measure();
      });
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
      window.removeEventListener("nc:announcement-change", schedule);
      headerObserver?.disconnect();
      widthObserver?.disconnect();
    };
  }, [frameRef, activeKey]);
}
