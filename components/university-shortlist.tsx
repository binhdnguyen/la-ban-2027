"use client";

import { ChevronRight, CircleAlert, GraduationCap } from "lucide-react";
import { useState } from "react";
import { universityShortlists } from "@/lib/site-data";

const schoolClass = {
  HUST: "school-hust",
  NEU: "school-neu",
  FTU: "school-ftu",
} as const;

export function UniversityShortlist() {
  const initialOption = universityShortlists[0].options[0];
  const [selectedKey, setSelectedKey] = useState(
    `${universityShortlists[0].school}-${initialOption.code}`,
  );
  const selectedGroup =
    universityShortlists.find((group) =>
      group.options.some((option) => `${group.school}-${option.code}` === selectedKey),
    ) ?? universityShortlists[0];
  const selected =
    selectedGroup.options.find(
      (option) => `${selectedGroup.school}-${option.code}` === selectedKey,
    ) ?? selectedGroup.options[0];

  return (
    <div className="university-shortlist">
      <header className="university-shortlist__intro">
        <div>
          <span className="evidence-tag evidence-tag--recommendation">
            <GraduationCap aria-hidden="true" /> 15 PHƯƠNG ÁN · 3 TRƯỜNG
          </span>
          <h3>Năm lựa chọn đáng giữ ở mỗi trường.</h3>
        </div>
        <p>
          Danh sách được cá nhân hóa theo độ phù hợp hiện tại, cửa nghề và khả năng tuyển sinh tham chiếu.
          Chọn một chương trình để xem lý do giữ lại và điểm còn phải kiểm tra trước mùa tuyển sinh 2027.
        </p>
      </header>

      <div className="university-shortlist__schools">
        {universityShortlists.map((group) => (
          <section className={`university-shortlist__school ${schoolClass[group.school]}`} key={group.school}>
            <header>
              <span>{group.school}</span>
              <h4>{group.name}</h4>
              <p>{group.summary}</p>
            </header>
            <ol>
              {group.options.map((option, index) => {
                const optionKey = `${group.school}-${option.code}`;
                const isSelected = optionKey === selectedKey;

                return (
                  <li key={option.code}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      aria-controls="university-shortlist-detail"
                      onClick={() => setSelectedKey(optionKey)}
                    >
                      <span className="university-shortlist__rank">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="university-shortlist__option">
                        <strong>{option.code}</strong>
                        <span>{option.name}</span>
                        <small data-status={option.statusTone}>{option.status}</small>
                      </span>
                      <ChevronRight aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>

      <article
        className={`university-shortlist__detail ${schoolClass[selectedGroup.school]}`}
        id="university-shortlist-detail"
        aria-live="polite"
      >
        <div className="university-shortlist__detail-title">
          <p className="data-label">ĐANG XEM · {selectedGroup.school}</p>
          <h4><span>{selected.code}</span>{selected.name}</h4>
          <strong data-status={selected.statusTone}>{selected.status}</strong>
        </div>
        <div>
          <p className="data-label">VÌ SAO VÀO TOP 5</p>
          <p>{selected.reason}</p>
        </div>
        <div>
          <p className="data-label"><CircleAlert aria-hidden="true" /> PHẢI KIỂM TRA</p>
          <p>{selected.caution}</p>
        </div>
      </article>

      <p className="university-shortlist__method">
        Thứ tự trong từng trường là shortlist định hướng, không phải cam kết trúng tuyển. Toàn bộ vị thế phải tính lại khi đề án 2027 và điểm chuẩn mới được công bố.
      </p>
    </div>
  );
}
