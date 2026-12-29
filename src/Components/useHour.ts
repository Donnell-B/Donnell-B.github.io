import { useEffect, useLayoutEffect, useState } from "react";
import moment from "moment-timezone";

/** The current UK time, updated slightly faster than once a second so no second is skipped. */
export function useUkTime() {
  const [now, setNow] = useState(() => moment().tz("Europe/London"));
  useEffect(() => {
    const interval = setInterval(
      () => setNow(moment().tz("Europe/London")),
      900
    );
    return () => clearInterval(interval);
  }, []);
  return now;
}

/** How light an hour (0-23) is: 17 (near black) at midnight, 255 (white) at noon. */
function lightness(hour: number) {
  const daylight = (1 - Math.cos((hour * Math.PI) / 12)) / 2;
  return Math.round(17 + 238 * daylight);
}

/** The grey for an hour, and whichever of black or white is easier to read on it. */
export function hourColours(hour: number) {
  const level = lightness(hour);
  return {
    ground: `rgb(${level}, ${level}, ${level})`,
    ink: level > 117 ? "#000" : "#fff",
  };
}

/**
 * Colours the page for the hour in the UK, by setting `--ground` and `--ink` on
 * <html> (and the browser's own toolbar colour to match).
 *
 * `showHour` previews another hour. Showing the current hour goes back to
 * following the time.
 */
export function useHour() {
  const currentHour = useUkTime().hour();
  const [previewHour, setPreviewHour] = useState<number | null>(null);
  const shownHour = previewHour ?? currentHour;

  useLayoutEffect(() => {
    const { ground, ink } = hourColours(shownHour);
    const root = document.documentElement;
    root.style.setProperty("--ground", ground);
    root.style.setProperty("--ink", ink);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", ground);
  }, [shownHour]);

  function showHour(hour: number) {
    setPreviewHour(hour === currentHour ? null : hour);
  }

  return { currentHour, shownHour, showHour };
}
