import { Fragment } from "react";

export function RichText({ text, className = "" }: { text: string; className?: string }) {
  const blocks = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className={`space-y-8 text-sm font-light leading-relaxed text-ash ${className}`}>
      {blocks.map((block, index) => {
        if (block.startsWith("## ")) {
          return (
            <section key={index}>
              <h2 className="mb-2 font-display text-xl uppercase text-bone">{block.slice(3).trim()}</h2>
            </section>
          );
        }
        const lines = block.split("\n");
        return (
          <p key={index}>
            {lines.map((line, lineIndex) => (
              <Fragment key={lineIndex}>
                {lineIndex > 0 ? <br /> : null}
                {line}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
