import React from "react";

/**
 * Shared editorial section header used across the public site.
 *
 * The width limit lives on the heading itself (in heading-relative units),
 * never on a body-sized wrapper — a `ch` limit on the wrapper used to squeeze
 * desktop headings into ~450px and force ugly mid-phrase wraps like
 * "hands-/on setup".
 */
export function SectionHeader({
  eyebrow,
  title,
  lead,
  actions,
  as = "h2",
  className = "",
  copyClassName = "",
  titleClassName = "",
  leadClassName = ""
}: {
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  lead?: React.ReactNode;
  actions?: React.ReactNode;
  as?: "h1" | "h2";
  className?: string;
  copyClassName?: string;
  titleClassName?: string;
  leadClassName?: string;
}) {
  const Heading = as;

  return (
    <div className={`nc-section-head ${className}`}>
      <div className={`nc-section-head-copy ${copyClassName}`}>
        <p className="nc-section-head-eyebrow">{eyebrow}</p>
        <Heading className={`nc-section-head-title ${titleClassName}`}>{title}</Heading>
        {lead ? <p className={`nc-section-head-lead ${leadClassName}`}>{lead}</p> : null}
      </div>
      {actions ? <div className="nc-section-head-actions">{actions}</div> : null}
    </div>
  );
}
