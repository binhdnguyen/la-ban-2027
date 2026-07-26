"use client";

import { ExternalLink, GraduationCap, Route, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { programProfiles } from "@/lib/site-data";

const schoolClass = {
  HUST: "school-hust",
  NEU: "school-neu",
  FTU: "school-ftu",
} as const;

export function ProgramAtlas() {
  const [selectedCode, setSelectedCode] = useState(programProfiles[0].code);
  const selected =
    programProfiles.find((program) => program.code === selectedCode) ?? programProfiles[0];

  return (
    <div className="program-atlas">
      <div className="program-atlas__tabs" role="tablist" aria-label="Chọn một trong sáu chương trình để đọc sâu">
        {programProfiles.map((program, index) => (
          <button
            key={program.code}
            className={`program-atlas__tab ${schoolClass[program.school]}`}
            type="button"
            role="tab"
            aria-selected={selected.code === program.code}
            aria-controls="program-profile"
            onClick={() => setSelectedCode(program.code)}
          >
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{program.code}</strong>
            <small>{program.school}</small>
          </button>
        ))}
      </div>

      <article
        className={`program-profile ${schoolClass[selected.school]}`}
        id="program-profile"
        role="tabpanel"
        aria-live="polite"
      >
        <header className="program-profile__header">
          <div>
            <p className="eyebrow program-profile__school">{selected.school} · {selected.code}</p>
            <h3>{selected.name}</h3>
            <p className="program-profile__identity">{selected.identity}</p>
          </div>
          <div className="program-profile__status">
            <span><GraduationCap aria-hidden="true" />{selected.teaching}</span>
            <span><Route aria-hidden="true" />{selected.admission}</span>
          </div>
        </header>

        <div className="program-profile__grid">
          <section>
            <p className="data-label">HỌC GÌ THỰC SỰ</p>
            <ul className="program-profile__list">
              {selected.study.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>

          <section>
            <p className="data-label">CỬA NGHỀ CÓ THỂ MỞ</p>
            <div className="career-chips">
              {selected.careers.map((career) => <span key={career}>{career}</span>)}
            </div>
          </section>

          <section className="program-profile__fit">
            <p className="data-label">VÌ SAO ĐÁNG CÂN NHẮC</p>
            <ul className="program-profile__list program-profile__list--positive">
              {selected.fit.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>

          <section className="program-profile__tradeoffs">
            <p className="data-label">ĐÁNH ĐỔI PHẢI CHẤP NHẬN</p>
            <ul className="program-profile__list program-profile__list--warning">
              {selected.tradeoffs.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>
        </div>

        <section className="program-profile__facts">
          <div className="program-profile__facts-heading">
            <div>
              <p className="data-label">DỮ KIỆN ĐÃ KIỂM CHỨNG</p>
              <h4>Không dựa vào mô tả marketing đơn lẻ.</h4>
            </div>
            <span className="evidence-tag evidence-tag--data">DỮ LIỆU</span>
          </div>
          <ol>
            {selected.facts.map((fact) => (
              <li key={fact.text}>
                <p>{fact.text}</p>
                <a href={fact.url} target="_blank" rel="noreferrer">
                  {fact.source}<ExternalLink aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </section>

        <aside className="program-profile__unknowns">
          <TriangleAlert aria-hidden="true" />
          <div>
            <strong>Vẫn phải xác minh trước mùa tuyển sinh 2027</strong>
            <p>{selected.unknowns.join(" · ")}</p>
          </div>
        </aside>
      </article>
    </div>
  );
}
