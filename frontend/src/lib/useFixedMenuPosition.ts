import { type RefObject, useLayoutEffect, useState } from "react";

export type FixedMenuCoords = { left: number } & (
  | { top: number; bottom?: undefined }
  | { bottom: number; top?: undefined }
);

/**
 * Shared positioning for any "..." menu or popover anchored to a trigger
 * button. Returns viewport-relative coordinates meant for a `position: fixed`
 * element rendered through a portal (see RowActionsMenu / HelpPopover) --
 * NOT for an ordinary `absolute`-positioned child.
 *
 * Why this exists: every table in this app wraps its rows in an
 * `overflow-hidden` container (for the rounded-corner card look), and pages
 * generally scroll inside an `overflow-y-auto` <main>. An ordinary
 * absolutely-positioned dropdown nested inside either of those can render
 * clipped or partly off-screen -- invisible even though it "opened". A portal
 * anchored by real on-screen coordinates sidesteps that class of bug
 * entirely, and flips upward automatically when there isn't roughly enough
 * room below, so the menu always stays fully within the viewport.
 */
export function useFixedMenuPosition(
  triggerRef: RefObject<HTMLElement | null>,
  open: boolean,
  estimatedHeight: number,
  menuWidth: number,
  align: "left" | "right" = "right"
) {
  const [coords, setCoords] = useState<FixedMenuCoords | null>(null);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) {
      setCoords(null);
      return;
    }

    const position = () => {
      const rect = triggerRef.current!.getBoundingClientRect();
      const rawLeft = align === "right" ? rect.right - menuWidth : rect.left;
      const left = Math.max(8, Math.min(rawLeft, window.innerWidth - menuWidth - 8));
      const openUpward = window.innerHeight - rect.bottom < estimatedHeight + 16;
      setCoords(openUpward ? { left, bottom: window.innerHeight - rect.top + 4 } : { left, top: rect.bottom + 4 });
    };

    position();
    // A fixed-position portal doesn't move with ancestor scroll, so it would
    // visually detach from its trigger -- closing (via the caller re-reading
    // `open`) is simpler and more robust than trying to track it live.
    const close = () => setCoords(null);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open, triggerRef, estimatedHeight, menuWidth, align]);

  return coords;
}
