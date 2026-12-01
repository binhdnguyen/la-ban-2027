// @vitest-environment jsdom

import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UniversityShortlist } from "@/components/university-shortlist";
import {
  decisionPrograms,
  type UniversityShortlist as UniversityShortlistGroup,
  universityShortlists,
  validateUniversityShortlists,
} from "@/lib/site-data";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let container: HTMLDivElement | null = null;
let mobile = false;
let reducedMotion = false;
let scrollIntoView = vi.fn();

async function render(ui: ReactNode) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => {
    root?.render(ui);
    await Promise.resolve();
  });

  return {
    async rerender(next: ReactNode) {
      await act(async () => {
        root?.render(next);
        await Promise.resolve();
      });
    },
  };
}

async function selectOption(code: string) {
  const button = [...document.querySelectorAll<HTMLButtonElement>(".university-shortlist__school button")]
    .find((candidate) => candidate.textContent?.includes(code));
  if (!button) throw new Error(`Expected shortlist option ${code}`);

  await act(async () => {
    button.click();
    await Promise.resolve();
  });
}

function allOptions() {
  return universityShortlists.flatMap((group) => group.options.map((option) => ({ group, option })));
}

beforeEach(() => {
  mobile = false;
  reducedMotion = false;
  scrollIntoView = vi.fn();
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn((query: string) => ({
      matches: query === "(max-width: 820px)" ? mobile : reducedMotion,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: scrollIntoView,
  });
});

afterEach(async () => {
  if (root) {
    await act(async () => root?.unmount());
  }
  container?.remove();
  root = null;
  container = null;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("UniversityShortlist", () => {
  it("renders an explicit empty state for empty data", async () => {
    await render(<UniversityShortlist groups={[]} />);

    expect(document.body.textContent).toContain("Chưa có chương trình để đối chiếu.");
    expect(document.querySelector("#university-shortlist-detail")).toBeNull();
  });

  it("uses the first valid option when an earlier group is empty", async () => {
    const groups: UniversityShortlistGroup[] = [
      { ...universityShortlists[0], options: [] },
      universityShortlists[1],
    ];
    await render(<UniversityShortlist groups={groups} />);

    expect(document.querySelector("#university-shortlist-detail")?.textContent).toContain("EP03");
    expect(document.querySelector<HTMLButtonElement>("[aria-pressed='true']")?.textContent).toContain("EP03");
  });

  it("falls back safely when the selected option becomes stale", async () => {
    const view = await render(<UniversityShortlist />);
    await selectOption("EP03");
    await view.rerender(<UniversityShortlist groups={[universityShortlists[0]]} />);

    expect(document.querySelector("#university-shortlist-detail")?.textContent).toContain("IT-E7");
    expect(document.querySelector<HTMLButtonElement>("[aria-pressed='true']")?.textContent).toContain("IT-E7");
  });

  it("derives counts from the supplied data and uses an unordered list without ordinals", async () => {
    const groups: UniversityShortlistGroup[] = [
      { ...universityShortlists[0], options: universityShortlists[0].options.slice(0, 2) },
      { ...universityShortlists[1], options: universityShortlists[1].options.slice(0, 1) },
    ];
    await render(<UniversityShortlist groups={groups} />);

    expect(document.body.textContent).toContain("3 PHƯƠNG ÁN · 2 TRƯỜNG");
    expect(document.querySelectorAll(".university-shortlist__school ul")).toHaveLength(2);
    expect(document.querySelector(".university-shortlist__school ol")).toBeNull();
    expect(document.querySelector(".university-shortlist__rank")).toBeNull();
  });

  it("pairs every visible status with decorative Lucide iconography", async () => {
    await render(<UniversityShortlist />);

    const badges = document.querySelectorAll<HTMLElement>(".university-shortlist__status");
    expect(badges.length).toBeGreaterThan(0);
    badges.forEach((badge) => {
      expect(badge.textContent?.trim()).not.toBe("");
      expect(badge.querySelector("svg[aria-hidden='true']")).not.toBeNull();
    });
  });

  it("validates status tone, evidence depth, and canonical decision-program aliases", () => {
    const options = allOptions();
    const mapped = options.filter(({ option }) => option.decisionProgramCode);
    const canonicalCodes = mapped.map(({ option }) => option.decisionProgramCode);

    expect(mapped).toHaveLength(10);
    expect(options.find(({ option }) => option.code === "IT2")?.option.evidenceDepth).toBe("hust-master");
    expect(options.filter(({ option }) => option.evidenceDepth === "school-consolidated").map(({ option }) => option.code))
      .toEqual(["EP09", "EP14", "NTHKD06", "NTHKT01"]);
    expect(new Set(canonicalCodes).size).toBe(canonicalCodes.length);
    expect(canonicalCodes.every((code) => decisionPrograms.some((program) => program.code === code))).toBe(true);
    expect(options.some(({ option }) => option.statusTone === "conditional" && option.status.startsWith("Likely"))).toBe(false);

    const invalidGroups: UniversityShortlistGroup[] = [{
      ...universityShortlists[0],
      options: [{
        ...universityShortlists[0].options[0],
        status: "Likely · invalid conditional state",
        statusTone: "conditional",
      }],
    }];
    expect(() => validateUniversityShortlists(invalidGroups)).toThrow("cannot begin with Likely");
  });

  it("keeps the audited EP09, NTHKT01, MIS, ET-E4, EP03, and EP14 wording", () => {
    const optionByCode = new Map(allOptions().map(({ option }) => [option.code, option]));

    expect(optionByCode.get("EP09")?.status).toBe("Cấu hình 2025–2026 · proxy 2026 +1,27 · cần xác nhận 2027");
    expect(optionByCode.get("NTHKT01")?.status).toBe("Mốc công bố 2026 (A00): 29,70 · vị thế PT4/SAT KXĐ");
    expect(optionByCode.get("7340405")?.reason).toContain("không có dữ liệu outcome đại diện theo chương trình");
    expect(optionByCode.get("ET-E4")?.caution).toBe(
      "Tín hiệu vi điều khiển dương sơ bộ; vẫn cần kiểm chứng mạch, tín hiệu và trường điện từ ở mức học thuật.",
    );
    expect(optionByCode.get("EP03")?.caution).toContain("Muốn tiếp tục? = không");
    expect(optionByCode.get("EP14")?.caution).toContain("Muốn tiếp tục? = không");
  });

  it("scrolls and focuses the detail only after a mobile selection", async () => {
    mobile = true;
    const focus = vi.spyOn(HTMLElement.prototype, "focus");
    await render(<UniversityShortlist />);
    await selectOption("ET1");

    const detail = document.querySelector<HTMLElement>("#university-shortlist-detail");
    expect(detail?.textContent).toContain("ET1");
    expect(document.activeElement).toBe(detail);
    expect(focus).toHaveBeenCalled();
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
  });

  it("does not force a desktop jump and uses instant scrolling with reduced motion", async () => {
    await render(<UniversityShortlist />);
    await selectOption("ET1");
    expect(scrollIntoView).not.toHaveBeenCalled();

    if (root) {
      await act(async () => root?.unmount());
    }
    container?.remove();
    root = null;
    container = null;

    mobile = true;
    reducedMotion = true;
    await render(<UniversityShortlist />);
    await selectOption("ET1");
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "start" });
  });
});
