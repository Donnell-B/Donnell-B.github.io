import { CSSProperties } from "react";

/** A page title that shrinks, if it has to, to fit across the page on one line. */
export function Title({ text, suffix = "" }: { text: string; suffix?: string }) {
  // The suffix is set at 0.28em, so its letters count for less width.
  const chars = text.length + suffix.length * 0.32;
  return (
    <h1 className="title" style={{ "--chars": chars } as CSSProperties}>
      {text}
      {suffix && <span className="titleSuffix">{suffix}</span>}
    </h1>
  );
}
