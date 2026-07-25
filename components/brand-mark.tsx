export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="brand-mark" aria-label="La Bàn 2027">
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="18" />
        <path d="M22 6v32M6 22h32" />
        <path className="brand-mark__needle" d="m17 27 4-11 6-5-4 11-6 5Z" />
      </svg>
      {!compact && (
        <span>
          <strong>LA BÀN</strong>
          <small>2027 · HUST / NEU / FTU</small>
        </span>
      )}
    </span>
  );
}
