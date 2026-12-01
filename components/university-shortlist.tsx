"use client";

import { ChevronRight, CircleAlert, GraduationCap, Info } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  type UniversityShortlist as UniversityShortlistGroup,
  type UniversityShortlistEvidenceDepth,
  universityShortlists,
} from "@/lib/site-data";

const schoolClass = {
  HUST: "school-hust",
  NEU: "school-neu",
  FTU: "school-ftu",
} as const;

const evidenceDepthLabels: Record<UniversityShortlistEvidenceDepth, string> = {
  "rubric-demand": "Rubric + demand evidence",
  "hust-master": "Phân tích HUST đầy đủ; chưa có dossier cross-school tương đương",
  "school-consolidated": "Ứng viên bổ sung; sàng lọc định tính/conditional; chưa có capstone score",
};

type StatusBadgeProps = {
  status: string;
  tone: "stretch" | "likely" | "conditional";
};

function StatusBadge({ status, tone }: StatusBadgeProps) {
  const Icon = tone === "likely" ? Info : CircleAlert;

  return (
    <span className="university-shortlist__status" data-status={tone}>
      <Icon aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

type UniversityShortlistProps = {
  groups?: UniversityShortlistGroup[];
};

export function UniversityShortlist({ groups = universityShortlists }: UniversityShortlistProps) {
  const validGroups = groups.filter((group) => group.options.length > 0);
  const availableOptions = validGroups.flatMap((group) =>
    group.options.map((option) => ({
      group,
      option,
      key: `${group.school}-${option.code}`,
    })),
  );
  const initialKey = availableOptions[0]?.key ?? "";
  const [selectedKey, setSelectedKey] = useState(initialKey);
  const [selectionVersion, setSelectionVersion] = useState(0);
  const selectedEntry = availableOptions.find((entry) => entry.key === selectedKey) ?? availableOptions[0];
  const detailRef = useRef<HTMLElement>(null);
  const moveDetailOnMobile = useRef(false);

  useEffect(() => {
    if (!moveDetailOnMobile.current) return;
    moveDetailOnMobile.current = false;

    if (!selectedEntry || typeof window === "undefined" || !window.matchMedia?.("(max-width: 820px)").matches) {
      return;
    }

    const detail = detailRef.current;
    if (!detail) return;

    detail.focus({ preventScroll: true });
    if ("scrollIntoView" in detail) {
      detail.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      });
    }
  }, [selectedEntry, selectionVersion]);

  const selectOption = (key: string) => {
    moveDetailOnMobile.current = true;
    setSelectedKey(key);
    setSelectionVersion((version) => version + 1);
  };

  if (!selectedEntry) {
    return (
      <div className="university-shortlist">
        <section className="university-shortlist__empty" role="status">
          <GraduationCap aria-hidden="true" />
          <div>
            <h3>Chưa có chương trình để đối chiếu.</h3>
            <p>Dữ liệu shortlist hiện chưa có lựa chọn hợp lệ để hiển thị.</p>
          </div>
        </section>
      </div>
    );
  }

  const { group: selectedGroup, option: selected } = selectedEntry;

  return (
    <div className="university-shortlist">
      <header className="university-shortlist__intro">
        <div>
          <span className="evidence-tag evidence-tag--recommendation">
            <GraduationCap aria-hidden="true" /> {availableOptions.length} PHƯƠNG ÁN · {validGroups.length} TRƯỜNG
          </span>
          <h3>Các chương trình đang được đối chiếu.</h3>
        </div>
        <p>
          Mỗi chương trình được đọc theo tầng chứng cứ hiện có. Chọn một chương trình để xem lý do giữ lại và
          điểm còn phải kiểm tra trước mùa tuyển sinh 2027.
        </p>
      </header>

      <p className="university-shortlist__disclaimer">
        Các nhãn tuyển sinh dưới đây không so sánh ngang giữa trường. HUST chỉ còn mốc diện 1.2 năm 2026 để tham
        chiếu vì năm 2027 bỏ xét tuyển tài năng; NEU là proxy SAT quy đổi; FTU chỉ có mốc công bố theo tổ hợp, không
        có điểm riêng tuyến PT4/SAT. Tất cả phải tính lại theo đề án 2027.
      </p>

      <div className="university-shortlist__schools">
        {validGroups.map((group) => (
          <section className={`university-shortlist__school ${schoolClass[group.school]}`} key={group.school}>
            <header>
              <span>{group.school}</span>
              <h4>{group.name}</h4>
              <p>{group.summary}</p>
            </header>
            <ul>
              {group.options.map((option) => {
                const optionKey = `${group.school}-${option.code}`;
                const isSelected = optionKey === selectedEntry.key;

                return (
                  <li key={option.code}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      aria-controls="university-shortlist-detail"
                      onClick={() => selectOption(optionKey)}
                    >
                      <span className="university-shortlist__option">
                        <strong>{option.code}</strong>
                        <span>{option.name}</span>
                        <StatusBadge status={option.status} tone={option.statusTone} />
                        <small className="university-shortlist__evidence-depth">
                          {evidenceDepthLabels[option.evidenceDepth]}
                        </small>
                      </span>
                      <ChevronRight aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <article
        ref={detailRef}
        className={`university-shortlist__detail ${schoolClass[selectedGroup.school]}`}
        id="university-shortlist-detail"
        aria-live="polite"
        tabIndex={-1}
      >
        <div className="university-shortlist__detail-title">
          <p className="data-label">ĐANG XEM · {selectedGroup.school}</p>
          <h4><span>{selected.code}</span>{selected.name}</h4>
          <StatusBadge status={selected.status} tone={selected.statusTone} />
          <p className="university-shortlist__evidence-depth">
            {evidenceDepthLabels[selected.evidenceDepth]}
          </p>
        </div>
        <div>
          <p className="data-label">LÝ DO ĐỐI CHIẾU</p>
          <p>{selected.reason}</p>
        </div>
        <div>
          <p className="data-label"><CircleAlert aria-hidden="true" /> PHẢI KIỂM TRA</p>
          <p>{selected.caution}</p>
        </div>
      </article>

      <p className="university-shortlist__method">
        Danh sách không theo thứ tự ưu tiên và không phải cam kết trúng tuyển. Mọi vị thế phải tính lại khi đề án
        2027 và điểm chuẩn mới được công bố.
      </p>
    </div>
  );
}
