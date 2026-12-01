"use client";

import { ChevronDown, Download, ExternalLink, FileText, Link2, ShieldAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { publicDocuments } from "@/lib/site-data";

type DocumentFilter = "Tất cả" | "Tuyển sinh" | "Lương & thị trường";

const filters: DocumentFilter[] = ["Tất cả", "Tuyển sinh", "Lương & thị trường"];

export function DocumentLibrary() {
  const [filter, setFilter] = useState<DocumentFilter>("Tất cả");
  const [expanded, setExpanded] = useState(false);
  const documents = useMemo(
    () => publicDocuments.filter((document) => filter === "Tất cả" || document.category === filter),
    [filter],
  );

  return (
    <div className="document-library">
      <div className="document-library__toolbar" aria-label="Lọc thư viện tài liệu">
        <div>
          <p className="eyebrow">Thư viện nguồn</p>
          <h3>{documents.length} tài liệu công khai</h3>
        </div>
        <div className="document-library__filters">
          {filters.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => {
                setFilter(value);
                setExpanded(true);
              }}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <button
        className="document-library__toggle"
        type="button"
        aria-expanded={expanded}
        aria-controls="document-library-grid"
        onClick={() => setExpanded((value) => !value)}
      >
        <span>{expanded ? "Thu gọn danh sách" : `Mở danh sách ${documents.length} tài liệu`}</span>
        <ChevronDown aria-hidden="true" />
      </button>

      <div className="document-grid" id="document-library-grid" hidden={!expanded}>
        {documents.map((document) => (
          <article className="document-card" key={document.id}>
            <div className="document-card__meta">
              <span>{document.category}</span>
              <span>{document.year}</span>
            </div>
            <FileText aria-hidden="true" />
            <h4>{document.title}</h4>
            <p className="document-card__publisher">{document.publisher}</p>
            <p>{document.detail}</p>
            <div className="document-card__actions">
              <a href={document.href} target="_blank" rel="noreferrer">
                {document.access === "hosted" ? <Download aria-hidden="true" /> : <Link2 aria-hidden="true" />}
                {document.access === "hosted" ? "Mở PDF công khai" : "Mở nguồn gốc"}
              </a>
              {document.canonicalUrl && (
                <a href={document.canonicalUrl} target="_blank" rel="noreferrer" aria-label={`Mở nguồn chính thức của ${document.title}`}>
                  <ExternalLink aria-hidden="true" />Nguồn chính thức
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      <aside className="document-exclusion-note">
        <ShieldAlert aria-hidden="true" />
        <p>
          <strong>Ba tệp không được phát hành:</strong> khảo sát Talentnet–Mercer có thông báo bảo mật,
          một PDF điểm chuẩn sai hoặc chưa xác định trường, và bản chép gần toàn văn báo cáo Navigos.
          Các salary guide còn lại chỉ được liên kết tới nhà xuất bản khi điều khoản không cho phép phát hành lại.
        </p>
      </aside>
    </div>
  );
}
