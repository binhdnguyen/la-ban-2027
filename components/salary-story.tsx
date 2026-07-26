"use client";

import { BadgeDollarSign, ExternalLink, Info, Search } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { salaryCareerGroups, type SalaryCareerGroup } from "@/lib/site-data";

type SalaryBenchmark = SalaryCareerGroup["benchmarks"][number];
type SalaryBand = SalaryBenchmark["bands"][number];

type SalaryMatch = {
  group: SalaryCareerGroup;
  benchmark: SalaryBenchmark;
  band: SalaryBand;
  score: number;
};

const lookupSuggestions = [
  "IT-E7",
  "IT-E15",
  "ET-E4",
  "ET1",
  "MI1",
  "Embedded Engineer",
  "Firmware Engineer",
  "AI/ML Engineer",
  "Full-stack Developer",
  "Security Architect",
  "DevSecOps Engineer",
];

const programCodes = ["IT-E7", "IT-E15", "ET-E4", "ET1", "MI1"];

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function relevanceScore(query: string, group: SalaryCareerGroup, benchmark: SalaryBenchmark) {
  const candidates = [group.label, benchmark.role, ...group.keywords, ...benchmark.keywords].map(normalize);
  const genericTokens = new Set(["developer", "engineer", "it", "ky", "su"]);
  const tokens = query.split(" ").filter((token) => token.length > 1 && !genericTokens.has(token));
  const exact = candidates.some((candidate) => candidate === query) ? 100 : 0;
  const phrase = candidates.some((candidate) => candidate.includes(query) || query.includes(candidate)) ? 45 : 0;
  const tokenCoverage = tokens.filter((token) =>
    candidates.some((candidate) => candidate.split(" ").includes(token)),
  ).length;
  const baseScore = exact + phrase + tokenCoverage * 8;
  const confidenceBonus = benchmark.confidence.startsWith("DIRECT") ? 2 : 0;

  return baseScore > 0 ? baseScore + confidenceBonus : 0;
}

function findSalaryMatches(query: string, years: number): SalaryMatch[] {
  const normalizedQuery = normalize(query);

  return salaryCareerGroups
    .flatMap((group) =>
      group.benchmarks.map((benchmark) => {
        const band = benchmark.bands.find(
          (candidate) => years >= candidate.minYears && (candidate.maxYears === null || years < candidate.maxYears),
        );

        return band
          ? {
              group,
              benchmark,
              band,
              score: relevanceScore(normalizedQuery, group, benchmark),
            }
          : null;
      }),
    )
    .filter((match): match is SalaryMatch => match !== null && match.score > 0)
    .sort((first, second) => second.score - first.score)
    .slice(0, 3);
}

export function SalaryStory() {
  const [selectedId, setSelectedId] = useState(salaryCareerGroups[0].id);
  const [query, setQuery] = useState("");
  const [years, setYears] = useState("0");
  const [lookup, setLookup] = useState<{ query: string; years: number } | null>(null);
  const selected =
    salaryCareerGroups.find((group) => group.id === selectedId) ?? salaryCareerGroups[0];
  const matches = useMemo(
    () => (lookup ? findSalaryMatches(lookup.query, lookup.years) : []),
    [lookup],
  );
  const isProgramLookup = lookup
    ? programCodes.some((code) => normalize(lookup.query).includes(normalize(code)))
    : false;

  function handleLookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedYears = Number(years);
    const nextLookup = {
      query: query.trim(),
      years: Number.isFinite(parsedYears) ? Math.max(0, Math.min(40, parsedYears)) : 0,
    };
    const nextMatches = findSalaryMatches(nextLookup.query, nextLookup.years);

    setLookup(nextLookup);
    if (nextMatches[0]) {
      setSelectedId(nextMatches[0].group.id);
    }
  }

  return (
    <div className="salary-story">
      <form className="salary-lookup" onSubmit={handleLookup}>
        <div className="salary-lookup__intro">
          <span className="data-label"><Search aria-hidden="true" /> TRA CỨU NHANH</span>
          <h3>Tìm benchmark gần nhất trong kho dữ liệu.</h3>
          <p id="salary-lookup-help">
            Nhập mã chương trình hoặc nghề và số năm kinh nghiệm. Công cụ chỉ ghép với các nguồn đã kiểm chứng đang có; không nội suy mức lương còn thiếu.
          </p>
        </div>

        <div className="salary-lookup__fields">
          <label>
            <span>Mã chương trình hoặc nghề</span>
            <div className="salary-lookup__input">
              <Search aria-hidden="true" />
              <input
                type="search"
                list="salary-lookup-options"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ví dụ: IT-E7, AI/ML, embedded"
                aria-describedby="salary-lookup-help"
                required
              />
            </div>
            <datalist id="salary-lookup-options">
              {lookupSuggestions.map((suggestion) => <option value={suggestion} key={suggestion} />)}
            </datalist>
          </label>

          <label>
            <span>Số năm kinh nghiệm</span>
            <input
              type="number"
              min="0"
              max="40"
              step="1"
              inputMode="numeric"
              value={years}
              onChange={(event) => setYears(event.target.value)}
              required
            />
          </label>

          <button type="submit">
            <Search aria-hidden="true" />
            Tìm dải phù hợp
          </button>
        </div>
      </form>

      {lookup ? (
        <section className="salary-lookup__results" aria-live="polite" aria-atomic="true">
          {matches.length > 0 ? (
            <>
              <header>
                <div>
                  <p className="eyebrow">“{lookup.query}” · {lookup.years} năm kinh nghiệm</p>
                  <h4>{matches.length} benchmark liên quan nhất</h4>
                </div>
                <span>Việt Nam · dữ liệu hiện có</span>
              </header>

              {isProgramLookup ? (
                <div className="salary-lookup__program-note">
                  <Info aria-hidden="true" />
                  <p>
                    Mã chương trình được nối với các hướng nghề liên quan. Đây không phải thống kê lương riêng của sinh viên tốt nghiệp {lookup.query}.
                  </p>
                </div>
              ) : null}

              <div className="salary-lookup__match-grid">
                {matches.map(({ group, benchmark, band }) => (
                  <article key={`${group.id}-${benchmark.role}`}>
                    <span className="data-label">{group.label} · {benchmark.confidence}</span>
                    <h5>{benchmark.role}</h5>
                    <div className="salary-lookup__value">
                      <span>{band.experience}</span>
                      <strong>{band.value}</strong>
                    </div>
                    <p>{benchmark.scope}</p>
                    <a href={benchmark.sourceUrl} target="_blank" rel="noreferrer">
                      <span>{benchmark.source}<small>{benchmark.locator}</small></span>
                      <ExternalLink aria-hidden="true" />
                    </a>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="salary-lookup__empty">
              <Search aria-hidden="true" />
              <div>
                <h4>Chưa có benchmark đủ gần.</h4>
                <p>Thử “IT-E7”, “embedded”, “AI/ML”, “full-stack”, “cyber” hoặc “DevSecOps”. Không có kết quả nghĩa là kho dữ liệu hiện tại chưa đủ, không phải nghề đó không có thu nhập.</p>
              </div>
            </div>
          )}
        </section>
      ) : null}

      <div className="salary-story__tabs" role="tablist" aria-label="Chọn nhóm nghề để xem dữ liệu lương">
        {salaryCareerGroups.map((group) => (
          <button
            key={group.id}
            type="button"
            role="tab"
            aria-selected={selected.id === group.id}
            aria-controls="salary-panel"
            onClick={() => setSelectedId(group.id)}
          >
            <BadgeDollarSign aria-hidden="true" />
            {group.label}
          </button>
        ))}
      </div>

      <section className="salary-panel" id="salary-panel" role="tabpanel" aria-live="polite">
        <header className="salary-panel__header">
          <div>
            <p className="eyebrow">{selected.label}</p>
            <h3>Dải tham chiếu, không phải lời hứa.</h3>
          </div>
          <p>{selected.thesis}</p>
        </header>

        <div className="salary-benchmark-grid">
          {selected.benchmarks.map((benchmark) => (
            <article className="salary-benchmark" key={`${benchmark.role}-${benchmark.locator}`}>
              <div className="salary-benchmark__heading">
                <div>
                  <span className="data-label">{benchmark.confidence}</span>
                  <h4>{benchmark.role}</h4>
                </div>
                <BadgeDollarSign aria-hidden="true" />
              </div>

              <div className="salary-bands" aria-label={`Các dải lương của ${benchmark.role}`}>
                {benchmark.bands.map((band) => (
                  <div className="salary-band" key={band.experience}>
                    <span>{band.experience}</span>
                    <strong>{band.value}</strong>
                  </div>
                ))}
              </div>

              <p className="salary-benchmark__scope">{benchmark.scope}</p>
              <p className="salary-benchmark__note"><Info aria-hidden="true" />{benchmark.note}</p>
              <a href={benchmark.sourceUrl} target="_blank" rel="noreferrer">
                <span>{benchmark.source}<small>{benchmark.locator}</small></span>
                <ExternalLink aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </section>

      <aside className="salary-method-note">
        <strong>Quy tắc đọc:</strong>
        <span>Không đổi USD sang VND để tạo cảm giác chính xác giả.</span>
        <span>Không ghép cận dưới của nguồn này với cận trên của nguồn khác.</span>
        <span>“Dưới 5 năm” không đồng nghĩa fresher.</span>
        <span>Lương không phải xác suất có việc.</span>
      </aside>
    </div>
  );
}
