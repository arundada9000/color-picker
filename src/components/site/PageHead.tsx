import type { ReactNode } from "react";
export const PageHead = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="page-head">
    <h1>{title}</h1>
    {children && <p className="hero-sub">{children}</p>}
  </div>
);
