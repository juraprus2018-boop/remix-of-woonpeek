import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Section title block: small orange label, heading, one line of text and an optional link on the right. */
export default function SectionHeader({ eyebrow, title, text, action, as: Tag = "h2", className }: {
  eyebrow?: string;
  title: ReactNode;
  text?: ReactNode;
  action?: ReactNode;
  as?: "h2" | "h3";
  className?: string;
}) {
  return (
    <div className={cn("mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 md:mb-8", className)}>
      <div className="min-w-0">
        {eyebrow && <span className="section-eyebrow mb-2">{eyebrow}</span>}
        <Tag className="font-display text-2xl font-semibold leading-tight text-primary md:text-[1.875rem]">{title}</Tag>
        {text && <p className="mt-1.5 text-[0.96875rem] text-muted-foreground">{text}</p>}
      </div>
      {action}
    </div>
  );
}
