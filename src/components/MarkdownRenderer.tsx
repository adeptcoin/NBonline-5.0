import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Hash, Copy, Check, ExternalLink } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  className?: string;
  baseFontSize?: number;
  h1Color?: string;
}

const CodeBlockWithCopy: React.FC<{ language?: string; codeString: string }> = ({ language, codeString }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(codeString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative my-3 rounded-xl overflow-hidden border border-slate-800 bg-[#09111c] shadow-lg">
      <div className="bg-[#0e1b2e]/90 px-3.5 py-1.5 text-[11px] font-mono text-slate-400 flex items-center justify-between border-b border-slate-800">
        <span className="text-blue-400/90 font-semibold">{language || 'code'}</span>
        <button
          onClick={handleCopy}
          className="hover:text-white text-slate-400 flex items-center gap-1.5 cursor-pointer text-[11px] px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 transition-colors"
          title="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[12.5px] font-mono text-slate-200 bg-[#070d16] leading-relaxed select-text">
        <code>{codeString}</code>
      </pre>
    </div>
  );
};

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = React.memo(({
  content,
  className = '',
  baseFontSize = 13.5,
  h1Color = 'blue',
}) => {
  const getH1ColorClasses = () => {
    switch (h1Color) {
      case 'sky':
        return 'text-sky-400 border-sky-500/20';
      case 'cyan':
        return 'text-cyan-400 border-cyan-500/20';
      case 'emerald':
        return 'text-[#00e676] border-emerald-500/20';
      case 'purple':
        return 'text-purple-400 border-purple-500/20';
      case 'amber':
        return 'text-amber-400 border-amber-500/20';
      case 'blue':
      default:
        return 'text-blue-400 border-blue-500/20';
    }
  };

  return (
    <div
      className={`markdown-body text-slate-200 select-text leading-relaxed font-sans ${className}`}
      style={{ fontSize: `${baseFontSize}px` }}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // H1: Prominent Large Font, Vibrant Blue, Prefix Hash
          h1: ({ children }) => (
            <h1
              className={`text-[22px] sm:text-[24px] font-extrabold tracking-tight pb-2 mb-3.5 mt-5 first:mt-0 flex items-center gap-2.5 border-b ${getH1ColorClasses()}`}
            >
              <span className="p-1 rounded-md bg-blue-500/10 border border-blue-500/30 flex items-center justify-center shrink-0">
                <Hash className="w-4 h-4 text-blue-400" />
              </span>
              <span className="leading-tight">{children}</span>
            </h1>
          ),

          // H2: Distinct 2nd Level Heading, Sky Blue, Clear Hierarchy
          h2: ({ children }) => (
            <h2 className="text-[18px] sm:text-[19px] font-bold text-sky-400 pb-1.5 mb-2.5 mt-4 flex items-center gap-2 border-b border-slate-800">
              <span className="text-sky-400/80 text-[15px] font-mono select-none">##</span>
              <span className="leading-snug">{children}</span>
            </h2>
          ),

          // H3: 3rd Level Heading, Cyan Tint
          h3: ({ children }) => (
            <h3 className="text-[15.5px] font-semibold text-cyan-300 mb-2 mt-3 flex items-center gap-1.5">
              <span className="text-cyan-400/60 text-[13px] font-mono select-none">###</span>
              <span>{children}</span>
            </h3>
          ),

          // H4: 4th Level Heading, Indigo/Slate Tint
          h4: ({ children }) => (
            <h4 className="text-[14px] font-semibold text-indigo-300 mb-1.5 mt-2.5">
              {children}
            </h4>
          ),

          // H5 & H6
          h5: ({ children }) => (
            <h5 className="text-[13px] font-semibold text-slate-300 mb-1 mt-2 uppercase tracking-wide">
              {children}
            </h5>
          ),
          h6: ({ children }) => (
            <h6 className="text-[12px] font-medium text-slate-400 mb-1 mt-1.5 uppercase">
              {children}
            </h6>
          ),

          // Paragraphs
          p: ({ children }) => (
            <p className="mb-2.5 last:mb-0 text-slate-300 leading-relaxed font-normal">
              {children}
            </p>
          ),

          // Links
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="text-blue-400 hover:text-sky-300 underline underline-offset-3 decoration-blue-500/40 hover:decoration-sky-300 inline-flex items-center gap-0.5 transition-colors font-medium"
            >
              <span>{children}</span>
              <ExternalLink className="w-3 h-3 opacity-60 inline" />
            </a>
          ),

          // Strong & Emphasis
          strong: ({ children }) => (
            <strong className="font-bold text-white drop-shadow-sm">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="italic text-emerald-200/90">{children}</em>
          ),
          del: ({ children }) => (
            <del className="line-through text-slate-500 opacity-80">{children}</del>
          ),

          // Lists
          ul: ({ children }) => (
            <ul className="list-disc list-outside mb-3 space-y-1.5 text-slate-300 pl-5">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-outside mb-3 space-y-1.5 text-slate-300 pl-5">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed pl-1 marker:text-blue-400">{children}</li>
          ),

          // Blockquote
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-blue-500 bg-blue-950/20 px-4 py-2.5 my-3 rounded-r-xl text-slate-300 italic border-y-0 border-r-0">
              {children}
            </blockquote>
          ),

          // Code
          code: ({ className, children, ...props }) => {
            const isInline = !className && typeof children === 'string' && !children.includes('\n');
            if (isInline) {
              return (
                <code
                  className="bg-[#1e293b]/90 text-pink-400 px-1.5 py-0.5 rounded-md text-[0.9em] font-mono border border-slate-700/60 mx-0.5 inline-block align-baseline"
                  {...props}
                >
                  {children}
                </code>
              );
            }

            const lang = className?.replace('language-', '') || '';
            const codeString = String(children).replace(/\n$/, '');

            return <CodeBlockWithCopy language={lang} codeString={codeString} />;
          },

          // Tables
          table: ({ children }) => (
            <div className="overflow-x-auto my-3.5 rounded-xl border border-slate-800 bg-[#0c1422] shadow-md">
              <table className="w-full text-left text-[12.5px] border-collapse">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#142033] text-blue-300 uppercase font-bold text-[11px] tracking-wider border-b border-slate-800">
              {children}
            </thead>
          ),
          tbody: ({ children }) => <tbody className="divide-y divide-slate-800/80">{children}</tbody>,
          tr: ({ children }) => <tr className="hover:bg-blue-950/20 transition-colors">{children}</tr>,
          th: ({ children }) => <th className="px-3.5 py-2.5 text-blue-300 font-semibold">{children}</th>,
          td: ({ children }) => <td className="px-3.5 py-2.5 text-slate-300">{children}</td>,

          // Horizontal Rule
          hr: () => <hr className="border-t border-slate-800 my-4" />,

          // Checkboxes (Task Lists)
          input: ({ type, checked }) => {
            if (type === 'checkbox') {
              return (
                <input
                  type="checkbox"
                  checked={checked}
                  readOnly
                  className="mr-2 accent-blue-500 rounded cursor-default align-middle"
                />
              );
            }
            return null;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
});
