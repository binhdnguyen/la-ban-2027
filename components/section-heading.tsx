import type { ReactNode } from "react";

export function SectionHeading({
  chapter,
  title,
  kicker,
  aside,
}: {
  chapter: string;
  title: string;
  kicker: string;
  aside?: ReactNode;
}) {
  return (
    <header className="section-heading">
      <div>
        <p className="eyebrow">{chapter}</p>
        <h2>{title}</h2>
        <p className="section-heading__kicker">{kicker}</p>
      </div>
      {aside && <div className="section-heading__aside">{aside}</div>}
    </header>
  );
}
