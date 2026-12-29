import { ReactNode } from "react";
import { Stripes } from "./Stripes";
import { Title } from "./Title";

/**
 * The layout every page shares: the day in stripes on top, and below it the
 * page's title and content on the current hour's shade of grey.
 *
 * To add a page: <Page title="Projects">...</Page>
 */
export function Page({
  title,
  titleSuffix,
  children,
}: {
  title: string;
  titleSuffix?: string;
  children: ReactNode;
}) {
  return (
    <div className="page">
      <Stripes />
      <main className="content">
        <Title text={title} suffix={titleSuffix} />
        {children}
      </main>
    </div>
  );
}
