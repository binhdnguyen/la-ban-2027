import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CommentTrigger } from "@/components/program-comments/comment-trigger";

function renderTrigger(count?: number) {
  return renderToStaticMarkup(
    <div className="program-tab-shell">
      <button className="program-tab" type="button">
        Hồ sơ IT-E7
      </button>
      <CommentTrigger programCode="IT-E7" count={count} onClick={() => undefined} />
    </div>,
  );
}

describe("CommentTrigger", () => {
  it("renders as a sibling button with an icon and an accessible count label", () => {
    const html = renderTrigger(4);
    const buttons = html.match(/<button\b[^>]*>[\s\S]*?<\/button>/g) ?? [];

    expect(buttons).toHaveLength(2);
    expect(html).toMatch(/^<div class="program-tab-shell"><button[\s\S]*<\/button><button[\s\S]*<\/button><\/div>$/);
    expect(buttons[1]).toContain("<svg");
    expect(buttons[1].match(/<button\b/g)).toHaveLength(1);
    expect(buttons[1]).toContain('aria-label="Mở 4 bình luận về IT-E7"');
  });

  it("does not announce an unavailable count as zero", () => {
    const html = renderTrigger();

    expect(html).toContain('aria-label="Mở bình luận về IT-E7"');
    expect(html).not.toContain("Mở 0 bình luận");
  });
});
