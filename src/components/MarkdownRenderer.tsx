import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Hash, Copy, Check, ExternalLink, Terminal, Code2 } from 'lucide-react';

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

  const cleanLang = (language || 'python').toLowerCase();

  return (
    <div className="relative my-3.5 rounded-2xl overflow-hidden border border-white/10 bg-slate-950/90 shadow-xl backdrop-blur-xl group">
      <div className="bg-slate-900/90 px-4 py-2 text-[11px] font-mono text-slate-300 flex items-center justify-between border-b border-white/10 backdrop-blur-md">
        <div className="flex items-center gap-2">
          {cleanLang === 'bash' || cleanLang === 'sh' || cleanLang === 'shell' ? (
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Code2 className="w-3.5 h-3.5 text-orange-400" />
          )}
          <span className="text-orange-400 font-bold uppercase tracking-wider text-[10px]">
            {cleanLang || 'CODE'}
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="hover:text-white text-slate-400 flex items-center gap-1.5 cursor-pointer text-[11px] px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-all active:scale-95"
          title="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-semibold">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-[13px] font-mono text-emerald-300 bg-slate-950/70 leading-relaxed select-text scrollbar-thin">
        <code>{codeString}</code>
      </pre>
    </div>
  );
};

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = React.memo(({
  content,
  className = '',
  baseFontSize = 14,
  h1Color = 'orange',
}) => {
  const getH1ColorClasses = () => {
    switch (h1Color) {
      case 'orange':
        return 'text-orange-400 border-orange-500/30';
      case 'emerald':
        return 'text-[#00e676] border-emerald-500/30';
      case 'cyan':
        return 'text-cyan-400 border-cyan-500/30';
      case 'purple':
        return 'text-purple-400 border-purple-500/30';
      case 'blue':
      default:
        return 'text-blue-400 border-blue-500/30';
    }
  };

  return (
    <div
      className={`markdown-body text-slate-100 select-text leading-relaxed font-sans ${className}`}
      style={{ fontSize: `${baseFontSize}px` }}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // H1: Bold, Vibrant with Prefix Icon
          h1: ({ children }) => (
            <h1
              className={`text-[20px] sm:text-[22px] font-extrabold tracking-tight pb-2 mb-3 mt-5 first:mt-0 flex items-center gap-2.5 border-b ${getH1ColorClasses()}`}
            >
              <span className="p-1.5 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center shrink-0">
                <Hash className="w-4 h-4 text-orange-400" />
              </span>
              <span className="leading-tight text-white">{children}</span>
            </h1>
          ),

          // H2: Section Level Heading
          h2: ({ children }) => (
            <h2 className="text-[17px] sm:text-[18px] font-bold text-sky-400 pb-1.5 mb-2.5 mt-4 flex items-center gap-2 border-b border-white/10">
              <span className="text-sky-400/80 text-[14px] font-mono select-none">##</span>
              <span className="leading-snug">{children}</span>
            </h2>
          ),

          // H3: 3rd Level Heading
          h3: ({ children }) => (
            <h3 className="text-[15px] font-semibold text-emerald-300 mb-2 mt-3.5 flex items-center gap-1.5">
              <span className="text-emerald-400/60 text-[12px] font-mono select-none">###</span>
              <span>{children}</span>
            </h3>
          ),

          // H4: 4th Level Heading
          h4: ({ children }) => (
            <h4 className="text-[14px] font-semibold text-cyan-300 mb-1.5 mt-3">
              {children}
            </h4>
          ),

          // H5 & H6
          h5: ({ children }) => (
            <h5 className="text-[13px] font-semibold text-slate-200 mb-1 mt-2 uppercase tracking-wide">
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
            <p className="mb-3 last:mb-0 text-slate-200 leading-relaxed font-normal">
              {children}
            </p>
          ),

          // Links
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="text-cyan-400 hover:text-cyan-300 underline underline-offset-3 decoration-cyan-500/40 hover:decoration-cyan-300 inline-flex items-center gap-1 transition-colors font-medium"
            >
              <span>{children}</span>
              <ExternalLink className="w-3 h-3 opacity-70 inline" />
            </a>
          ),

          // Strong & Emphasis
          strong: ({ children }) => (
            <strong className="font-bold text-white tracking-wide">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="italic text-emerald-200">{children}</em>
          ),
          del: ({ children }) => (
            <del className="line-through text-slate-500 opacity-80">{children}</del>
          ),

          // Lists
          ul: ({ children }) => (
            <ul className="list-disc list-outside my-2.5 space-y-1.5 text-slate-200 pl-5">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-outside my-2.5 space-y-1.5 text-slate-200 pl-5">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed pl-1 marker:text-orange-400 marker:font-bold">{children}</li>
          ),

          // Blockquote
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-emerald-500 bg-emerald-950/20 backdrop-blur-md px-4 py-3 my-3.5 rounded-r-2xl text-slate-200 italic border-y-0 border-r-0 shadow-inner">
              {children}
            </blockquote>
          ),

          // Code
          code: ({ className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || '');
            const rawContent = String(children || '').replace(/\n$/, '');
            const isMultiLine = rawContent.includes('\n') || !!match;

            if (!isMultiLine) {
              return (
                <code
                  className="bg-slate-900/90 text-orange-300 px-1.5 py-0.5 rounded-md text-[0.9em] font-mono border border-white/10 mx-0.5 inline-block align-baseline font-medium"
                  {...props}
                >
                  {children}
                </code>
              );
            }

            const lang = match ? match[1] : '';
            return <CodeBlockWithCopy language={lang} codeString={rawContent} />;
          },

          // Tables
          table: ({ children }) => (
            <div className="overflow-x-auto my-4 rounded-2xl border border-white/10 bg-slate-950/80 shadow-lg backdrop-blur-md">
              <table className="w-full text-left text-[13px] border-collapse">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-slate-900/90 text-orange-300 uppercase font-bold text-[11px] tracking-wider border-b border-white/10">
              {children}
            </thead>
          ),
          tbody: ({ children }) => <tbody className="divide-y divide-white/5">{children}</tbody>,
          tr: ({ children }) => <tr className="hover:bg-white/[0.03] transition-colors">{children}</tr>,
          th: ({ children }) => <th className="px-4 py-3 text-orange-300 font-semibold">{children}</th>,
          td: ({ children }) => <td className="px-4 py-3 text-slate-200">{children}</td>,

          // Horizontal Rule
          hr: () => <hr className="border-t border-white/10 my-4" />,

          // Checkboxes (Task Lists)
          input: ({ type, checked }) => {
            if (type === 'checkbox') {
              return (
                <input
                  type="checkbox"
                  checked={checked}
                  readOnly
                  className="mr-2 accent-emerald-500 rounded cursor-default align-middle"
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

