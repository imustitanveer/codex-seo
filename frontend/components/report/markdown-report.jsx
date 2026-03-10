import ReactMarkdown from 'react-markdown';

const components = {
  h1: ({ children }) => <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">{children}</h1>,
  h2: ({ children }) => <h2 className="mt-8 border-b border-slate-200 pb-2 text-2xl font-semibold text-slate-900">{children}</h2>,
  h3: ({ children }) => <h3 className="mt-6 text-lg font-semibold text-slate-900">{children}</h3>,
  p: ({ children }) => <p className="mt-3 leading-7 text-slate-700">{children}</p>,
  ul: ({ children }) => <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-700">{children}</ul>,
  ol: ({ children }) => <ol className="mt-3 list-decimal space-y-1 pl-5 text-slate-700">{children}</ol>,
  li: ({ children }) => <li className="leading-7">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-slate-900">{children}</strong>,
  a: ({ children, href }) => <a href={href} className="font-medium text-brand-700 underline decoration-brand-200 underline-offset-4">{children}</a>,
  code: ({ inline, children }) =>
    inline ? (
      <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">{children}</code>
    ) : (
      <code className="block overflow-auto rounded-xl border border-slate-200 bg-slate-900 p-3 text-xs text-slate-100">{children}</code>
    ),
  pre: ({ children }) => <pre className="mt-3 overflow-auto">{children}</pre>,
  blockquote: ({ children }) => <blockquote className="mt-3 border-l-4 border-brand-300 bg-brand-50/60 px-3 py-2 text-slate-700">{children}</blockquote>
};

export function MarkdownReport({ markdown }) {
  return (
    <div className="card p-5 md:p-6">
      <h3 className="text-lg font-semibold">Formatted report</h3>
      <div className="mt-2 text-sm">
        <ReactMarkdown components={components}>{markdown || 'No markdown report available.'}</ReactMarkdown>
      </div>
    </div>
  );
}
