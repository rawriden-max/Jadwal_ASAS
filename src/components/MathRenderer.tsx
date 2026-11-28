import React from 'react';
import katex from 'katex';

interface MathRendererProps {
  text: string;
  displayFormula?: string;
  className?: string;
}

function renderKatexHtml(expr: string, displayMode: boolean): string {
  try {
    return katex.renderToString(expr, {
      displayMode,
      throwOnError: false,
      strict: false
    });
  } catch {
    return expr;
  }
}

export const MathRenderer: React.FC<MathRendererProps> = ({
  text,
  displayFormula,
  className = ''
}) => {
  if (displayFormula) {
    const html = renderKatexHtml(displayFormula, true);
    return (
      <div
        className={`w-full overflow-x-auto py-2 px-1 text-center ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  // Split by $$...$$ (display) or $...$ (inline)
  const tokens = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);

  return (
    <span className={className}>
      {tokens.map((token, idx) => {
        if (token.startsWith('$$') && token.endsWith('$$') && token.length > 4) {
          const expr = token.slice(2, -2).trim();
          const html = renderKatexHtml(expr, true);
          return (
            <span
              key={idx}
              className="block w-full overflow-x-auto my-2 py-1"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        if (token.startsWith('$') && token.endsWith('$') && token.length > 2) {
          const expr = token.slice(1, -1).trim();
          const html = renderKatexHtml(expr, false);
          return (
            <span
              key={idx}
              className="inline-block align-middle max-w-full overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return <React.Fragment key={idx}>{token}</React.Fragment>;
      })}
    </span>
  );
};
