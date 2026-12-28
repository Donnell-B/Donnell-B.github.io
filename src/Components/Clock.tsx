import { useEffect, useState } from "react";
import moment from "moment-timezone";
import { Tooltip } from "react-tooltip";

/** Where the clock's time is from, shown in its hover tooltip. */
const location = "Birmingham, UK";

/**
 * Live clock showing the current UK time (GMT/BST), e.g. "02:36:18 PM GMT".
 * Hovering it shows a tooltip with a pin icon and the location.
 *
 * Updates every 900 ms, slightly faster than once a second so the seconds
 * never visibly skip.
 */
export function Clock() {
  const [timeNow, updateTime] = useState(
    moment().tz("Europe/London").format("hh:mm:ss A z")
  );
  useEffect(() => {
    const interval = setInterval(() => {
      updateTime(moment().tz("Europe/London").format("hh:mm:ss A z"));
    }, 900);

    return () => clearInterval(interval);
  }, []);
  return (
    <>
      <div id="clock" className="clock">
        {timeNow}
      </div>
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
          {location}
        </span>
      </Tooltip>
    </>
  );
}
