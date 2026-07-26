// @vitest-environment jsdom

import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const routerMocks = vi.hoisted(() => ({ refresh: vi.fn() }));
const clientMocks = vi.hoisted(() => ({
  fetchAdminComments: vi.fn(),
  loginAdmin: vi.fn(),
  logoutAdmin: vi.fn(),
  updateAdminCommentStatus: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => routerMocks }));
vi.mock("@/components/program-comments/admin-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/components/program-comments/admin-client")>();
  return { ...actual, ...clientMocks };
});

import { AdminLogin } from "@/components/program-comments/admin-login";
import { ModerationClient } from "@/components/program-comments/moderation-client";
import type { AdminComment, AdminCommentPage } from "@/components/program-comments/admin-client";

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

function comment(status: "visible" | "hidden", id = "00000000-0000-4000-8000-000000000001"): AdminComment {
  return {
    id,
    programCode: "IT-E7",
    displayName: "Người học",
    bodyMarkdown: `**Nội dung bình luận ${id}**`,
    createdAt: "2026-07-26T00:00:00.000Z",
    status,
    hiddenAt: status === "hidden" ? "2026-07-26T01:00:00.000Z" : null,
    hiddenReason: status === "hidden" ? "Vi phạm quy tắc" : null,
    reportCount: 1,
    reportReasons: ["spam"],
  };
}

function page(comments: AdminComment[], nextCursor: string | null = null): AdminCommentPage {
  return { comments, nextCursor };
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
}

async function flushReact() {
  await act(async () => {
    await Promise.resolve();
  });
}

function setInput(selector: string, value: string) {
  const input = document.querySelector<HTMLInputElement | HTMLSelectElement>(selector);
  if (!input) throw new Error(`Expected ${selector}`);
  const prototype = input instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  const valueSetter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
  if (!valueSetter) throw new Error("Expected value setter");
  act(() => {
    valueSetter.call(input, value);
    input.dispatchEvent(new Event(input instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }));
  });
  return input;
}

async function submit(selector: string) {
  const form = document.querySelector<HTMLFormElement>(selector);
  if (!form) throw new Error(`Expected ${selector}`);
  await act(async () => {
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await Promise.resolve();
  });
}

afterEach(async () => {
  if (root) await act(async () => root?.unmount());
  container?.remove();
  root = null;
  container = null;
  document.body.replaceChildren();
  vi.clearAllMocks();
});

describe("AdminLogin", () => {
  it("clears the password after a failed response and shows only a generic authentication error", async () => {
    const pendingLogin = deferred<void>();
    clientMocks.loginAdmin.mockReturnValueOnce(pendingLogin.promise);
    await render(<AdminLogin />);

    const password = setInput("#admin-password", "khong-luu-mat-khau") as HTMLInputElement;
    await submit(".admin-login form");
    expect(password.value).toBe("khong-luu-mat-khau");

    await act(async () => {
      pendingLogin.reject(new Error("server detail must not render"));
      await pendingLogin.promise.catch(() => undefined);
    });

    expect(password.value).toBe("");
    expect(document.body.textContent).toContain("Không thể xác thực. Vui lòng kiểm tra mật khẩu và thử lại.");
    expect(document.body.textContent).not.toContain("server detail must not render");
    expect(routerMocks.refresh).not.toHaveBeenCalled();
  });

  it("keeps the password while login is pending, then clears it and refreshes once on success", async () => {
    const pendingLogin = deferred<void>();
    clientMocks.loginAdmin.mockReturnValueOnce(pendingLogin.promise);
    await render(<AdminLogin />);

    const password = setInput("#admin-password", "mat-khau-tam-thoi") as HTMLInputElement;
    await submit(".admin-login form");
    expect(password.value).toBe("mat-khau-tam-thoi");
    expect(routerMocks.refresh).not.toHaveBeenCalled();

    await act(async () => {
      pendingLogin.resolve();
      await pendingLogin.promise;
    });

    expect(password.value).toBe("");
    expect(routerMocks.refresh).toHaveBeenCalledTimes(1);
  });
});

describe("ModerationClient", () => {
  it("renders a valid 60-character unbroken display name in a dedicated wrapping element", async () => {
    const longName = "A".repeat(60);
    clientMocks.fetchAdminComments.mockResolvedValueOnce(
      page([{ ...comment("visible"), displayName: longName }]),
    );
    await render(<ModerationClient programCodes={["IT-E7"]} />);
    await flushReact();

    expect(document.querySelector(".moderation-card__identity h3")?.textContent).toBe(longName);
  });

  it("aborts and ignores an old response when a filter changes", async () => {
    const oldRequest = deferred<AdminCommentPage>();
    const newRequest = deferred<AdminCommentPage>();
    const signals: AbortSignal[] = [];
    clientMocks.fetchAdminComments.mockImplementation(
      (_status: string, _program: string | null, _cursor: string | null, signal: AbortSignal) => {
        signals.push(signal);
        return signals.length === 1 ? oldRequest.promise : newRequest.promise;
      },
    );
    await render(<ModerationClient programCodes={["IT-E7"]} />);
    await flushReact();
    setInput(".moderation-toolbar select", "hidden");

    expect(signals[0]?.aborted).toBe(true);
    expect(clientMocks.fetchAdminComments).toHaveBeenLastCalledWith("hidden", null, null, expect.any(AbortSignal));

    // Resolve the old request immediately after the filter event, before yielding to React.
    await act(async () => {
      oldRequest.resolve(page([comment("visible", "00000000-0000-4000-8000-000000000003")]));
      await oldRequest.promise;
    });
    expect(document.body.textContent).not.toContain("00000000-0000-4000-8000-000000000003");

    await act(async () => {
      newRequest.resolve(page([comment("hidden", "00000000-0000-4000-8000-000000000002")]));
      await newRequest.promise;
    });

    expect(document.body.textContent).toContain("00000000-0000-4000-8000-000000000002");
    expect(document.body.textContent).not.toContain("00000000-0000-4000-8000-000000000003");
  });

  it("tracks concurrent moderation actions independently by comment", async () => {
    const pendingA = deferred<void>();
    const pendingB = deferred<void>();
    const commentA = comment("visible", "00000000-0000-4000-8000-000000000006");
    const commentB = comment("visible", "00000000-0000-4000-8000-000000000007");
    clientMocks.fetchAdminComments.mockResolvedValue(page([commentA, commentB]));
    clientMocks.updateAdminCommentStatus
      .mockReturnValueOnce(pendingA.promise)
      .mockReturnValueOnce(pendingB.promise);
    await render(<ModerationClient programCodes={["IT-E7"]} />);
    await flushReact();

    const inputA = setInput(`#hide-reason-${commentA.id}`, "Ẩn bình luận A");
    const inputB = setInput(`#hide-reason-${commentB.id}`, "Ẩn bình luận B");
    const formA = inputA.closest("form");
    const formB = inputB.closest("form");
    const buttonA = formA?.querySelector<HTMLButtonElement>('button[type="submit"]');
    const buttonB = formB?.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (!formA || !formB || !buttonA || !buttonB) throw new Error("Expected moderation forms");

    await act(async () => {
      formA.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(buttonA.disabled).toBe(true);

    await act(async () => {
      formB.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(buttonA.disabled).toBe(true);
    expect(buttonB.disabled).toBe(true);
    act(() => buttonA.click());
    expect(clientMocks.updateAdminCommentStatus).toHaveBeenCalledTimes(2);

    await act(async () => {
      pendingA.resolve();
      await pendingA.promise;
    });
    await flushReact();
    expect(buttonA.disabled).toBe(false);
    expect(buttonB.disabled).toBe(true);

    await act(async () => {
      pendingB.resolve();
      await pendingB.promise;
    });
    await flushReact();
    expect(buttonA.disabled).toBe(false);
    expect(buttonB.disabled).toBe(false);
  });

  it("does not change a card to hidden before the PATCH succeeds", async () => {
    const pendingUpdate = deferred<void>();
    clientMocks.fetchAdminComments
      .mockResolvedValueOnce(page([comment("visible")]))
      .mockResolvedValueOnce(page([comment("hidden")]));
    clientMocks.updateAdminCommentStatus.mockReturnValueOnce(pendingUpdate.promise);
    await render(<ModerationClient programCodes={["IT-E7"]} />);
    await flushReact();

    setInput('[id^="hide-reason-"]', "Nội dung không phù hợp");
    await submit(".moderation-actions form");
    expect(document.querySelector(".moderation-status")?.textContent).toContain("Đang hiển thị");

    await act(async () => {
      pendingUpdate.resolve();
      await pendingUpdate.promise;
    });
    await flushReact();
    expect(document.querySelector(".moderation-status")?.textContent).toContain("Đã ẩn");
  });

  it("requires in-page confirmation before restoring a hidden comment", async () => {
    const pendingUpdate = deferred<void>();
    clientMocks.fetchAdminComments
      .mockResolvedValueOnce(page([comment("hidden")]))
      .mockResolvedValueOnce(page([comment("visible")]));
    clientMocks.updateAdminCommentStatus.mockReturnValueOnce(pendingUpdate.promise);
    await render(<ModerationClient programCodes={["IT-E7"]} />);
    await flushReact();

    const restoreButton = [...document.querySelectorAll<HTMLButtonElement>("button")].find((button) =>
      button.textContent?.includes("Khôi phục bình luận"),
    );
    if (!restoreButton) throw new Error("Expected restore button");
    act(() => restoreButton.click());

    expect(document.body.textContent).toContain("Khôi phục bình luận này để hiển thị công khai?");
    expect(clientMocks.updateAdminCommentStatus).not.toHaveBeenCalled();

    const confirmButton = [...document.querySelectorAll<HTMLButtonElement>("button")].find((button) =>
      button.textContent?.includes("Xác nhận khôi phục"),
    );
    if (!confirmButton) throw new Error("Expected restore confirmation button");
    act(() => confirmButton.click());
    expect(document.body.textContent).toContain("Đã ẩn");

    await act(async () => {
      pendingUpdate.resolve();
      await pendingUpdate.promise;
    });
    await flushReact();
    expect(document.body.textContent).toContain("Đang hiển thị");
  });

  it("refetches the current filter when a PATCH resolves after a filter change", async () => {
    const pendingUpdate = deferred<void>();
    const visibleFilterPage = deferred<AdminCommentPage>();
    const finalVisiblePage = deferred<AdminCommentPage>();
    const originalComment = comment("visible", "00000000-0000-4000-8000-000000000004");
    const currentVisibleComment = comment("visible", "00000000-0000-4000-8000-000000000005");
    clientMocks.fetchAdminComments
      .mockResolvedValueOnce(page([originalComment]))
      .mockReturnValueOnce(visibleFilterPage.promise)
      .mockReturnValueOnce(finalVisiblePage.promise);
    clientMocks.updateAdminCommentStatus.mockReturnValueOnce(pendingUpdate.promise);
    await render(<ModerationClient programCodes={["IT-E7"]} />);
    await flushReact();

    setInput('[id^="hide-reason-"]', "Nội dung không phù hợp");
    await submit(".moderation-actions form");
    setInput(".moderation-toolbar select", "visible");

    await act(async () => {
      visibleFilterPage.resolve(page([currentVisibleComment]));
      await visibleFilterPage.promise;
    });
    expect(document.body.textContent).toContain(currentVisibleComment.id);

    await act(async () => {
      pendingUpdate.resolve();
      await pendingUpdate.promise;
    });
    expect(clientMocks.fetchAdminComments).toHaveBeenLastCalledWith("visible", null, null, expect.any(AbortSignal));

    await act(async () => {
      finalVisiblePage.resolve(page([currentVisibleComment]));
      await finalVisiblePage.promise;
    });
    expect(document.body.textContent).toContain(currentVisibleComment.id);
    expect(document.body.textContent).not.toContain(originalComment.id);
    expect(document.querySelector(".moderation-status")?.textContent).toContain("Đang hiển thị");
  });
});
