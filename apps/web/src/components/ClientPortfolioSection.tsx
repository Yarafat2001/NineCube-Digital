import React, { useState } from "react";
import { ArrowRight, ArrowUpRight, Globe2 } from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import {
  CorporatePrototypeModal,
  PROTOTYPE_SYSTEMS,
  PrototypeSystem
} from "./CorporatePrototypeModal";

export function ClientPortfolioSection({
  onEnlist,
  onTrySandbox
}: {
  onEnlist: (planTier?: string, note?: string) => void;
  onTrySandbox?: () => void;
}) {
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});
  const [activePrototype, setActivePrototype] = useState<PrototypeSystem | null>(null);

  return (
    <section
      id="client-systems"
      className="border-t border-[#D5D0C6] bg-[#F4F1EA] py-14 lg:py-20"
    >
      <div className="nc-container nc-gutter">
        <SectionHeader
          eyebrow="Client Website Prototypes"
          title="Real business systems we build."
          lead="Click any prototype below to preview the website and daily workflow we deliver."
          actions={
            <button
              type="button"
              onClick={() =>
                onEnlist(
                  "Professional",
                  "Interested in launching a corporate website and operations system similar to Rexyl Textile Limited."
                )
              }
              className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-sm font-semibold text-[#141213]"
            >
              <span>Request a custom system</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          }
        />

        <div className="mt-9 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {PROTOTYPE_SYSTEMS.map((project) => (
            <article
              key={project.id}
              className="nc-neu-card nc-neu-card-hover group flex flex-col overflow-hidden rounded-2xl sm:flex-row"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1D191A] sm:aspect-auto sm:w-[42%] sm:shrink-0">
                {!failedImgs[project.heroImage] ? (
                  <img
                    src={project.heroImage}
                    alt={project.name}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    onError={() =>
                      setFailedImgs((prev) => ({ ...prev, [project.heroImage]: true }))
                    }
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#211D1E] to-[#3B2E22] p-5 text-center">
                    <span className="font-display text-sm font-semibold text-[#F3EFEA]">
                      {project.sector}
                    </span>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#141112]/85 via-[#141112]/35 to-transparent px-3.5 py-2.5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/95">
                    <Globe2 className="h-3.5 w-3.5 text-[#F59626]" />
                    <span>{project.domain}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <p className="text-xs font-medium text-[#9A5200]">{project.sector}</p>
                <h3 className="font-display mt-1 text-lg font-semibold leading-snug text-[#141213]">
                  {project.name}
                </h3>
                <p className="mt-1 text-sm font-semibold text-[#2A2627]">{project.systemType}</p>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#504C4A]">{project.summary}</p>

                <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
                  <button
                    type="button"
                    onClick={() => setActivePrototype(project)}
                    className="nc-neu-btn nc-transition nc-btn-press inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold text-[#141213]"
                  >
                    <span>Preview prototype</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#9A5200]" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onEnlist(
                        "Professional",
                        `Interested in a system like ${project.name} — ${project.systemType}.`
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#504C4A] transition-colors hover:text-[#141213]"
                  >
                    <span>Request build</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <CorporatePrototypeModal
        prototype={activePrototype}
        onClose={() => setActivePrototype(null)}
        onTrySandbox={onTrySandbox || (() => onEnlist("Professional", "Requesting live workspace trial."))}
        onEnlist={onEnlist}
      />
    </section>
  );
}
