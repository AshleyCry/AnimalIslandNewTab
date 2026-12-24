import type { ReactNode } from "react";
import { TapeTitle, type TapePattern } from "../ui/TapeTitle";
import "./index.css";

export default function CardWithTitle({
  title,
  pattern,
  children,
}: {
  title: string;
  pattern: TapePattern;
  children: ReactNode;
}) {
  return (
    <div className={`paper-note paper-note--${pattern}`}>
      <div className="paper-note__sheet" aria-hidden="true" />
      <TapeTitle pattern={pattern}>{title}</TapeTitle>
      {children}
    </div>
  );
}
