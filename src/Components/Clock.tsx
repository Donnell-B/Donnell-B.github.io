import { useEffect, useState } from "react";
import moment from "moment-timezone";

/**
 * Live clock showing the current UK time (GMT/BST), e.g. "02:36:18 PM GMT".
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
  return <div className="clock">{timeNow}</div>;
}
