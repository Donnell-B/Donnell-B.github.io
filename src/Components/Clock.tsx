import { Tooltip } from "react-tooltip";
import { useUkTime } from "./useHour";

/** Where the clock's time is from, shown in its hover tooltip. */
const location = "Birmingham, UK";

/** Live clock showing the current UK time (GMT/BST), e.g. "14:36:18". */
export function Clock() {
  return (
    <time id="clock" className="stripeTime">
      {useUkTime().format("HH:mm:ss")}
    </time>
  );
}

/**
 * The clock's hover tooltip: a pin icon, the location and the time zone.
 * Separate from the clock so that a stripe doesn't cut it off.
 */
export function ClockLocation() {
  const zone = useUkTime().format("z");
  return (
    <Tooltip anchorSelect="#clock" className="tooltip">
      <span className="clockLocation">
        {/* Bootstrap Icons "geo-alt-fill" */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="currentColor"
          className="bi bi-geo-alt-fill"
          viewBox="0 0 16 16"
          aria-hidden="true">
          <path d="M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10m0-7a3 3 0 1 1 0-6 3 3 0 0 1 0 6" />
        </svg>
        {location} ({zone})
      </span>
    </Tooltip>
  );
}
