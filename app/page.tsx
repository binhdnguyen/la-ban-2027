import type { CSSProperties } from "react";
import {
  AlertTriangle,
  ArrowDown,
  BadgeDollarSign,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FileCheck2,
  FlaskConical,
  GraduationCap,
  Library,
  LockKeyhole,
  Route,
  ShieldCheck,
  Target,
  XCircle,
} from "lucide-react";
import { DecisionStudio } from "@/components/decision-studio";
import { DocumentLibrary } from "@/components/document-library";
import { HeroIllustration } from "@/components/hero-illustration";
import { ProgramAtlas } from "@/components/program-atlas";
import { RoadmapStory } from "@/components/roadmap-story";
import { SalaryStory } from "@/components/salary-story";
import { SectionHeading } from "@/components/section-heading";
import { SiteHeader } from "@/components/site-header";
import { UniversityShortlist } from "@/components/university-shortlist";
import {
  admissions2027,
  admissionZones,
  careerTopThree,
  caveats,
  experimentSignals,
  profileFacts,
  profileSignals,
  publicSources,
  semiconductorAppendix,
} from "@/lib/site-data";

function formatNumber(value: number) {
  return value.toFixed(2).replace(".", ",");
}

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Bỏ qua điều hướng</a>
      <SiteHeader />
      <main id="main-content">
        <section className="hero" id="top">
          <div className="hero__copy">
            <p className="eyebrow hero__index">Hồ sơ ẩn danh · cập nhật 2026-12-01</p>
            <h1>
              Chọn nền tảng.
              <span className="hero__accent">Giữ quyền rẽ.</span>
            </h1>
            <p className="hero__lead">
              Một bản trình bày tương tác từ nghiên cứu đã kiểm chứng: tách rõ điều gì
              <strong> phù hợp</strong>, điều gì <strong>có khả năng trúng tuyển</strong>, và điều gì vẫn phải thử trước khi quyết định năm 2027.
            </p>
            <div className="hero__actions">
              <a className="button button--primary" href="#decision">
                Mở la bàn quyết định <ArrowDown aria-hidden="true" />
              </a>
              <a className="button button--ghost" href="#evidence">
                Xem nguồn & giới hạn <FileCheck2 aria-hidden="true" />
              </a>
            </div>
            <div className="hero__facts" aria-label="Ba mốc hồ sơ chính">
              {profileFacts.map((fact) => (
                <div className="hero__fact" key={fact.label}>
                  <strong>{fact.value}</strong>
                  <span>{fact.label}</span>
                </div>
              ))}
            </div>
          </div>
          <HeroIllustration />
        </section>

        <section className="section-shell" id="profile">
          <SectionHeading
            chapter="Chương 01 · Hồ sơ"
            title="Mạnh về năng lực. Chưa nên vội khóa nghề."
            kicker="Các điểm thi mở nhiều cửa, nhưng tín hiệu hành vi mới cho biết nên bước qua cửa nào. Hồ sơ dưới đây được ẩn danh và chỉ giữ những dữ kiện cần cho quyết định."
            aside={<span className="evidence-tag evidence-tag--data"><ShieldCheck aria-hidden="true" /> DỮ LIỆU HỒ SƠ</span>}
          />

          <div className="profile-grid">
            <article className="profile-card profile-card--feature">
              <span className="evidence-tag evidence-tag--analysis"><Target aria-hidden="true" /> PHÂN TÍCH</span>
              <h3>Trục phù hợp hiện tại: kỹ thuật sâu × sáng tạo thị giác.</h3>
              <p>
                Hồ sơ nghiêng về sản phẩm hữu hình, làm việc chuyên môn và môi trường văn phòng. Điều này kéo lựa chọn về điện tử–nhúng, phần mềm/AI và các nhánh kỹ thuật có không gian thiết kế.
              </p>
              <ul className="profile-card__list">
                {profileSignals.map((signal) => <li key={signal}>{signal}</li>)}
              </ul>
            </article>

            <article className="profile-card">
              <span className="evidence-tag evidence-tag--data"><FlaskConical aria-hidden="true" /> PHÉP THỬ</span>
              <h3>Bằng chứng hành vi quan trọng hơn “ngành hot”.</h3>
              <div className="signal-list">
                {experimentSignals.map((signal, index) => (
                  <div className="signal-row" key={signal.name}>
                    {index === 0 ? <CheckCircle2 aria-hidden="true" /> : <XCircle aria-hidden="true" />}
                    <div>
                      <strong>{signal.name}</strong>
                      <span>{signal.signal}</span>
                      <p>{signal.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="profile-card">
              <span className="evidence-tag evidence-tag--recommendation"><Route aria-hidden="true" /> KHUYẾN NGHỊ</span>
              <h3>Biến có thể đảo kết quả: hứng thú mạch thật sự.</h3>
              <p>
                Mini-project điện tử cho tín hiệu dương sơ bộ, nhưng chưa xác minh khả năng theo mạch/vật lý dài hạn. Hãy thử lại có mentor trước khi dùng nó để phân biệt ET-E4/ET1 với IT/MI1.
              </p>
              <div className="callout-strip">
                <AlertTriangle aria-hidden="true" />
                <p>Không tự học cô lập khi gặp bế tắc; chất lượng hỗ trợ là một phần của phép thử.</p>
              </div>
            </article>
          </div>
        </section>

        <section className="section-shell" id="decision">
          <SectionHeading
            chapter="Chương 02 · La bàn quyết định"
            title="12 phương án đã sàng lọc. 6 ứng viên cần đọc sâu."
            kicker="Tất cả 12 chương trình đều chọn được trong la bàn và ma trận. Sáu chương trình dẫn đầu được tách sang chương kế tiếp để đọc sâu; sáu phương án còn lại giữ vai trò đối chứng, không phải khuyến nghị ngang nhau."
            aside={<span className="evidence-tag evidence-tag--analysis"><Target aria-hidden="true" /> RUBRIC 5 × 20%</span>}
          />
          <DecisionStudio />

          <div className="career-section">
            <div className="career-section__intro">
              <p className="eyebrow">Đầu ra nghề ưu tiên</p>
              <h3>Không chọn chức danh đến tuổi 45. Chọn giả thuyết để kiểm chứng.</h3>
            </div>
            <div className="career-grid">
              {careerTopThree.map((career) => (
                <article className="career-card" key={career.rank}>
                  <span className="career-card__rank">0{career.rank}</span>
                  <h4>{career.title}</h4>
                  <p>{career.fit}</p>
                  <div><AlertTriangle aria-hidden="true" /><span>{career.caution}</span></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section-shell program-section" id="programs">
          <SectionHeading
            chapter="Chương 03 · Top 6 chương trình"
            title="Đọc ngành như một quyết định bốn năm, không phải một mã tuyển sinh."
            kicker="Sáu dossier dưới đây giải thích học gì, mở ra nghề nào, hợp với hồ sơ ở đâu, đánh đổi điều gì và dữ kiện nào vẫn chưa xác minh. Đây là phần đọc sâu; thứ tự không thay thế quyết định cuối cùng."
            aside={<span className="evidence-tag evidence-tag--analysis"><GraduationCap aria-hidden="true" /> 6 DOSSIER</span>}
          />
          <ProgramAtlas />
        </section>

        <section className="section-shell salary-section" id="salary">
          <SectionHeading
            chapter="Chương 04 · Thu nhập"
            title="Nhìn dải lương. Không bán giấc mơ."
            kicker="Mỗi con số giữ nguyên đơn vị, định nghĩa kinh nghiệm, phạm vi và nguồn. Không bình quân các báo cáo, không gọi dải dưới 5 năm là fresher và không biến salary guide thành xác suất có việc."
            aside={<span className="evidence-tag evidence-tag--data"><BadgeDollarSign aria-hidden="true" /> NGUỒN 2025–2026</span>}
          />
          <SalaryStory />
        </section>

        <section className="section-shell admission-section" id="admission">
          <SectionHeading
            chapter="Chương 05 · Tuyển sinh"
            title="Ba trường. Mười lăm phương án phải đọc bằng cùng một thước đo."
            kicker="HUST đã công bố phương án tuyển sinh 2027 và bỏ xét tuyển tài năng, nên mốc 81,83 không còn áp dụng. Các làn phân vùng bên dưới chỉ là tham chiếu lịch sử năm 2026; bảng năm lựa chọn mỗi trường ghi rõ điều gì đã đổi và điều gì còn chờ đề án."
            aside={<span className="evidence-tag evidence-tag--data"><BookOpen aria-hidden="true" /> CẬP NHẬT 2026-12-01</span>}
          />

          <div className="admission-update" aria-labelledby="admission-update-title">
            <header className="admission-update__intro">
              <span className="evidence-tag evidence-tag--data"><CalendarClock aria-hidden="true" /> HUST · CÔNG BỐ {admissions2027.publishedAt}</span>
              <h3 id="admission-update-title">Tuyển sinh HUST 2027: luật chơi đã đổi.</h3>
              <p>
                Vị thế của SAT 1500 ở từng mã HUST năm 2027 hiện <strong>không xác minh được</strong>: trường chưa công bố công thức quy đổi SAT và ngưỡng điểm. TSA trở thành cửa thứ hai đáng chuẩn bị ngay, vì cả HUST và NEU đều dùng.
              </p>
            </header>
            <div className="admission-update__changes">
              {admissions2027.changes.map((change) => (
                <article key={change.title}>
                  <h4>{change.title}</h4>
                  <p>{change.detail}</p>
                </article>
              ))}
            </div>
            <ol className="admission-update__timeline" aria-label="Mốc thời gian tuyển sinh 2027">
              {admissions2027.timeline.map((step) => (
                <li key={step.label}>
                  <strong>{step.date}</strong>
                  <span>{step.label}</span>
                </li>
              ))}
            </ol>
            <a className="admission-update__source" href={admissions2027.sourceUrl} target="_blank" rel="noreferrer">
              Đọc phương án gốc trên hust.edu.vn <ExternalLink aria-hidden="true" />
            </a>
          </div>

          <p className="admission-lanes__caption">
            Tham chiếu lịch sử · phân vùng theo điểm chuẩn diện 1.2 năm 2026 so với mốc 81,83. Không dùng làm phân vùng 2027.
          </p>

          <div className="admission-lanes admission-lanes--historical">
            {admissionZones.map((zone) => (
              <article className="admission-lane" key={zone.id}>
                <div className="admission-lane__label" style={{ "--lane-color": zone.color } as CSSProperties}>
                  <h3>{zone.label}</h3>
                  <span>{zone.description}</span>
                </div>
                <div className="admission-lane__items">
                  {zone.items.map((item) => (
                    <div className="admission-item" key={item.code}>
                      <strong>{item.code} · {item.name}</strong>
                      <span>Mốc 2026: {formatNumber(item.cutoff)}</span>
                      <span>Biên 2026: {item.margin > 0 ? "+" : ""}{formatNumber(item.margin)}</span>
                      <span>Fit: {item.composite.toFixed(1).replace(".", ",")}</span>
                      {"note" in item ? <span className="admission-item__note">{item.note}</span> : null}
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <UniversityShortlist />

          <div className="admission-note">
            <strong>Không có đường vòng “vào thấp rồi chuyển IT”.</strong> Quy chế đào tạo HUST 2025 yêu cầu vẫn đáp ứng điều kiện trúng tuyển của chương trình đích khi chuyển ngành hoặc học chương trình thứ hai.
          </div>
        </section>

        <section className="section-shell section-shell--ink" id="roadmap">
          <SectionHeading
            chapter="Chương 06 · Roadmap"
            title="Tám học kỳ để biến phỏng đoán thành bằng chứng."
            kicker="Năm nhất kiểm chứng mạch. Năm hai tạo artifact. Năm ba lọc môi trường làm việc. Năm bốn chọn offer hoặc học tiếp dựa trên vị trí đích."
            aside={<span className="evidence-tag"><Route aria-hidden="true" /> 2027 → 2031</span>}
          />
          <RoadmapStory />
        </section>

        <section className="section-shell" id="evidence">
          <SectionHeading
            chapter="Chương 07 · Tài liệu & bằng chứng"
            title="Công khai nguồn. Tôn trọng quyền phân phối."
            kicker="Hai quyết định HUST được phát hành nguyên vẹn. Các báo cáo và bài viết còn lại mở qua nguồn chính thức khi điều khoản không cho phép tái phân phối; tài liệu mật hoặc sai provenance bị loại khỏi bản công khai."
            aside={<span className="evidence-tag evidence-tag--data"><Library aria-hidden="true" /> THƯ VIỆN CÔNG KHAI</span>}
          />

          <DocumentLibrary />

          <div className="evidence-grid evidence-grid--followup">
            <ul className="source-list">
              {publicSources.map((source) => (
                <li key={source.url}>
                  <a className="source-card" href={source.url} target="_blank" rel="noreferrer">
                    <FileCheck2 aria-hidden="true" />
                    <span>
                      <strong>{source.title}</strong>
                      <span>{source.detail}</span>
                    </span>
                    <ExternalLink aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>

            <aside className="caveat-panel">
              <h3>Độ tin cậy & khoảng trống</h3>
              <ul>
                {caveats.map((caveat) => <li key={caveat}>{caveat}</li>)}
              </ul>
              <div className="privacy-note">
                <LockKeyhole aria-hidden="true" />
                <p>Trang dùng hồ sơ ẩn danh và không công bố bảng, số liệu hay trích đoạn từ nguồn Talentnet–Mercer bị hạn chế phân phối.</p>
              </div>
            </aside>
          </div>
        </section>

        <section className="section-shell semiconductor-section" id="semiconductor">
          <SectionHeading
            chapter="Phụ lục A · Bán dẫn"
            title="Muốn lên bán dẫn cấp cao? Chọn nền Điện tử–Máy tính, giữ toán mạnh."
            kicker="Đối chiếu một thread hỏi–đáp của cộng đồng bán dẫn Việt Nam tại Đài Loan với danh mục HUST 2027. Phụ lục này không đổi điểm fit, không đổi thứ tự nguyện vọng và không thay phân vùng tuyển sinh."
            aside={<span className="evidence-tag evidence-tag--analysis"><Cpu aria-hidden="true" /> NGUỒN CẤP 3 · {semiconductorAppendix.addedAt}</span>}
          />

          <div className="semiconductor-appendix">
            <blockquote className="semiconductor-appendix__principle">
              <p>“{semiconductorAppendix.principle}”</p>
              <footer>Một tiến sĩ EDA (NTU), thread YVSIT ngày {semiconductorAppendix.threadDate}</footer>
            </blockquote>

            <ol className="semiconductor-paths" aria-label="Mã HUST 2027 theo hướng bán dẫn">
              {semiconductorAppendix.paths.map((path) => (
                <li key={path.codes}>
                  <span className="semiconductor-paths__stance">{path.stance}</span>
                  <strong>{path.codes}</strong>
                  <p>{path.direction}</p>
                  <p className="semiconductor-paths__note">{path.note}</p>
                </li>
              ))}
            </ol>

            <div className="semiconductor-appendix__columns">
              <div>
                <h3>Thread nói gì</h3>
                <ul>
                  {semiconductorAppendix.signals.map((signal) => <li key={signal}>{signal}</li>)}
                </ul>
              </div>
              <div>
                <h3>Việc cần làm trong đại học</h3>
                <ol>
                  {semiconductorAppendix.actions.map((action) => <li key={action}>{action}</li>)}
                </ol>
              </div>
            </div>

            <div className="admission-note">
              <strong>Đây là ý kiến của một người, về thị trường Đài Loan.</strong> Các con số lương trong thread không xác minh được nên không đưa vào đây. Nghiên cứu thu nhập ở Chương 04 vẫn giữ kết luận: lương fresher bán dẫn ở Việt Nam không vượt trội. Bằng tích hợp cử nhân–thạc sĩ HUST có được trường Đài Loan công nhận là thạc sĩ hay không cũng chưa xác minh được.
            </div>

            <a className="admission-update__source" href={semiconductorAppendix.sourceUrl} target="_blank" rel="noreferrer">
              Đọc bản tổng hợp thread trên Notion <ExternalLink aria-hidden="true" />
            </a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <p>
            La Bàn 2027 là bản trình bày quyết định cá nhân hóa, không phải bảng xếp hạng đại học phổ quát. Dữ liệu tuyển sinh cập nhật đến 2026-12-01 (phương án HUST 2027); cần chạy lại khi HUST công bố công thức quy đổi SAT và khi NEU, FTU công bố đề án 2027.
          </p>
          <a href="#top">Về đầu trang</a>
        </div>
      </footer>
    </>
  );
}
