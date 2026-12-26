import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const COMPONENTS: Components = {
  p: ({ children }) => <p className="mt-4 leading-7 first:mt-0">{children}</p>,
  ul: ({ children }) => <ul className="mt-4 list-disc space-y-2 pl-6 marker:text-primary">{children}</ul>,
  ol: ({ children }) => <ol className="mt-4 list-decimal space-y-2 pl-6 marker:font-semibold marker:text-primary">{children}</ol>,
  li: ({ children }) => <li className="pl-1 leading-7">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  code: ({ children }) => <code className="break-words rounded bg-secondary px-1.5 py-0.5 text-[0.9em]">{children}</code>,
  blockquote: ({ children }) => <blockquote className="mt-4 rounded-2xl bg-accent/60 px-5 py-4">{children}</blockquote>,
  table: ({ children }) => (
    <div className="mt-4 overflow-x-auto rounded-2xl border-2 border-ink">
      <table className="w-full min-w-[420px] text-left text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="border-b-2 border-ink bg-secondary">{children}</thead>,
  th: ({ children }) => <th scope="col" className="px-4 py-2.5 font-semibold">{children}</th>,
  td: ({ children }) => <td className="border-t border-border px-4 py-2.5 align-top leading-6">{children}</td>,
};

export default function LessonBody({ children }: { children: string }) {
  return (
    <div className="max-w-[68ch] text-[15px] text-foreground/85">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>{children}</ReactMarkdown>
    </div>
  );
}
