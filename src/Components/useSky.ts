import { useEffect, useLayoutEffect, useState } from "react";
import moment from "moment-timezone";

/** The parts of the day, in order. Each has a palette in theme.css. */
const skies = ["morning", "day", "evening", "night"] as const;
type Sky = (typeof skies)[number];

/** The hour shown when a visitor skips ahead to a part of the day. */
const skipToHour: Record<Sky, number> = {
  morning: 7,
  day: 12,
  evening: 18,
  night: 23,
};

/** Which part of the day an hour (0-23) falls in. */
function skyAt(hour: number): Sky {
  if (hour >= 5 && hour < 9) return "morning";
  if (hour >= 9 && hour < 17) return "day";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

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

/**
 * Colours the page for the time of day in the UK, by setting `data-sky` on
 * <html> (and the browser's own toolbar colour to match).
 *
 * `skipAhead` moves on to the next part of the day; after a full lap it is back
 * on the real time. `minutes` is the time to show on a clock face, and only
 * ever counts up, so the hands always turn forwards.
 */
export function useSky() {
  const now = useUkTime();
  const [firstDay] = useState(() => now.clone().startOf("day"));
  const [hoursSkipped, setHoursSkipped] = useState(0);

  const shownHour = (now.hour() + hoursSkipped) % 24;
  const sky = skyAt(shownHour);

  useLayoutEffect(() => {
    document.documentElement.dataset.sky = sky;
    // Read the new palette from a throwaway element: <html> is still fading.
    const sample = document.createElement("i");
    sample.dataset.sky = sky;
    document.body.append(sample);
    const colour = getComputedStyle(sample).getPropertyValue("--sky");
    sample.remove();
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", colour);
  }, [sky]);

  function skipAhead() {
    const next = skies[(skies.indexOf(sky) + 1) % skies.length];
    const target = next === skyAt(now.hour()) ? now.hour() : skipToHour[next];
    setHoursSkipped(hoursSkipped + ((target - shownHour + 24) % 24));
  }

  const days = now.clone().startOf("day").diff(firstDay, "days");
  const hours = days * 24 + now.hour() + hoursSkipped;
  const minutes = hours * 60 + now.minute();
  return { minutes, skipAhead };
}
