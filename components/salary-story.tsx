"use client";

import { BadgeDollarSign, ExternalLink, Info } from "lucide-react";
import { useState } from "react";
import { salaryCareerGroups } from "@/lib/site-data";

export function SalaryStory() {
  const [selectedId, setSelectedId] = useState(salaryCareerGroups[0].id);
  const selected =
    salaryCareerGroups.find((group) => group.id === selectedId) ?? salaryCareerGroups[0];

  return (
    <div className="salary-story">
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
