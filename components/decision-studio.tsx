"use client";

import { BriefcaseBusiness, ExternalLink, Info } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useMemo, useState } from "react";
import { CommentPanel } from "@/components/program-comments/comment-panel";
import { CommentTrigger } from "@/components/program-comments/comment-trigger";
import { fetchCommentCounts } from "@/components/program-comments/client";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  criteria,
  decisionPrograms,
  type DecisionProgram,
  type School,
} from "@/lib/site-data";
import type { CommentCounts, ProgramSummary } from "@/lib/comments/types";

const schoolClass: Record<School, string> = {
  HUST: "school-hust",
  NEU: "school-neu",
  FTU: "school-ftu",
};

const schoolColor: Record<School, string> = {
  HUST: "var(--iris)",
  NEU: "var(--rose)",
  FTU: "var(--ochre)",
};

type SchoolFilter = "ALL" | School;
type SortKey = "composite" | "interest" | "international" | "wlb";

const sortLabels: Record<SortKey, string> = {
  composite: "Điểm tổng hợp",
  interest: "Phù hợp sở thích",
  international: "Quốc tế · FDI",
  wlb: "Work-life balance",
};

function ChartTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: { criterion: string; value: number } }> }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <strong>{row.criterion}</strong>
      <span>{row.value}/100 · rubric phân tích</span>
    </div>
  );
}

function getSortValue(program: DecisionProgram, key: SortKey) {
  if (key === "interest") return program.scores["Phù hợp sở thích"];
  if (key === "international") return program.scores["Quốc tế · FDI"];
  if (key === "wlb") return program.scores["Work-life balance"];
  return program.composite;
}

export function DecisionStudio() {
  const [selectedCode, setSelectedCode] = useState("IT-E7");
  const [school, setSchool] = useState<SchoolFilter>("ALL");
  const [sortKey, setSortKey] = useState<SortKey>("composite");
  const [commentCounts, setCommentCounts] = useState<CommentCounts>({});
  const [commentProgram, setCommentProgram] = useState<ProgramSummary | null>(null);
  const [commentOpener, setCommentOpener] = useState<HTMLButtonElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetchCommentCounts(controller.signal)
      .then((counts) => {
        setCommentCounts((current) => ({ ...counts, ...current }));
      })
      .catch(() => undefined);

    return () => controller.abort();
  }, []);

  const handleVisibleCountChange = useCallback((code: string, count: number) => {
    setCommentCounts((current) => ({ ...current, [code]: count }));
  }, []);

  const selected =
    decisionPrograms.find((program) => program.code === selectedCode) ?? decisionPrograms[0];

  const radarLabels: Record<(typeof criteria)[number], string> = {
    "Thu nhập dài hạn": "Thu nhập",
    "Ổn định nghề nghiệp": "Ổn định",
    "Phù hợp sở thích": "Sở thích",
    "Quốc tế · FDI": "Quốc tế",
    "Work-life balance": "WLB",
  };

  const radarData = criteria.map((criterion) => ({
    criterion,
    chartLabel: radarLabels[criterion],
    value: selected.scores[criterion],
    fullMark: 100,
  }));

  const visiblePrograms = useMemo(
    () =>
      decisionPrograms
        .filter((program) => school === "ALL" || program.school === school)
        .toSorted((a, b) => getSortValue(b, sortKey) - getSortValue(a, sortKey)),
    [school, sortKey],
  );

  return (
    <div className="decision-studio">
      <div className="program-tabs" role="tablist" aria-label="Chọn chương trình để xem hồ sơ">
        {decisionPrograms.map((program) => (
          <div className={`program-tab-shell ${schoolClass[program.school]}`} key={program.code}>
            <button
              className="program-tab"
              type="button"
              role="tab"
              aria-selected={selected.code === program.code}
              aria-controls="program-dossier"
              onClick={() => setSelectedCode(program.code)}
            >
              <strong>{program.code}</strong>
              <small>{program.school} · {program.composite.toFixed(1).replace(".", ",")}</small>
            </button>
            <CommentTrigger
              programCode={program.code}
              count={commentCounts[program.code]}
              onClick={(event) => {
                setCommentOpener(event.currentTarget);
                setCommentProgram({ code: program.code, name: program.name, school: program.school });
              }}
            />
          </div>
        ))}
      </div>

      <CommentPanel
        program={commentProgram}
        opener={commentOpener}
        onClose={() => {
          setCommentProgram(null);
          setCommentOpener(null);
        }}
        onVisibleCountChange={handleVisibleCountChange}
      />

      <div className={`decision-grid ${schoolClass[selected.school]}`}>
        <article className="dossier" id="program-dossier" role="tabpanel" aria-live="polite">
          <p className="eyebrow dossier__school">{selected.school} · dossier {selected.code}</p>
          <h3>{selected.name}</h3>
          <div className="dossier__score">
            <strong>{selected.composite.toFixed(1).replace(".", ",")}</strong>
            <span>ĐIỂM TỔNG HỢP<br />RUBRIC / 100</span>
          </div>
          <section className="dossier__demand" aria-label={`Ảnh chụp nhu cầu tuyển dụng gần ${selected.code}`}>
            <div className="dossier__demand-heading">
              <span><BriefcaseBusiness aria-hidden="true" /> NHU CẦU QUAN SÁT</span>
              <span data-fidelity={selected.demand.fidelity}>{selected.demand.fidelity}</span>
            </div>
            <div className="dossier__demand-value">
              <strong>{selected.demand.count}</strong>
              <span>{selected.demand.role}<small>{selected.demand.geography}</small></span>
            </div>
            <a href={selected.demand.sourceUrl} target="_blank" rel="noreferrer">
              <span>{selected.demand.platform} · snapshot {selected.demand.observedAt}</span>
              <ExternalLink aria-hidden="true" />
            </a>
            <p>{selected.demand.note}</p>
          </section>
          <p className="dossier__verdict">{selected.verdict}</p>
          <ul className="dossier__notes">
            <li>{selected.feasibility}</li>
            {selected.notes.map((note) => <li key={note}>{note}</li>)}
          </ul>
        </article>

        <article className="compass-panel">
          <div className="compass-panel__heading">
            <div>
              <h3>La bàn 5 tiêu chí</h3>
              <p>Mỗi tiêu chí được chấm 0–100 rồi nhân trọng số 20%. Đây là lớp fit, không phải xác suất đỗ.</p>
            </div>
            <span className="evidence-tag evidence-tag--analysis">PHÂN TÍCH</span>
          </div>
          <div
            className="compass-chart"
            role="img"
            aria-label={`Biểu đồ năm tiêu chí của ${selected.code}. Bảng giá trị chính xác nằm ngay bên dưới.`}
          >
            <ResponsiveContainer width="100%" height="100%" minHeight={340}>
              <RadarChart data={radarData} outerRadius="70%">
                <PolarGrid gridType="polygon" />
                <PolarAngleAxis dataKey="chartLabel" tick={{ fontSize: 11 }} />
                <Tooltip content={<ChartTooltip />} />
                <Radar
                  name={selected.code}
                  dataKey="value"
                  stroke={schoolColor[selected.school]}
                  fill={schoolColor[selected.school]}
                  fillOpacity={0.22}
                  strokeWidth={3}
                  dot={{ r: 4, fill: schoolColor[selected.school], stroke: "var(--surface)", strokeWidth: 2 }}
                  isAnimationActive
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="criteria-bars" aria-label={`Bảng điểm tiêu chí ${selected.code}`}>
            {radarData.map((row) => (
              <div className="criteria-bar" key={row.criterion}>
                <span>{row.criterion}</span>
                <span className="criteria-bar__track" aria-hidden="true">
                  <span className="criteria-bar__fill" style={{ "--bar-width": `${row.value}%` } as CSSProperties} />
                </span>
                <span className="criteria-bar__value">{row.value}</span>
              </div>
            ))}
          </div>
        </article>
      </div>

      <div className="matrix-tools" aria-label="Bộ lọc ma trận">
        {(["ALL", "HUST", "NEU", "FTU"] as const).map((value) => (
          <button
            key={value}
            className="filter-button"
            type="button"
            aria-pressed={school === value}
            onClick={() => setSchool(value)}
          >
            {value === "ALL" ? "Tất cả trường" : value}
          </button>
        ))}
        <label className="sort-control">
          <span>Sắp theo</span>
          <select value={sortKey} onChange={(event) => setSortKey(event.target.value as SortKey)}>
            {(Object.keys(sortLabels) as SortKey[]).map((key) => (
              <option key={key} value={key}>{sortLabels[key]}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="table-wrap" tabIndex={0} aria-label="Ma trận 12 chương trình, có thể cuộn ngang">
        <table className="data-table">
          <caption className="sr-only">Ma trận quyết định 12 chương trình, năm tiêu chí, ảnh chụp tin tuyển dụng và vùng tuyển sinh</caption>
          <thead>
            <tr>
              <th scope="col">Chương trình</th>
              <th scope="col">Trường</th>
              <th scope="col">Tổng hợp</th>
              <th scope="col">Sở thích</th>
              <th scope="col">Quốc tế</th>
              <th scope="col">WLB</th>
              <th scope="col">Tin tuyển quan sát</th>
              <th scope="col">Vùng tuyển sinh</th>
            </tr>
          </thead>
          <tbody>
            {visiblePrograms.map((program) => (
              <tr key={program.code}>
                <td>
                  <button
                    className="table-select"
                    type="button"
                    onClick={() => {
                      setSelectedCode(program.code);
                      document.getElementById("program-dossier")?.scrollIntoView({ behavior: "smooth", block: "center" });
                    }}
                    aria-label={`Xem hồ sơ ${program.code} ${program.name}`}
                  >
                    <strong>{program.code}</strong>
                    <span>{program.name}</span>
                  </button>
                </td>
                <td><span className={`school-chip ${schoolClass[program.school]}`}>{program.school}</span></td>
                <td className="score-cell">{program.composite.toFixed(1).replace(".", ",")}</td>
                <td className="score-cell">{program.scores["Phù hợp sở thích"]}</td>
                <td className="score-cell">{program.scores["Quốc tế · FDI"]}</td>
                <td className="score-cell">{program.scores["Work-life balance"]}</td>
                <td>
                  <a className="demand-cell" href={program.demand.sourceUrl} target="_blank" rel="noreferrer">
                    <strong>{program.demand.count}</strong>
                    <span>{program.demand.role}<small>{program.demand.geography} · {program.demand.observedAt} · {program.demand.fidelity}</small></span>
                  </a>
                </td>
                <td>{program.feasibility}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="demand-method-note">
        <Info aria-hidden="true" />
        <span><strong>Cách đọc:</strong> đây là số tin hiển thị của một truy vấn nghề đại diện tại ngày ghi nhận, không phải số người cần tuyển, xác suất có việc hay thống kê riêng của chương trình. Nhiều chương trình dùng chung một lối ra nên không cộng các số trong bảng.</span>
      </p>
    </div>
  );
}
