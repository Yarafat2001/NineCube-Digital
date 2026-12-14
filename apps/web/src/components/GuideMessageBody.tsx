import React from "react";

function renderInlineEmphasis(text: string): React.ReactNode {
  // Support subtle **bold** emphasis if present while keeping plain text crisp.
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  if (parts.length === 1) return text;
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#141213]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderBulletLine(rawLine: string, isDark: boolean) {
  const clean = rawLine.replace(/^[•\-*]\s+/, "").trim();
  // Highlight leading label before em-dash ("Starter — ...") or colon ("Low SKUs: ...")
  const dashIdx = clean.indexOf(" — ");
  const colonIdx = clean.indexOf(": ");

  if (dashIdx > 0 && dashIdx <= 36) {
    const head = clean.slice(0, dashIdx);
    const tail = clean.slice(dashIdx + 3);
    return (
      <>
        <span className={`font-semibold ${isDark ? "text-white" : "text-[#141213]"}`}>
          {head}
        </span>
        <span className={isDark ? "text-[#B5AEA7]" : "text-[#504C4A]"}> — </span>
        <span className="font-mono-num">{renderInlineEmphasis(tail)}</span>
      </>
    );
  }

  if (colonIdx > 0 && colonIdx <= 28) {
    const head = clean.slice(0, colonIdx);
    const tail = clean.slice(colonIdx + 2);
    return (
      <>
        <span className={`font-semibold ${isDark ? "text-white" : "text-[#141213]"}`}>
          {head}:{" "}
        </span>
        <span className="font-mono-num">{renderInlineEmphasis(tail)}</span>
      </>
    );
  }

  return <span className="font-mono-num">{renderInlineEmphasis(clean)}</span>;
}

/**
 * Formats plain-text NineCube Guide replies into structured, executive paragraphs
 * and scannable bullet lists in the prototype Inter type scale.
 */
export function GuideMessageBody({
  text,
  tone = "bot"
}: {
  text: string;
  tone?: "user" | "bot" | "error";
}) {
  const isDark = tone === "user";
  const blocks = String(text || "")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  if (blocks.length === 0) return null;

  return (
    <div className="space-y-2.5 font-sans leading-[1.58] tracking-[-0.005em]">
      {blocks.map((block, bIdx) => {
        const lines = block
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        const bulletLines = lines.filter((l) => /^[•\-*]\s+/.test(l));
        const allBullets = bulletLines.length === lines.length && lines.length > 0;

        if (allBullets) {
          return (
            <ul key={bIdx} className="m-0 list-none space-y-1.5 p-0">
              {lines.map((line, lIdx) => (
                <li key={lIdx} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-[2px] ${
                      tone === "error"
                        ? "bg-[#B83A3A]"
                        : isDark
                          ? "bg-[#f6b23d]"
                          : "bg-[#f59e0b]"
                    }`}
                  />
                  <span className="min-w-0 flex-1">{renderBulletLine(line, isDark)}</span>
                </li>
              ))}
            </ul>
          );
        }

        // Mixed block (e.g. a lead sentence followed by bullet items without an extra blank line)
        if (bulletLines.length > 0) {
          return (
            <div key={bIdx} className="space-y-1.5">
              {lines.map((line, lIdx) =>
                /^[•\-*]\s+/.test(line) ? (
                  <div key={lIdx} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-[2px] ${
                        tone === "error" ? "bg-[#B83A3A]" : "bg-[#f59e0b]"
                      }`}
                    />
                    <span className="min-w-0 flex-1">{renderBulletLine(line, isDark)}</span>
                  </div>
                ) : (
                  <p key={lIdx} className="m-0">
                    {renderInlineEmphasis(line)}
                  </p>
                )
              )}
            </div>
          );
        }

        return (
          <p key={bIdx} className="m-0 whitespace-pre-wrap">
            {renderInlineEmphasis(block)}
          </p>
        );
      })}
    </div>
  );
}
