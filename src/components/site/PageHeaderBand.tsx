import type { CSSProperties, ReactNode } from "react";
import heroPhoto from "@/assets/hero-woongebouw.jpg.asset.json";
import { cn } from "@/lib/utils";

/** CSS variable that puts the building photo behind a navy band. */
export const bandPhotoStyle = { "--band-photo": `url("${heroPhoto.url}")` } as CSSProperties;

/** Light bar above a page header: breadcrumbs on the left, one shortcut link on the right. */
export function BreadcrumbBar({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="border-b border-border bg-surface-subtle py-3">
      <div className="container flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[0.84375rem]">
        <div className="min-w-0 flex-1">{children}</div>
        {action && <div className="shrink-0 text-[0.84375rem] font-semibold text-primary [&_a:hover]:text-accent-hover [&_a:hover]:underline [&_a]:underline-offset-[3px]">{action}</div>}
      </div>
    </div>
  );
}

/** Navy page header with the building photo: one H1 and a short intro. */
export default function PageHeaderBand({ title, intro, children, className }: {
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("photo-band py-9 md:py-11", className)} style={bandPhotoStyle}>
      <div className="container">
        <h1 className="font-display text-[1.75rem] font-semibold leading-tight md:text-[2.125rem]">{title}</h1>
        {intro && <p className="mt-2.5 max-w-[720px] text-base text-[#CFD9E8]">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
