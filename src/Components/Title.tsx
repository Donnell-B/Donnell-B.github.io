import { Tooltip } from "react-tooltip";
import { useSky } from "./useSky";

/**
 * A page title that stands on the horizon and fills the page width.
 *
 * The first "o" is a working clock showing UK time. Clicking it skips to the
 * next part of the day, which changes the page's colours. A title without an
 * "o" is just text.
 */
export function Title({ text, suffix = "" }: { text: string; suffix?: string }) {
  const { minutes, skipAhead } = useSky();
  const [before, ...rest] = text.split("o");
  const after = rest.join("o");

  return (
    <div className="title">
      <h1 className="titleText" aria-labelledby="pageTitle">
        <span id="pageTitle" className="sr-only">
          {text + suffix}
        </span>
        <span className="titleLetters" aria-hidden="true">
          {before}
        </span>
        {rest.length > 0 && (
          <button
            type="button"
            id="titleClock"
            className="titleClock"
            aria-label="Skip to the next part of the day"
            onClick={skipAhead}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="43.5" />
              <line
                x1="50"
                y1="50"
                x2="50"
                y2="32"
                style={{ transform: `rotate(${minutes / 2}deg)` }}
              />
              <line
                x1="50"
                y1="50"
                x2="50"
                y2="23"
                style={{ transform: `rotate(${minutes * 6}deg)` }}
              />
            </svg>
          </button>
        )}
        <span className="titleLetters" aria-hidden="true">
          {after}
        </span>
        {suffix && (
          <span className="titleLetters titleSuffix" aria-hidden="true">
            {suffix}
          </span>
        )}
      </h1>
      <Tooltip
        anchorSelect="#titleClock"
        content="Skip ahead"
        className="tooltip"
      />
    </div>
  );
}
