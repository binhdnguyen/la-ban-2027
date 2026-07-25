"use client";

import { useState } from "react";
import { semesters } from "@/lib/site-data";

export function RoadmapStory() {
  const [activeId, setActiveId] = useState("HK2");

  function selectSemester(id: string) {
    setActiveId(id);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(`semester-${id}`)?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "center",
    });
  }

  return (
    <div className="roadmap-shell">
      <div className="roadmap-index" role="tablist" aria-label="Chọn học kỳ">
        {semesters.map((semester) => (
          <button
            key={semester.id}
            type="button"
            role="tab"
            aria-selected={activeId === semester.id}
            onClick={() => selectSemester(semester.id)}
          >
            <span>{semester.id}</span>
            <strong>{semester.title}</strong>
          </button>
        ))}
      </div>
      <div className="roadmap-story">
        {semesters.map((semester) => (
          <article
            className="semester-card"
            id={`semester-${semester.id}`}
            key={semester.id}
            aria-current={activeId === semester.id ? "step" : undefined}
          >
            <div className="semester-card__marker">{semester.id}</div>
            <div className="semester-card__panel">
              <h3>{semester.title}</h3>
              <p>{semester.summary}</p>
              <div className="semester-card__meta">
                {semester.meta.map((item) => <span key={item}>{item}</span>)}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
