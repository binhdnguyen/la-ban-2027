import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MarkdownContent } from "@/components/program-comments/markdown-content";

function render(markdown: string) {
  return renderToStaticMarkup(<MarkdownContent markdown={markdown} />);
}

describe("MarkdownContent", () => {
  it("renders headings and lists from pasted Markdown", () => {
    const html = render("## Tiêu đề\n\n- một\n- hai");

    expect(html).toContain("<h2>Tiêu đề</h2>");
    expect(html).toContain("<ul>");
    expect(html).toContain("<li>một</li>");
  });

  it("renders GFM tables", () => {
    const html = render("| A | B |\n|---|---|\n| 1 | 2 |");

    expect(html).toContain("<table>");
    expect(html).toContain("<th>A</th>");
  });

  it("renders fenced code as a preformatted block", () => {
    expect(render("```ts\nconst answer = 42;\n```")).toContain("<pre>");
  });

  it("renders task-list checkboxes as disabled controls", () => {
    const html = render("- [ ] Việc cần làm");

    expect(html).toContain('<input type="checkbox" disabled=""');
  });

  it("does not render raw HTML", () => {
    expect(render("<script>alert(1)</script>")).not.toContain("<script");
  });

  it("removes executable link protocols", () => {
    const html = render("[x](javascript:alert(1))");

    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("href=");
  });

  it("replaces relative link URLs with an empty URL", () => {
    expect(render("[Nội bộ](/comments/123)")).toContain('href=""');
  });

  it("does not render remote images", () => {
    expect(render("![track](https://tracker.test/pixel.gif)")).not.toContain("<img");
  });

  it("protects external links opened in a new tab", () => {
    const html = render("[Nguồn](https://example.com)");

    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="nofollow noreferrer noopener"');
  });
});
