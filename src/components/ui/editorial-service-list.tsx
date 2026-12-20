"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";

export type ServiceItem = {
  name: string;
  discipline: string;
  description: string;
  tags?: string[];
};

export type EditorialServiceListProps = {
  title?: string;
  subtitle?: string;
  kicker?: string;
  services?: ServiceItem[];
  footerLeft?: string;
  footerRight?: string;
  defaultExpanded?: number;
  onAction?: (action: string) => void;
  className?: string;
};

const defaultServices: ServiceItem[] = [
  {
    name: "Data Analytics & BI",
    discipline: "Clarity from raw telemetry",
    description:
      "Exploratory analysis, automated pipelines, and crisp visual dashboards that turn complex datasets into confident, actionable decisions.",
    tags: ["Python", "SQL", "Pandas", "Visualization"],
  },
  {
    name: "Applied AI & Vision",
    discipline: "Models built for real users",
    description:
      "Practical computer vision, deepfake forensics, and LLM agent workflows designed with explainable outputs and deterministic tool-use schemas.",
    tags: ["PyTorch", "OpenCV", "Claude API", "Edge AI"],
  },
  {
    name: "Full Stack Engineering",
    discipline: "Fast, resilient web & mobile",
    description:
      "End-to-end apps using Next.js, TypeScript, Flutter, Firebase, and Supabase—crafted for speed, clean architecture, and reliable state.",
    tags: ["Next.js", "TypeScript", "Flutter", "Supabase"],
  },
  {
    name: "UI/UX & Motion Design",
    discipline: "Considered at every touchpoint",
    description:
      "Editorial typography, tactile micro-interactions, accessible contrast, and reduced-motion-friendly choreography that makes interfaces feel alive.",
    tags: ["Tailwind CSS", "Motion", "Design Systems", "WCAG"],
  },
];

/**
 * Adapted from 21st.dev "Editorial service list" (@ibrandify/editorial-service-list)
 * and themed to the portfolio's editorial warm-paper/ink/vermilion design tokens.
 */
export function EditorialServiceList({
  title = "Considered from\nevery angle.",
  subtitle = "From raw data and AI models to tactile web and mobile interfaces built to be used every day.",
  kicker = "Capabilities & Craft",
  services = defaultServices,
  footerLeft = "Built with intent. Shipped with care.",
  footerRight = "Research → Engineer → Refine",
  defaultExpanded = 0,
  onAction,
  className = "",
}: EditorialServiceListProps) {
  const [expanded, setExpanded] = React.useState(defaultExpanded);
  const id = React.useId();

  return (
    <section
      id="services"
      aria-labelledby={`${id}-heading`}
      className={`w-full rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-[0_18px_50px_-30px_rgba(23,20,18,0.22)] sm:p-10 lg:p-12 ${className}`}
    >
      {/* Header */}
      <header className="mb-10 flex flex-col justify-between gap-6 pb-2 sm:flex-row sm:items-start">
        <div>
          <span className="mb-3 block font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-primary">
            {kicker}
          </span>
          <h2
            id={`${id}-heading`}
            className="whitespace-pre-line font-display text-3xl font-black leading-[1.02] tracking-[-0.03em] text-foreground sm:text-4xl lg:text-5xl"
          >
            {title}
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground sm:pt-7 sm:text-[15px]">
          {subtitle}
        </p>
      </header>

      {/* Accordion Rows */}
      <div className="flex flex-col">
        {services.map((service, i) => {
          const open = expanded === i;
          return (
            <div key={service.name} className="border-t border-border">
              <button
                type="button"
                id={`${id}-button-${i}`}
                aria-expanded={open}
                aria-controls={`${id}-panel-${i}`}
                onClick={() => {
                  setExpanded(open ? -1 : i);
                  onAction?.(service.name);
                }}
                className="group flex min-h-[68px] w-full cursor-pointer items-center rounded-sm py-6 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {/* Step Number */}
                <span className="w-12 shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>

                {/* Service Name */}
                <span
                  className={`font-display text-xl font-bold tracking-[-0.02em] transition-transform duration-200 sm:text-2xl md:text-3xl ${
                    open
                      ? "translate-x-2 text-primary"
                      : "text-foreground group-hover:translate-x-2"
                  }`}
                >
                  {service.name}
                </span>

                {/* Subdiscipline Tag */}
                <span className="ml-auto mr-6 hidden text-xs font-medium text-muted-foreground md:inline-block">
                  {service.discipline}
                </span>

                {/* Directional Arrow */}
                <span
                  className={`ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200 md:ml-0 ${
                    open
                      ? "rotate-90 border-primary bg-primary text-primary-foreground"
                      : "border-border text-foreground group-hover:border-foreground"
                  }`}
                  aria-hidden="true"
                >
                  <ChevronRight className="h-4 w-4" />
                </span>
              </button>

              {/* Expansion Detail */}
              <div
                id={`${id}-panel-${i}`}
                role="region"
                aria-labelledby={`${id}-button-${i}`}
                aria-hidden={!open}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                  open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="max-w-2xl pb-7 pl-12 pt-1">
                    <p className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                      {service.description}
                    </p>
                    {service.tags && service.tags.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {service.tags.map((tag) => (
                          <li
                            key={tag}
                            className="rounded-full border border-border bg-secondary px-3 py-1 font-mono text-[11px] font-medium text-foreground"
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <footer className="mt-2 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
        <span>{footerLeft}</span>
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-foreground">
          {footerRight}
        </span>
      </footer>
    </section>
  );
}

export default EditorialServiceList;
