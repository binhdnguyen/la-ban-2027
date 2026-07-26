import ReactMarkdown from "react-markdown";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";

const safeMarkdownSchema = {
  ...defaultSchema,
  tagNames: defaultSchema.tagNames?.filter((tagName) => tagName !== "img"),
  protocols: {
    ...defaultSchema.protocols,
    href: ["http", "https", "mailto"],
  },
};

function safeUrlTransform(url: string): string {
  try {
    const parsedUrl = new URL(url);

    return ["http:", "https:", "mailto:"].includes(parsedUrl.protocol) ? url : "";
  } catch {
    return "";
  }
}

type MarkdownContentProps = {
  markdown: string;
  className?: string;
};

export function MarkdownContent({ markdown, className }: MarkdownContentProps) {
  return (
    <div className={className ? `comment-markdown ${className}` : "comment-markdown"}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeSanitize, safeMarkdownSchema]]}
        urlTransform={safeUrlTransform}
        components={{
          a({ node, ...props }) {
            void node;
            return <a {...props} target="_blank" rel="nofollow noreferrer noopener" />;
          },
          img({ alt }) {
            return <span>[Hình ảnh đã bị chặn: {alt ?? ""}]</span>;
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
