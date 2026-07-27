// @vitest-environment jsdom

import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const clientMocks = vi.hoisted(() => ({
  fetchComments: vi.fn(),
  publishComment: vi.fn(),
}));

vi.mock("@/components/program-comments/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/components/program-comments/client")>();
  return {
    ...actual,
    fetchComments: clientMocks.fetchComments,
    publishComment: clientMocks.publishComment,
  };
});

import { CommentForm } from "@/components/program-comments/comment-form";
import { CommentPanel } from "@/components/program-comments/comment-panel";
import type { CommentPage, ProgramSummary, PublicComment } from "@/lib/comments/types";

type Deferred<T> = {
  promise: Promise<T>;
  resolve(value: T): void;
  reject(reason?: unknown): void;
};

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

const programA: ProgramSummary = { code: "IT-E7", name: "Global ICT", school: "HUST" };
const programB: ProgramSummary = { code: "EP03", name: "Kinh tế học", school: "NEU" };

function comment(
  programCode: string,
  id = `${programCode}-comment`,
  createdAt = "2026-07-26T00:00:00.000Z",
): PublicComment {
  return {
    id,
    programCode,
    displayName: "Người học",
    bodyMarkdown: `Bình luận ${programCode}`,
    createdAt,
  };
}

function page(
  comments: PublicComment[],
  visibleCount = comments.length,
  nextCursor: string | null = null,
): CommentPage {
  return { comments, visibleCount, nextCursor };
}

let root: Root | null = null;
let container: HTMLDivElement | null = null;

async function render(ui: ReactNode) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => {
    root?.render(ui);
    await Promise.resolve();
  });

  return {
    async rerender(next: React.ReactNode) {
      await act(async () => {
        root?.render(next);
        await Promise.resolve();
      });
    },
  };
}

async function flushReact() {
  await act(async () => {
    await Promise.resolve();
  });
}

function setTextArea(value: string) {
  const textArea = document.querySelector<HTMLTextAreaElement>("#comment-body");
  if (!textArea) throw new Error("Expected comment textarea");
  const valueSetter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
  if (!valueSetter) throw new Error("Expected textarea value setter");

  act(() => {
    valueSetter.call(textArea, value);
    textArea.dispatchEvent(new Event("input", { bubbles: true }));
  });
  return textArea;
}

async function submitComment() {
  const form = document.querySelector<HTMLFormElement>(".comment-form");
  if (!form) throw new Error("Expected comment form");
  await act(async () => {
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await Promise.resolve();
  });
}

beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.open = true;
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, "close", {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.open = false;
    },
  });
});

afterEach(async () => {
  if (root) {
    await act(async () => root?.unmount());
  }
  container?.remove();
  root = null;
  container = null;
  document.body.style.overflow = "";
  document.body.replaceChildren();
  vi.clearAllMocks();
});

describe("CommentForm async draft handling", () => {
  it("preserves body edits made while an earlier publish request is pending", async () => {
    const pendingPublish = deferred<{ comment: PublicComment; visibleCount: number }>();
    clientMocks.publishComment.mockReturnValueOnce(pendingPublish.promise);
    await render(
      <CommentForm programCode={programA.code} onPublished={vi.fn()} onStatusChange={vi.fn()} />,
    );

    setTextArea("Nội dung đã gửi");
    await submitComment();
    const textArea = setTextArea("Bản nháp mới hơn");

    await act(async () => {
      pendingPublish.resolve({ comment: comment(programA.code), visibleCount: 1 });
      await pendingPublish.promise;
    });

    expect(textArea.value).toBe("Bản nháp mới hơn");
  });
});

describe("CommentPanel display names", () => {
  it("renders a valid 60-character unbroken display name in a dedicated wrapping element", async () => {
    const longName = "A".repeat(60);
    clientMocks.fetchComments.mockResolvedValueOnce(
      page([{ ...comment(programA.code), displayName: longName }]),
    );
    await render(
      <CommentPanel program={programA} opener={null} onClose={vi.fn()} onVisibleCountChange={vi.fn()} />,
    );
    await flushReact();

    expect(document.querySelector(".comment-item__author")?.textContent).toBe(longName);
  });
});

describe("CommentPanel chronological order", () => {
  it("renders oldest first while merging a publication and the next page", async () => {
    const oldest = {
      ...comment(programA.code, "oldest-comment", "2026-07-26T00:00:00.000Z"),
      displayName: "Cũ nhất",
    };
    const middle = {
      ...comment(programA.code, "middle-comment", "2026-07-26T01:00:00.000Z"),
      displayName: "Ở giữa",
    };
    const newest = {
      ...comment(programA.code, "newest-comment", "2026-07-26T02:00:00.000Z"),
      displayName: "Mới nhất",
    };
    clientMocks.fetchComments
      .mockResolvedValueOnce(page([oldest], 2, "next-page"))
      .mockResolvedValueOnce(page([middle], 3));
    clientMocks.publishComment.mockResolvedValueOnce({ comment: newest, visibleCount: 3 });
    await render(
      <CommentPanel program={programA} opener={null} onClose={vi.fn()} onVisibleCountChange={vi.fn()} />,
    );
    await flushReact();

    expect(document.querySelector("#comment-stream-title")?.textContent).toBe("Cũ nhất trước");
    setTextArea("Bình luận mới");
    await submitComment();
    await flushReact();
    expect(
      [...document.querySelectorAll(".comment-item__author")].map((element) => element.textContent),
    ).toEqual(["Cũ nhất", "Mới nhất"]);

    const loadMoreButton = [...document.querySelectorAll<HTMLButtonElement>("button")].find(
      (button) => button.textContent === "Xem thêm",
    );
    if (!loadMoreButton) throw new Error("Expected load-more button");
    await act(async () => {
      loadMoreButton.click();
      await Promise.resolve();
    });
    await flushReact();

    expect(
      [...document.querySelectorAll(".comment-item__author")].map((element) => element.textContent),
    ).toEqual(["Cũ nhất", "Ở giữa", "Mới nhất"]);
  });
});

describe("CommentPanel request races", () => {
  it("announces only the deduplicated comments added by the next page", async () => {
    const existing = comment(programA.code, "existing-comment");
    const added = comment(programA.code, "added-comment");
    clientMocks.fetchComments
      .mockResolvedValueOnce(page([existing], 2, "next-page"))
      .mockResolvedValueOnce(page([existing, added], 2));
    await render(
      <CommentPanel program={programA} opener={null} onClose={vi.fn()} onVisibleCountChange={vi.fn()} />,
    );
    await flushReact();

    const loadMoreButton = [...document.querySelectorAll<HTMLButtonElement>("button")].find(
      (button) => button.textContent === "Xem thêm",
    );
    if (!loadMoreButton) throw new Error("Expected load-more button");
    await act(async () => {
      loadMoreButton.click();
      await Promise.resolve();
    });
    await flushReact();

    expect(document.querySelector('[aria-live="polite"]')?.textContent).toContain(
      `Đã tải thêm 1 bình luận về ${programA.code}.`,
    );
    expect(document.querySelectorAll(".comment-item")).toHaveLength(2);
  });

  it("keeps a list-load error and retry after a successful publish", async () => {
    clientMocks.fetchComments.mockRejectedValueOnce(new Error("offline"));
    clientMocks.publishComment.mockResolvedValueOnce({
      comment: comment(programA.code),
      visibleCount: 3,
    });
    await render(
      <CommentPanel program={programA} opener={null} onClose={vi.fn()} onVisibleCountChange={vi.fn()} />,
    );
    await flushReact();

    expect(document.body.textContent).toContain("Không thể tải bình luận lúc này");
    setTextArea("Bình luận mới");
    await submitComment();

    expect(document.body.textContent).toContain("Thử lại");
    expect(document.body.textContent).toContain(`Bình luận ${programA.code}`);
  });

  it("preserves a publish newer than an in-flight list request, then trusts a later fresh response", async () => {
    const staleList = deferred<CommentPage>();
    const freshList = deferred<CommentPage>();
    clientMocks.fetchComments
      .mockReturnValueOnce(staleList.promise)
      .mockReturnValueOnce(freshList.promise);
    clientMocks.publishComment.mockResolvedValueOnce({
      comment: comment(programA.code),
      visibleCount: 1,
    });
    const panel = await render(
      <CommentPanel program={programA} opener={null} onClose={vi.fn()} onVisibleCountChange={vi.fn()} />,
    );

    setTextArea("Bình luận mới");
    await submitComment();
    await act(async () => {
      staleList.resolve(page([], 0));
      await staleList.promise;
    });

    expect(document.body.textContent).toContain(`Bình luận ${programA.code}`);
    expect(document.body.textContent).toContain("1 bình luận");

    await panel.rerender(
      <CommentPanel program={null} opener={null} onClose={vi.fn()} onVisibleCountChange={vi.fn()} />,
    );
    await panel.rerender(
      <CommentPanel program={programA} opener={null} onClose={vi.fn()} onVisibleCountChange={vi.fn()} />,
    );
    await flushReact();
    expect(clientMocks.fetchComments).toHaveBeenCalledTimes(2);

    await act(async () => {
      freshList.resolve(page([], 0));
      await freshList.promise;
    });

    expect(document.body.textContent).not.toContain(`Bình luận ${programA.code}`);
    expect(document.body.textContent).toContain("0 bình luận");
  });

  it("aborts an in-flight list request when the program changes", async () => {
    const firstList = deferred<CommentPage>();
    const secondList = deferred<CommentPage>();
    const signals: AbortSignal[] = [];
    clientMocks.fetchComments.mockImplementation((_programCode: string, _cursor: string | null, signal: AbortSignal) => {
      signals.push(signal);
      return signals.length === 1 ? firstList.promise : secondList.promise;
    });
    const panel = await render(
      <CommentPanel program={programA} opener={null} onClose={vi.fn()} onVisibleCountChange={vi.fn()} />,
    );

    await panel.rerender(
      <CommentPanel program={programB} opener={null} onClose={vi.fn()} onVisibleCountChange={vi.fn()} />,
    );
    await flushReact();

    expect(signals[0]?.aborted).toBe(true);
    expect(clientMocks.fetchComments).toHaveBeenLastCalledWith(programB.code, null, expect.any(AbortSignal));

    await act(async () => {
      secondList.resolve(page([comment(programB.code)]));
      await secondList.promise;
    });

    expect(document.body.textContent).toContain(`Bình luận về ${programB.code}`);
    expect(document.body.textContent).toContain(`Bình luận ${programB.code}`);
    expect(document.body.textContent).not.toContain(`Bình luận ${programA.code}`);
  });

  it("restores the opener focus and body scrolling when closed", async () => {
    const waitingList = deferred<CommentPage>();
    clientMocks.fetchComments.mockReturnValueOnce(waitingList.promise);
    const opener = document.createElement("button");
    opener.textContent = "Mở bình luận";
    document.body.append(opener);
    const onClose = vi.fn();
    await render(
      <CommentPanel program={programA} opener={opener} onClose={onClose} onVisibleCountChange={vi.fn()} />,
    );

    expect(document.body.style.overflow).toBe("hidden");
    const closeButton = document.querySelector<HTMLButtonElement>('[aria-label="Đóng bảng bình luận"]');
    if (!closeButton) throw new Error("Expected comment panel close button");
    act(() => closeButton.click());

    expect(onClose).toHaveBeenCalledOnce();
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).toBe(opener);
    expect(document.querySelector<HTMLDialogElement>(".comment-dialog")?.open).toBe(false);
  });

  it("wraps forward Tab from the final Report control to the close button", async () => {
    clientMocks.fetchComments.mockResolvedValueOnce(page([comment(programA.code)]));
    await render(
      <CommentPanel program={programA} opener={null} onClose={vi.fn()} onVisibleCountChange={vi.fn()} />,
    );
    await flushReact();

    const closeButton = document.querySelector<HTMLButtonElement>('[aria-label="Đóng bảng bình luận"]');
    const reportSummary = document.querySelector<HTMLElement>(".comment-report summary");
    if (!closeButton || !reportSummary) throw new Error("Expected dialog focus controls");

    reportSummary.focus();
    const tab = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
    act(() => reportSummary.dispatchEvent(tab));

    expect(tab.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(closeButton);
  });

  it("wraps Shift+Tab from close to the last rendered mobile control", async () => {
    clientMocks.fetchComments.mockResolvedValueOnce(page([]));
    await render(
      <CommentPanel program={programA} opener={null} onClose={vi.fn()} onVisibleCountChange={vi.fn()} />,
    );
    await flushReact();

    const closeButton = document.querySelector<HTMLButtonElement>('[aria-label="Đóng bảng bình luận"]');
    const previewTab = document.querySelector<HTMLButtonElement>('[role="tab"][aria-controls="comment-preview-pane"]');
    const composePane = document.querySelector<HTMLElement>(".comment-form__compose");
    const submitButton = document.querySelector<HTMLButtonElement>('.comment-form button[type="submit"]');
    if (!closeButton || !previewTab || !composePane || !submitButton) throw new Error("Expected mobile dialog controls");
    composePane.style.display = "none";
    submitButton.disabled = true;

    closeButton.focus();
    const tab = new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true });
    act(() => closeButton.dispatchEvent(tab));

    expect(tab.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(previewTab);
  });
});
