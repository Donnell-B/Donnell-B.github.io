import { Clock, ClockLocation } from "./Clock";
import { hourColours, useHour } from "./useHour";

const hours = Array.from({ length: 24 }, (_, hour) => hour);
const twoDigits = (hour: number) => String(hour).padStart(2, "0");

/**
 * The day as 24 stripes, black at midnight and white at noon. The current hour
 * is open and holds the clock. Choosing another stripe opens it instead and
 * gives the page its colour; a dot marks the current hour as the way back.
 *
 * The stripes are radio buttons, so from the keyboard they are a single tab
 * stop and the arrow keys move through the day.
 */
export function Stripes() {
  const { currentHour, shownHour, showHour } = useHour();

  return (
    <>
      <div className="stripes" role="radiogroup" aria-label="Hour of the day">
        {hours.map((hour) => {
          const { ground, ink } = hourColours(hour);
          const isNow = hour === currentHour;
          const isOpen = hour === shownHour;
          return (
            <label
              key={hour}
              className={isOpen ? "stripe open" : "stripe"}
              style={{ background: ground, color: ink }}>
              <input
                type="radio"
                name="hour"
                className="sr-only"
                aria-label={`${twoDigits(hour)}:00${isNow ? ", now" : ""}`}
                checked={isOpen}
                onChange={() => showHour(hour)}
              />
              {isOpen && isNow && <Clock />}
              {isOpen && !isNow && (
                <span className="stripeTime">{twoDigits(hour)}:00</span>
              )}
              {!isOpen && (
                <span className="stripeHour">{twoDigits(hour)}</span>
              )}
              {!isOpen && isNow && <span className="stripeNow" />}
            </label>
          );
        })}
      </div>
      <ClockLocation />
    </>
  );
}
