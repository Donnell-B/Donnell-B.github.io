import { CSSProperties, ReactNode } from "react";
import { Clock } from "./Clock";
import { Title } from "./Title";

/**
 * The layout every page shares: a sky holding the clock, a title standing on
 * the horizon, and the page's content in the ground below.
 *
 * To add a page: <Page title="Projects">...</Page>
 */
export function Page({
  title,
  titleSuffix = "",
  children,
}: {
  title: string;
  titleSuffix?: string;
  children: ReactNode;
}) {
  // The suffix is set at 0.3em, so its letters count for less width.
  const chars = title.length + titleSuffix.length * 0.3;
  const hasTails = /[gjpqy]/.test(title);

  return (
    <div className="page" style={{ "--chars": chars } as CSSProperties}>
      <header className="sky">
        <Clock />
        <Title text={title} suffix={titleSuffix} />
      </header>
      <main className={hasTails ? "ground belowTitleTails" : "ground"}>
        {children}
      </main>
    </div>
  );
}
