export type School = "HUST" | "NEU" | "FTU";

export const profileFacts = [
  { value: "1500", label: "SAT · Math 800" },
  { value: "8.0", label: "IELTS tổng" },
  { value: "KXĐ", label: "Vị thế HUST 2027 · chờ công thức quy đổi SAT" },
];

export const profileSignals = [
  "Thiên về bài toán kỹ thuật hơn phân tích kinh doanh.",
  "Muốn phát triển theo hướng chuyên gia sâu, làm việc cá nhân và môi trường văn phòng.",
  "Thế mạnh thị giác và nhu cầu tạo ra sản phẩm nhìn thấy được.",
  "Ngại ca kíp, on-call và áp lực deadline kéo dài.",
];

export const experimentSignals = [
  {
    name: "Điện tử · vi điều khiển",
    signal: "Tín hiệu dương sơ bộ",
    detail: "Mini-project duy nhất có câu trả lời “muốn tiếp tục = có”; cần kiểm chứng lại trong môi trường học có mentor.",
  },
  {
    name: "Dữ liệu",
    signal: "Chưa tạo lực kéo",
    detail: "Có thể làm được nhưng chưa xuất hiện động lực tiếp tục sau phép thử ngắn.",
  },
  {
    name: "Logistics · năng lượng",
    signal: "Không phù hợp hiện tại",
    detail: "Hai phép thử đều cho tín hiệu hứng thú thấp; không nên chọn chỉ vì thị trường đang nói nhiều.",
  },
];

export const criteria = [
  "Thu nhập dài hạn",
  "Ổn định nghề nghiệp",
  "Phù hợp sở thích",
  "Quốc tế · FDI",
  "Work-life balance",
] as const;

export type Criterion = (typeof criteria)[number];

export type DemandEvidence = {
  role: string;
  count: string;
  geography: string;
  platform: string;
  observedAt: string;
  sourceUrl: string;
  fidelity: "Exact-title" | "Career proxy" | "Broad query";
  note: string;
};

export type DecisionProgram = {
  code: string;
  name: string;
  school: School;
  composite: number;
  feasibility: string;
  verdict: string;
  notes: string[];
  demand: DemandEvidence;
  scores: Record<Criterion, number>;
};

export const decisionPrograms: DecisionProgram[] = [
  {
    code: "IT-E7",
    name: "Global ICT · AI & Big Data / AIoT",
    school: "HUST",
    composite: 75.2,
    feasibility: "KXĐ 2027 · HUST bỏ xét tuyển tài năng; mốc diện 1.2 năm 2026: 86,50",
    verdict: "Điểm fit tổng hợp cao nhất và cửa quốc tế mạnh; năm 2026 điểm chuẩn đã vượt mốc hồ sơ, vị thế 2027 chờ công thức SAT.",
    notes: ["100% tiếng Anh", "Hướng phần mềm / AI quốc tế", "Nguyện vọng với, không phải neo an toàn"],
    demand: {
      role: "Data Engineer",
      count: "42 tin",
      geography: "Hà Nội",
      platform: "TopCV",
      observedAt: "2026-07-26",
      sourceUrl: "https://www.topcv.vn/tim-viec-lam-data-engineer-tai-ha-noi-kl1",
      fidelity: "Career proxy",
      note: "Một hướng nghề đại diện cho nhánh data của IT-E7; không phải số việc dành riêng cho sinh viên chương trình.",
    },
    scores: { "Thu nhập dài hạn": 82, "Ổn định nghề nghiệp": 68, "Phù hợp sở thích": 68, "Quốc tế · FDI": 90, "Work-life balance": 68 },
  },
  {
    code: "IT-E15",
    name: "An toàn không gian số",
    school: "HUST",
    composite: 71.6,
    feasibility: "KXĐ 2027 · chỉ còn IT-E15-CTTN (tài năng, 60 chỉ tiêu); mốc diện 1.2 năm 2026: 89,89",
    verdict: "Khớp tò mò chủ động về cyber, nhưng SOC/on-call là cờ đỏ cần kiểm chứng trước khi khóa lựa chọn.",
    notes: ["2027: chỉ còn mã tài năng", "Cửa fresher hẹp", "Rủi ro on-call 24/7"],
    demand: {
      role: "Cyber Security",
      count: "56 tin",
      geography: "Việt Nam",
      platform: "TopCV",
      observedAt: "2026-07-26",
      sourceUrl: "https://www.topcv.vn/tim-viec-lam-cyber-security",
      fidelity: "Career proxy",
      note: "Truy vấn rộng hơn Cybersecurity Analyst/SOC và gồm nhiều cấp bậc; không chứng minh cửa fresher rộng.",
    },
    scores: { "Thu nhập dài hạn": 72, "Ổn định nghề nghiệp": 74, "Phù hợp sở thích": 78, "Quốc tế · FDI": 82, "Work-life balance": 52 },
  },
  {
    code: "ET-E4",
    name: "Kỹ thuật Điện tử–Viễn thông tiên tiến",
    school: "HUST",
    composite: 69.2,
    feasibility: "KXĐ 2027 · mốc diện 1.2 năm 2026: 81,06",
    verdict: "Phương án fit cao để kiểm chứng điện tử–nhúng trong môi trường quốc tế; năm 2026 vẫn nằm trong tầm mốc hồ sơ, 2027 chờ công thức SAT.",
    notes: ["100% tiếng Anh", "Lõi mạch tương đối mềm", "Đầu ra IC / nhúng / phần mềm"],
    demand: {
      role: "Embedded Engineer",
      count: "27 tin",
      geography: "Hà Nội",
      platform: "TopCV",
      observedAt: "2026-07-26",
      sourceUrl: "https://www.topcv.vn/tim-viec-lam-embedded-engineer-tai-ha-noi-kl1",
      fidelity: "Career proxy",
      note: "Đại diện cho một lối ra gần ET-E4; chương trình còn mở sang viễn thông, IC/DV và phần mềm.",
    },
    scores: { "Thu nhập dài hạn": 72, "Ổn định nghề nghiệp": 74, "Phù hợp sở thích": 58, "Quốc tế · FDI": 80, "Work-life balance": 62 },
  },
  {
    code: "EP03",
    name: "Phân tích dữ liệu kinh tế · EDA",
    school: "NEU",
    composite: 68,
    feasibility: "Mốc 2026: 27,24 · SAT 1500 quy đổi 28,125 (+0,885); đề án 2027 chờ 12/2026",
    verdict: "Đối trọng ngoài HUST mạnh nhất: tiếng Anh, business context và data/analytics, nhưng ít chiều sâu kỹ thuật hơn.",
    notes: ["Đối trọng ngoài HUST", "Nền phân tích dữ liệu", "Cần kiểm tra mức hứng thú business"],
    demand: {
      role: "Data Analyst",
      count: "67 tin",
      geography: "Hà Nội",
      platform: "TopCV",
      observedAt: "2026-07-26",
      sourceUrl: "https://www.topcv.vn/tim-viec-lam-data-analyst-tai-ha-noi-l1cr92cb98cl145",
      fidelity: "Career proxy",
      note: "Trang kết quả có thể gồm một số chức danh data/BI lân cận; không phải thống kê đầu ra riêng của EP03.",
    },
    scores: { "Thu nhập dài hạn": 70, "Ổn định nghề nghiệp": 65, "Phù hợp sở thích": 52, "Quốc tế · FDI": 78, "Work-life balance": 75 },
  },
  {
    code: "ET1",
    name: "Kỹ thuật Điện tử–Viễn thông chuẩn",
    school: "HUST",
    composite: 67.6,
    feasibility: "KXĐ 2027 · thành chương trình tích hợp CN–ThS; mốc diện 1.2 năm 2026: 84,92",
    verdict: "Nền kỹ thuật chắc và linh hoạt cho nhúng, vi mạch hoặc đa phương tiện; phù hợp làm neo thực dụng.",
    notes: ["Nguồn chương trình cấp 1", "Embedded / firmware", "Neo kỹ thuật"],
    demand: {
      role: "Embedded Engineer",
      count: "27 tin",
      geography: "Hà Nội",
      platform: "TopCV",
      observedAt: "2026-07-26",
      sourceUrl: "https://www.topcv.vn/tim-viec-lam-embedded-engineer-tai-ha-noi-kl1",
      fidelity: "Career proxy",
      note: "Một lối ra đại diện cho mô-đun máy tính nhúng; ET1 còn dẫn tới mạng, IC/DV và đa phương tiện.",
    },
    scores: { "Thu nhập dài hạn": 72, "Ổn định nghề nghiệp": 76, "Phù hợp sở thích": 62, "Quốc tế · FDI": 66, "Work-life balance": 62 },
  },
  {
    code: "MI1",
    name: "Toán–Tin",
    school: "HUST",
    composite: 67,
    feasibility: "KXĐ 2027 · thành chương trình tích hợp CN–ThS; mốc diện 1.2 năm 2026: 79,65",
    verdict: "Neo phòng thủ linh hoạt với WLB cao nhất trong nhóm đầu; né mạch nhưng vẫn giữ cửa data, software và nghiên cứu.",
    notes: ["WLB 78", "Linh hoạt học thuật", "Cần hợp toán trừu tượng"],
    demand: {
      role: "Data Analyst",
      count: "67 tin",
      geography: "Hà Nội",
      platform: "TopCV",
      observedAt: "2026-07-26",
      sourceUrl: "https://www.topcv.vn/tim-viec-lam-data-analyst-tai-ha-noi-l1cr92cb98cl145",
      fidelity: "Career proxy",
      note: "Đại diện cho một cửa data quan sát được; MI1 còn mở sang software, quant và nghiên cứu nên không thể quy về một chức danh.",
    },
    scores: { "Thu nhập dài hạn": 70, "Ổn định nghề nghiệp": 66, "Phù hợp sở thích": 55, "Quốc tế · FDI": 66, "Work-life balance": 78 },
  },
  {
    code: "i-Hons",
    name: "Kinh doanh quốc tế & Phân tích dữ liệu kinh doanh",
    school: "FTU",
    composite: 65,
    feasibility: "KXĐ · FTU chưa công bố phương án 2027; không có điểm chuẩn riêng tuyến SAT",
    verdict: "Quốc tế tốt nhưng lệch hồ sơ kỹ thuật; điều kiện và chi phí cơ hội bằng UQ cần xác minh riêng.",
    notes: ["Feasibility KXĐ", "Business analytics", "Không mặc định có bằng UQ"],
    demand: {
      role: "Business Analyst",
      count: "132 tin",
      geography: "Hà Nội",
      platform: "TopCV",
      observedAt: "2026-07-26",
      sourceUrl: "https://www.topcv.vn/tim-viec-lam-business-analyst-tai-ha-noi-kl1",
      fidelity: "Career proxy",
      note: "BA là một lối ra gần business analytics; số hiển thị gồm nhiều ngành và nhiều cấp kinh nghiệm.",
    },
    scores: { "Thu nhập dài hạn": 65, "Ổn định nghề nghiệp": 60, "Phù hợp sở thích": 48, "Quốc tế · FDI": 82, "Work-life balance": 70 },
  },
  {
    code: "EP06",
    name: "Phân tích kinh doanh · BA 2+2 CSUSB",
    school: "NEU",
    composite: 63,
    feasibility: "Mốc 2026: 27,40 · SAT 1500 quy đổi 28,125 (+0,725); đề án 2027 chờ 12/2026",
    verdict: "Cửa quốc tế rõ nhưng BA nặng stakeholder và học phí giai đoạn chuyển tiếp có thể vượt trần gia đình.",
    notes: ["2+2 đã xác minh", "Business analyst / product", "Kiểm tra chi phí chuyển tiếp"],
    demand: {
      role: "Business Analyst",
      count: "132 tin",
      geography: "Hà Nội",
      platform: "TopCV",
      observedAt: "2026-07-26",
      sourceUrl: "https://www.topcv.vn/tim-viec-lam-business-analyst-tai-ha-noi-kl1",
      fidelity: "Career proxy",
      note: "Khớp lối ra BA của EP06, nhưng số tin gồm cả tuyển người có kinh nghiệm và không đo cửa fresher.",
    },
    scores: { "Thu nhập dài hạn": 60, "Ổn định nghề nghiệp": 60, "Phù hợp sở thích": 45, "Quốc tế · FDI": 85, "Work-life balance": 65 },
  },
  {
    code: "G-LOGSI",
    name: "Logistics toàn cầu & Đổi mới chuỗi cung ứng",
    school: "FTU",
    composite: 60.8,
    feasibility: "KXĐ · FTU chưa công bố phương án 2027; không có điểm chuẩn riêng tuyến SAT",
    verdict: "Thị trường có nhu cầu thật nhưng mini-project logistics cho tín hiệu không phù hợp với hồ sơ hiện tại.",
    notes: ["Feasibility KXĐ", "SCM / operations", "Tín hiệu sở thích thấp"],
    demand: {
      role: "Supply Chain",
      count: "174 tin",
      geography: "Việt Nam",
      platform: "TopCV",
      observedAt: "2026-07-26",
      sourceUrl: "https://www.topcv.vn/tim-viec-lam-supply-chain",
      fidelity: "Broad query",
      note: "Truy vấn gộp planner, logistics, purchasing và manager; không phải 174 vị trí Supply Chain Analyst exact-title.",
    },
    scores: { "Thu nhập dài hạn": 58, "Ổn định nghề nghiệp": 68, "Phù hợp sở thích": 38, "Quốc tế · FDI": 78, "Work-life balance": 62 },
  },
  {
    code: "MIS",
    name: "Hệ thống thông tin quản lý",
    school: "NEU",
    composite: 59.8,
    feasibility: "Biên mỏng · mốc 2026: 28,01, SAT 1500 quy đổi 28,125 (+0,115); đề án 2027 chờ 12/2026",
    verdict: "Phương án BA/PO hệ thống có WLB khá, nhưng không tận dụng tối đa thiên hướng kỹ thuật sâu.",
    notes: ["BA / PO hệ thống", "WLB khá", "Fit kỹ thuật trung bình"],
    demand: {
      role: "Business Analyst",
      count: "132 tin",
      geography: "Hà Nội",
      platform: "TopCV",
      observedAt: "2026-07-26",
      sourceUrl: "https://www.topcv.vn/tim-viec-lam-business-analyst-tai-ha-noi-kl1",
      fidelity: "Career proxy",
      note: "BA hệ thống là lối ra gần MIS; kết quả không tách BA công nghệ khỏi BA tài chính hoặc vận hành.",
    },
    scores: { "Thu nhập dài hạn": 60, "Ổn định nghề nghiệp": 65, "Phù hợp sở thích": 50, "Quốc tế · FDI": 52, "Work-life balance": 72 },
  },
  {
    code: "KTĐN-CLC",
    name: "Kinh tế đối ngoại chất lượng cao",
    school: "FTU",
    composite: 59.8,
    feasibility: "Stretch theo mốc chung 2026: 28,75 · FTU chưa công bố phương án 2027",
    verdict: "Quốc tế mạnh nhưng là lựa chọn kinh doanh thuần, lệch nhất với trục kỹ thuật và sản phẩm hữu hình.",
    notes: ["International trade", "Quốc tế 80", "Fit sở thích 35"],
    demand: {
      role: "Xuất nhập khẩu",
      count: "1.372 tin",
      geography: "Hà Nội",
      platform: "TopCV",
      observedAt: "2026-07-26",
      sourceUrl: "https://www.topcv.vn/tim-viec-lam-xuat-nhap-khau-tai-ha-noi-kl1",
      fidelity: "Broad query",
      note: "Con số rất rộng, có thể gồm sales, chứng từ, logistics, kho và quản lý; chỉ là độ phủ từ khóa, không phải census trade-compliance.",
    },
    scores: { "Thu nhập dài hạn": 58, "Ổn định nghề nghiệp": 58, "Phù hợp sở thích": 35, "Quốc tế · FDI": 80, "Work-life balance": 68 },
  },
  {
    code: "MS2",
    name: "Vi điện tử & Công nghệ nano",
    school: "HUST",
    composite: 58.6,
    feasibility: "KXĐ 2027 · thành chương trình tích hợp CN–ThS; mốc diện 1.2 năm 2026: 85,54",
    verdict: "Tên ngành hấp dẫn theo xu hướng bán dẫn nhưng fit hiện tại thấp vì mạch/vật lý và WLB; không nên chọn theo hype.",
    notes: ["Vị thế 2027 KXĐ", "Khung chương trình KXĐ", "Cờ đỏ fit / WLB"],
    demand: {
      role: "Thiết kế vi mạch IC",
      count: "0 tin khớp",
      geography: "Hà Nội",
      platform: "TopCV",
      observedAt: "2026-07-26",
      sourceUrl: "https://www.topcv.vn/tim-viec-lam-thiet-ke-vi-mach-ic-tai-ha-noi-l1cr644cb648cl674",
      fidelity: "Exact-title",
      note: "Trang ghi 1 kết quả nhưng không có tin khớp trực tiếp; chỉ đề xuất một vai trò hardware lân cận yêu cầu 2 năm. Điều này không có nghĩa toàn ngành bán dẫn không tuyển.",
    },
    scores: { "Thu nhập dài hạn": 65, "Ổn định nghề nghiệp": 68, "Phù hợp sở thích": 45, "Quốc tế · FDI": 70, "Work-life balance": 45 },
  },
];

export const careerTopThree = [
  {
    rank: 1,
    title: "Kỹ sư nhúng / firmware",
    fit: "Khớp tín hiệu điện tử–vi điều khiển và nhu cầu tạo sản phẩm hữu hình.",
    caution: "Cần C/C++, MCU/RTOS; cửa fresher hẹp hơn software thuần.",
  },
  {
    rank: 2,
    title: "Kỹ sư phần mềm / AI",
    fit: "Thu nhập và cửa quốc tế cao; phù hợp môi trường office hơn nhiều nhánh nhà máy.",
    caution: "Deadline và biến động do AI; phép thử data trước đó chưa tạo lực kéo.",
  },
  {
    rank: 3,
    title: "Chuyên viên an ninh mạng",
    fit: "Khớp tò mò chủ động và có cầu cấu trúc.",
    caution: "SOC on-call 24/7 trái ràng buộc ca kíp; phải kiểm chứng trước.",
  },
] as const;

export type ProgramProfile = {
  code: string;
  school: School;
  name: string;
  identity: string;
  teaching: string;
  admission: string;
  study: string[];
  careers: string[];
  fit: string[];
  tradeoffs: string[];
  facts: { text: string; source: string; url: string }[];
  unknowns: string[];
};

export const programProfiles: ProgramProfile[] = [
  {
    code: "IT-E7",
    school: "HUST",
    name: "Global ICT",
    identity: "Chương trình CNTT quốc tế kết hợp nền khoa học máy tính với hai hướng AI–Big Data và AIoT, nổi bật bởi môi trường học hoàn toàn bằng tiếng Anh và lộ trình 3+2 với Đại học Aizu.",
    teaching: "100% tiếng Anh · có lộ trình 3+2 Aizu",
    admission: "Cử nhân · 160 chỉ tiêu 2027 · vị thế KXĐ (mốc diện 1.2 năm 2026: 86,50)",
    study: [
      "Lập trình, cấu trúc dữ liệu & giải thuật, hệ điều hành, mạng và thiết kế hệ thống.",
      "Nhánh AI–Big Data: học máy, xử lý dữ liệu và hệ thống AI dựa trên dữ liệu.",
      "Nhánh AIoT: phần mềm, cảm biến, thiết bị thông minh và hệ thống kết nối.",
    ],
    careers: ["Software engineer", "AI/ML engineer", "Data engineer", "AIoT / embedded", "R&D / học tiếp"],
    fit: [
      "Tận dụng trực tiếp năng lực tiếng Anh và tư duy logic.",
      "Giữ nhiều quyền rẽ giữa software, AI, dữ liệu, AIoT và hệ thống.",
      "Phù hợp môi trường thiết kế/R&D văn phòng và cửa quốc tế.",
    ],
    tradeoffs: [
      "Vẫn nặng thuật toán, coding và tự học; tiếng Anh tốt không thay thế nền kỹ thuật.",
      "Nhánh AI/data chỉ nên chọn sau một dự án thử đủ dài, không chọn theo độ nóng thị trường.",
      "Lộ trình quốc tế không đồng nghĩa học bổng hoặc chuyển tiếp tự động.",
    ],
    facts: [
      { text: "100% môn học bằng tiếng Anh và có lộ trình 3+2 với Đại học Aizu.", source: "SoICT · IT-E7", url: "https://soict.hust.edu.vn/en/global-ict-program-it-e7.html" },
      { text: "Năm 2027 SAT là phương thức riêng; IELTS 7.0–9.0 chỉ được cộng 0,5 điểm trên thang 30; chương trình tiên tiến yêu cầu IELTS từ 5.0.", source: "HUST · Phương án tuyển sinh 2027", url: "https://hust.edu.vn/vi/news/tin-tuc-su-kien/dai-hoc-bach-khoa-ha-noi-cong-bo-phuong-an-tuyen-sinh-dai-hoc-chinh-quy-nam-2027-656126.html" },
      { text: "Samsung R&D Hà Nội công bố các hướng AI, IoT, Big Data, mobile/network và 5G.", source: "Samsung Việt Nam", url: "https://news.samsung.com/vn/samsung-bat-dau-xay-dung-trung-tam-nghien-cuu-va-phat-trien-moi-tai-viet-nam" },
    ],
    unknowns: ["Công thức quy đổi SAT và điểm chuẩn 2027", "Chi phí, GPA và số suất 3+2", "Đầu ra việc làm riêng của IT-E7"],
  },
  {
    code: "IT-E15",
    school: "HUST",
    name: "An toàn không gian số (2027: IT-E15-CTTN)",
    identity: "Chương trình an ninh mạng quốc tế thiên về bảo vệ hệ thống, mạng và ứng dụng, với nền khoa học máy tính bắt buộc và thời lượng thực hành phòng thí nghiệm đáng kể.",
    teaching: "100% tiếng Anh · nghiên cứu từ năm 2, thực tập từ năm 3",
    admission: "2027 chỉ còn mã tài năng IT-E15-CTTN · 60 chỉ tiêu · 5 năm ra Thạc sĩ · vị thế KXĐ (mốc diện 1.2 năm 2026: 89,89)",
    study: [
      "Lập trình, kiến trúc máy tính, hệ điều hành, lập trình hệ thống và mạng.",
      "Mật mã ứng dụng, an ninh mạng–hệ thống và phát triển ứng dụng web an toàn.",
      "Phân tích mã độc, điều tra số, kiểm thử xâm nhập và ứng cứu sự cố.",
    ],
    careers: ["Security engineer", "Application security", "SOC / incident response", "Pentest", "Digital trust / IT audit"],
    fit: [
      "Khớp tư duy logic, tò mò đối kháng và khả năng đọc tài liệu tiếng Anh.",
      "Có chiều sâu kỹ thuật nhưng vẫn mở cửa sang digital trust và Big4.",
      "Lab, nghiên cứu sớm và doanh nghiệp tham gia xây chương trình là lợi thế rõ.",
    ],
    tradeoffs: [
      "SOC và ứng cứu sự cố có thể trực ca hoặc on-call, xung đột ưu tiên WLB.",
      "Cửa fresher hẹp hơn software phổ thông; cần lab, CTF, portfolio hoặc thực tập.",
      "Chương trình còn mới nên dữ liệu cựu sinh viên đại diện chưa dày.",
    ],
    facts: [
      { text: "Chương trình 100% tiếng Anh, được xây dựng với Viettel, Bkav và IBM.", source: "SoICT · IT-E15", url: "https://soict.hust.edu.vn/en/it-e15.html" },
      { text: "Sinh viên có thể nghiên cứu từ năm hai, thực tập từ năm ba; thời lượng lab tương đương lý thuyết.", source: "SoICT · IT-E15", url: "https://soict.hust.edu.vn/en/it-e15.html" },
      { text: "Năm 2027 không còn mã cử nhân IT-E15; chỉ tuyển IT-E15-CTTN (60 chỉ tiêu), đăng ký trực tiếp trên Hệ thống.", source: "HUST · Phương án tuyển sinh 2027", url: "https://hust.edu.vn/vi/news/tin-tuc-su-kien/dai-hoc-bach-khoa-ha-noi-cong-bo-phuong-an-tuyen-sinh-dai-hoc-chinh-quy-nam-2027-656126.html" },
      { text: "EY Digital Trust Hà Nội có cửa từ fresh graduate, nhưng đây không phải SOC hay pentest thuần.", source: "EY Careers", url: "https://careers.ey.com/ey/job/Ha-Noi-Graduate-to-Senior-Consultant-IT-Audit-%28Digital-Trust%29-in-Hanoi-Office/1369061533/" },
    ],
    unknowns: ["Điểm chuẩn IT-E15-CTTN 2027", "Tỷ lệ đầu ra theo từng nhánh cyber", "Mức chấp nhận trực ca/on-call thực tế"],
  },
  {
    code: "ET-E4",
    school: "HUST",
    name: "Kỹ thuật Điện tử–Viễn thông tiên tiến",
    identity: "Chương trình điện tử–viễn thông bằng tiếng Anh, giữ lõi mạch–tín hiệu–truyền thông nhưng có lớp phần mềm và machine learning đủ để mở sang embedded, mạng, vi mạch và hệ thống số.",
    teaching: "Tiếng Anh · 132 tín chỉ theo khung đã đối chiếu",
    admission: "Cử nhân · 120 chỉ tiêu 2027 · vị thế KXĐ (mốc diện 1.2 năm 2026: 81,06)",
    study: [
      "Mạch, điện tử tương tự–số, tín hiệu & hệ thống và trường điện từ.",
      "Vi xử lý, hệ thống số, truyền thông số, mạng và hệ thống thông tin.",
      "C/C++, cấu trúc dữ liệu, hệ điều hành, mạng máy tính và machine learning.",
    ],
    careers: ["Embedded / firmware", "Điện tử số", "Mạng / viễn thông", "IC design / DV", "IoT / software systems"],
    fit: [
      "Cân bằng tốt giữa tiếng Anh, kỹ thuật cứng và khoảng đệm tuyển sinh.",
      "Giữ nhiều cửa FDI miền Bắc thay vì khóa quá sớm vào một nghề.",
      "Là lựa chọn mạch tương đối linh hoạt nếu phép thử điện tử cho tín hiệu dương.",
    ],
    tradeoffs: [
      "Không thể né mạch, tín hiệu và trường điện từ trong những năm đầu.",
      "Một số lối ra nhà máy có ca, phòng sạch hoặc production support.",
      "Muốn cạnh tranh software hoặc IC design phải tự xây portfolio chuyên sâu.",
    ],
    facts: [
      { text: "Khung chương trình gồm cả mạch–trường điện từ–tín hiệu và C/C++, hệ điều hành, mạng, machine learning.", source: "SEEE · ET-E4", url: "https://seee.hust.edu.vn/en/dao-tao/et-e4/" },
      { text: "Amkor Bắc Ninh công bố nhiều cửa điện tử–bán dẫn như FA, reliability, calibration, quality và MES.", source: "Amkor Việt Nam", url: "https://amkor.com/careers/vietnam/" },
      { text: "Chuyển chương trình tại HUST vẫn phải đáp ứng điều kiện trúng tuyển của chương trình đích.", source: "HUST · QĐ 5445/2025", url: "https://ctt.hust.edu.vn/Upload/Nguy%E1%BB%85n%20Qu%E1%BB%91c%20%C4%90%E1%BA%A1t/files/DTDH_QDQC/Hoctap/QCDT_2025_5445_QD-DHBK.pdf" },
    ],
    unknowns: ["Điểm chuẩn, chỉ tiêu và học phí 2027", "Lộ trình chuyển tiếp riêng", "Tỷ lệ việc làm theo từng nhánh"],
  },
  {
    code: "EP03",
    school: "NEU",
    name: "Phân tích dữ liệu kinh tế · EDA",
    identity: "Chương trình định lượng bằng tiếng Anh đặt toán, thống kê, lập trình và học máy trong bối cảnh kinh tế–kinh doanh, thay vì đi sâu vào hệ thống máy tính như HUST.",
    teaching: "Tiếng Anh · bối cảnh kinh tế–kinh doanh",
    admission: "Mốc 2026: 27,24 · SAT 1500 quy đổi 28,125 (+0,885) · đề án 2027 chờ 12/2026",
    study: [
      "Toán, xác suất–thống kê, kinh tế lượng và phân tích chuỗi thời gian.",
      "R, Python, SQL, xử lý dữ liệu, cấu trúc dữ liệu và học máy.",
      "Phân tích dữ liệu kinh tế, tài chính và kinh doanh để hỗ trợ quyết định.",
    ],
    careers: ["Data / BI analyst", "Economic analyst", "Risk / pricing", "Forecasting", "Data science nếu bổ sung engineering"],
    fit: [
      "Tận dụng tiếng Anh và tư duy định lượng trong môi trường văn phòng.",
      "Là đối trọng ngoài HUST mạnh nhất trong ma trận hiện tại.",
      "Phù hợp nếu thích tìm ý nghĩa kinh tế trong dữ liệu hơn xây hệ thống.",
    ],
    tradeoffs: [
      "Tín hiệu hứng thú dữ liệu hiện chưa mạnh; không chọn chỉ vì thị trường đang nói nhiều.",
      "Ít chiều sâu hệ thống hơn IT-E7 và MI1; muốn ML/data engineering phải tự bổ sung.",
      "Các tác vụ dashboard, SQL cơ bản và báo cáo dễ bị AI nén.",
    ],
    facts: [
      { text: "Khoa Toán Kinh tế xác nhận mã EP03, chương trình học bằng tiếng Anh và tên hiện hành EDA.", source: "NEU · Khoa Toán Kinh tế", url: "https://mfe.neu.edu.vn/dseb-tong-quan-ve-chuong-trinh" },
      { text: "Khung hợp nhất cho thấy lõi định lượng gồm học máy, R/Python/SQL và chuỗi thời gian.", source: "NEU · thông tin chương trình", url: "https://mfe.neu.edu.vn/dseb-tong-quan-ve-chuong-trinh" },
      { text: "Điểm chuẩn EP03 năm 2025 được đối chiếu là 26,78; NEU không công bố mốc riêng cho tuyến SAT.", source: "VnExpress · điểm chuẩn NEU", url: "https://vnexpress.net/diem-chuan-dai-hoc-kinh-te-quoc-dan-nam-2025-2024-2023-5090961.html" },
    ],
    unknowns: ["Đề án 2027: công thức SAT và điểm thưởng IELTS ở tuyến SAT", "Điểm chuẩn riêng tuyến SAT", "Đầu ra việc làm đại diện theo chương trình"],
  },
  {
    code: "ET1",
    school: "HUST",
    name: "Kỹ thuật Điện tử–Viễn thông",
    identity: "Chương trình chuẩn bằng tiếng Việt cung cấp nền mạch–tín hiệu–hệ thống rồi cho phép rẽ vào năm mô-đun, từ máy tính nhúng và vi mạch đến mạng, vô tuyến và đa phương tiện.",
    teaching: "Tiếng Việt · 132 tín chỉ · 5 mô-đun",
    admission: "Tích hợp CN–ThS · 460 chỉ tiêu 2027 · vị thế KXĐ (mốc diện 1.2 năm 2026: 84,92)",
    study: [
      "Toán–khoa học cơ bản, lý thuyết mạch, tín hiệu, trường điện từ và vi xử lý.",
      "Năm mô-đun: máy tính nhúng, vô tuyến, mạng, đa phương tiện và thiết kế vi mạch.",
      "Nền chung đủ rộng để chưa phải khóa nghề ngay từ năm nhất.",
    ],
    careers: ["Embedded / firmware", "Phần cứng / IoT", "Mạng / vô tuyến", "IC design / DV", "Multimedia / machine vision"],
    fit: [
      "Neo kỹ thuật an toàn với khả năng rẽ hướng tốt trong HUST.",
      "Có nhiều cửa FDI miền Bắc: embedded, FA, test, quality, MES và reliability.",
      "Mô-đun đa phương tiện có thể nối kỹ thuật với xử lý ảnh và thế mạnh thị giác.",
    ],
    tradeoffs: [
      "Không tận dụng tiếng Anh trong lớp học mạnh như IT-E7, IT-E15 hoặc ET-E4.",
      "Hai năm đầu vẫn nặng mạch, tín hiệu và trường điện từ.",
      "Độ rộng chương trình đòi hỏi tự xây chiều sâu và lọc các JD ca/phòng sạch.",
    ],
    facts: [
      { text: "ET1 có 132 tín chỉ và năm mô-đun, gồm máy tính nhúng, đa phương tiện và thiết kế vi mạch.", source: "SEEE · ET1", url: "https://seee.hust.edu.vn/vi/dao-tao/et1" },
      { text: "Khung chính thức có Lý thuyết mạch, Trường điện từ và Tín hiệu & hệ thống.", source: "SEEE · ET1", url: "https://seee.hust.edu.vn/vi/dao-tao/et1" },
      { text: "Amkor và Samsung R&D tạo các cửa khác nhau; Samsung SRV là software/R&D, không phải chip design.", source: "Bản đồ việc làm FDI", url: "https://amkor.com/careers/vietnam/" },
    ],
    unknowns: ["Điểm chuẩn, chỉ tiêu và học phí 2027", "Phân bổ sinh viên theo mô-đun", "Đường chuyển tiếp quốc tế riêng"],
  },
  {
    code: "MI1",
    school: "HUST",
    name: "Toán–Tin",
    identity: "Chương trình chuẩn kết hợp toán ứng dụng và khoa học máy tính để tạo nền linh hoạt cho dữ liệu, định lượng, phần mềm, tính toán khoa học và nghiên cứu sau đại học.",
    teaching: "Tiếng Việt · 132 tín chỉ · 4 hướng mô-đun",
    admission: "Tích hợp CN–ThS · 150 chỉ tiêu 2027 · vị thế KXĐ (mốc diện 1.2 năm 2026: 79,65)",
    study: [
      "Giải tích, đại số, xác suất–thống kê, toán rời rạc, tối ưu và phương pháp số.",
      "Lập trình, cấu trúc dữ liệu, cơ sở dữ liệu, hệ điều hành, mạng và kiến trúc máy tính.",
      "Bốn hướng: phần mềm, dữ liệu thông minh, tính toán khoa học và toán ứng dụng.",
    ],
    careers: ["Data science", "Quant / risk", "Software engineer", "Scientific computing", "AI/ML / nghiên cứu"],
    fit: [
      "Phù hợp tư duy logic và né rủi ro mạch–vật lý nếu phép thử điện tử thất bại.",
      "Giữ nhiều cửa sang software, data, quant và học tiếp.",
      "Là quyền chọn phòng thủ mạnh khi WLB và độ linh hoạt được ưu tiên.",
    ],
    tradeoffs: [
      "Toán trừu tượng nặng; giỏi toán phổ thông không bảo đảm thích chương trình.",
      "Không tận dụng tiếng Anh như ngôn ngữ lớp học hằng ngày.",
      "Muốn software/data engineering phải tự bổ sung cloud, testing và triển khai.",
    ],
    facts: [
      { text: "MI1 có 132 tín chỉ và kết hợp nền toán với cấu trúc dữ liệu, hệ điều hành, mạng và kiến trúc máy tính.", source: "FaMI · khung MI1", url: "https://fami.hust.edu.vn/co-van-hoc-tap/danh-muc-hoc-phan/ctdt-cu-nhan-toan-tin-cho-cac-khoa-tu-k70/" },
      { text: "Bốn hướng gồm Tính toán & phần mềm, Dữ liệu thông minh, Tính toán khoa học và Toán ứng dụng.", source: "FaMI · khung MI1", url: "https://fami.hust.edu.vn/co-van-hoc-tap/danh-muc-hoc-phan/ctdt-cu-nhan-toan-tin-cho-cac-khoa-tu-k70/" },
      { text: "Các cửa nghề FDI được ánh xạ từ JD hiện hành, không phải cam kết tuyển theo ngành học.", source: "Samsung R&D Việt Nam", url: "https://news.samsung.com/vn/samsung-bat-dau-xay-dung-trung-tam-nghien-cuu-va-phat-trien-moi-tai-viet-nam" },
    ],
    unknowns: ["Điểm chuẩn, chỉ tiêu và học phí 2027", "Tỷ lệ chọn từng mô-đun", "Đầu ra đại diện theo data, quant và software"],
  },
];

export type SalaryCareerGroup = {
  id: string;
  label: string;
  thesis: string;
  keywords: string[];
  benchmarks: {
    role: string;
    confidence: string;
    keywords: string[];
    source: string;
    sourceUrl: string;
    locator: string;
    scope: string;
    bands: {
      experience: string;
      value: string;
      minYears: number;
      maxYears: number | null;
    }[];
    note: string;
  }[];
};

export const salaryCareerGroups: SalaryCareerGroup[] = [
  {
    id: "embedded-semiconductor",
    label: "Nhúng / vi mạch",
    thesis: "ITviec cung cấp ladder median cho Embedded Engineer; Manpower bổ sung các chức danh thiết kế, verification, package, test và failure analysis bán dẫn. Mỗi hàng giữ nguyên ngữ cảnh nguồn.",
    keywords: ["embedded", "firmware", "nhúng", "aiot", "iot", "semiconductor", "bán dẫn", "vi mạch", "ic design"],
    benchmarks: [
      {
        role: "Embedded Engineer",
        confidence: "DIRECT · MEDIAN",
        keywords: ["embedded engineer", "firmware engineer", "kỹ sư nhúng", "aiot", "iot", "it-e7", "et-e4", "et1"],
        source: "ITviec Vietnam IT Salary & Recruitment Market 2025–2026",
        sourceUrl: "https://itviec.com/report/vietnam-it-salary-and-recruitment-market",
        locator: "Software Development → Embedded Engineer",
        scope: "Việt Nam · triệu VND/tháng · nguồn không nêu rõ gross/net hoặc bonus",
        bands: [
          { experience: "< 1 năm", value: "21,4", minYears: 0, maxYears: 1 },
          { experience: "1–2 năm", value: "23,9", minYears: 1, maxYears: 3 },
          { experience: "3–4 năm", value: "28,4", minYears: 3, maxYears: 5 },
          { experience: "5–8 năm", value: "39,4", minYears: 5, maxYears: 9 },
          { experience: "> 8 năm", value: "60,65", minYears: 9, maxYears: null },
        ],
        note: "Median theo nhóm kinh nghiệm; firmware là ánh xạ lân cận, không phải một hàng riêng trong nguồn.",
      },
      {
        role: "RTL Design Engineer",
        confidence: "DIRECT · SEMICONDUCTOR",
        keywords: ["rtl", "rtl design", "digital design", "ic design", "thiết kế logic", "thiết kế vi mạch", "ms2", "et-e4", "et1"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 70 · Semiconductor",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "1.000–1.700 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.700–3.100 USD", minYears: 5, maxYears: null },
        ],
        note: "Dải trực tiếp cho RTL Design Engineer; nhóm dưới 5 năm không đồng nghĩa fresher.",
      },
      {
        role: "Design Verification Engineer",
        confidence: "DIRECT · SEMICONDUCTOR",
        keywords: ["design verification", "dv engineer", "verification engineer", "kiểm chứng thiết kế", "xác minh thiết kế vi mạch", "ms2", "et-e4", "et1"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 70 · Semiconductor",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "1.100–1.900 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.900–3.100 USD", minYears: 5, maxYears: null },
        ],
        note: "Dải trực tiếp cho Design Verification Engineer; không gộp với RTL hoặc test bán dẫn.",
      },
      {
        role: "Package Design Engineer",
        confidence: "DIRECT · SEMICONDUCTOR",
        keywords: ["package design", "semiconductor package", "đóng gói bán dẫn", "thiết kế package", "ms2", "et-e4", "et1"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 71 · Semiconductor",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "800–1.500 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.500–2.300 USD", minYears: 5, maxYears: null },
        ],
        note: "Chức danh thiết kế package bán dẫn; không đại diện cho toàn bộ kỹ thuật đóng gói hoặc process.",
      },
      {
        role: "Test Engineer",
        confidence: "DIRECT · SEMICONDUCTOR",
        keywords: ["semiconductor test", "test engineer", "ate engineer", "kiểm thử bán dẫn", "kỹ sư kiểm thử", "ms2", "et-e4", "et1"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 71 · Semiconductor",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "800–1.300 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.300–2.500 USD", minYears: 5, maxYears: null },
        ],
        note: "Hàng Test Engineer trong bảng bán dẫn; không dùng như benchmark cho software QA/QC.",
      },
      {
        role: "Failure Analysis Engineer",
        confidence: "DIRECT · SEMICONDUCTOR",
        keywords: ["failure analysis", "fa engineer", "phân tích lỗi", "semiconductor fa", "reliability", "ms2", "et-e4", "et1"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 71 · Semiconductor",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "800–1.500 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.500–2.700 USD", minYears: 5, maxYears: null },
        ],
        note: "Trực tiếp cho Failure Analysis; từ khóa reliability chỉ là lân cận và không có dải riêng.",
      },
    ],
  },
  {
    id: "industrial-engineering",
    label: "Tự động hóa / nhà máy",
    thesis: "Các hàng Manpower dưới đây thuộc Manufacturing & Engineering. Dải dưới 5 năm bao phủ nhiều mức thâm niên và không phải benchmark riêng cho sinh viên mới tốt nghiệp.",
    keywords: ["automation", "tự động hóa", "robotics", "robot", "production", "sản xuất", "process", "quy trình", "quality", "chất lượng", "maintenance", "bảo trì"],
    benchmarks: [
      {
        role: "Automation Engineer",
        confidence: "DIRECT · MANUFACTURING",
        keywords: ["automation engineer", "industrial automation", "plc engineer", "kỹ sư tự động hóa", "điều khiển", "et-e4", "et1"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 58 · Manufacturing & Engineering",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "800–1.000 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.000–1.300 USD", minYears: 5, maxYears: null },
        ],
        note: "PLC là từ khóa tra cứu lân cận; nguồn chỉ công bố hàng Automation Engineer.",
      },
      {
        role: "Robotics Engineer",
        confidence: "DIRECT · MANUFACTURING",
        keywords: ["robotics engineer", "industrial robot", "robot integration", "kỹ sư robot", "robot công nghiệp", "et-e4", "et1"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 60 · Manufacturing Digital Transformation",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "800–1.100 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.100–1.700 USD", minYears: 5, maxYears: null },
        ],
        note: "Dùng hàng Robotics Engineer trong ngữ cảnh chuyển đổi số sản xuất; không trộn với hàng cùng tên ở trang công nghệ.",
      },
      {
        role: "Production Engineer",
        confidence: "DIRECT · MANUFACTURING",
        keywords: ["production engineer", "manufacturing engineer", "kỹ sư sản xuất", "kỹ sư chế tạo", "et-e4", "et1", "ms2"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 58 · Manufacturing & Engineering",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "700–800 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "800–1.000 USD", minYears: 5, maxYears: null },
        ],
        note: "Hàng trực tiếp cho Production Engineer trong môi trường sản xuất.",
      },
      {
        role: "Industrial Engineer (IE)/Process Engineer (PE)",
        confidence: "DIRECT · COMBINED TITLE",
        keywords: ["industrial engineer", "process engineer", "ie engineer", "pe engineer", "continuous improvement", "kỹ sư công nghiệp", "kỹ sư quy trình", "cải tiến quy trình", "et-e4", "et1", "ms2"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 58 · Manufacturing & Engineering",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "800–1.000 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.000–1.300 USD", minYears: 5, maxYears: null },
        ],
        note: "Nguồn gộp IE và PE trong cùng một hàng; không tách thành hai dải độc lập.",
      },
      {
        role: "Quality Engineer",
        confidence: "DIRECT · MANUFACTURING",
        keywords: ["quality engineer", "manufacturing quality", "qa engineer", "kỹ sư chất lượng", "quản lý chất lượng", "et-e4", "et1", "ms2"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 58 · Manufacturing & Engineering",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "800–1.000 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.000–1.100 USD", minYears: 5, maxYears: null },
        ],
        note: "Benchmark chất lượng sản xuất; không dùng cho software QA/QC.",
      },
      {
        role: "Maintenance Engineer",
        confidence: "DIRECT · MANUFACTURING",
        keywords: ["maintenance engineer", "equipment maintenance", "maintenance reliability", "kỹ sư bảo trì", "bảo trì thiết bị", "et-e4", "et1", "ms2"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 59 · Manufacturing & Engineering",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "800–1.000 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.000–1.100 USD", minYears: 5, maxYears: null },
        ],
        note: "Trực tiếp cho maintenance; reliability và predictive maintenance không có dải riêng.",
      },
    ],
  },
  {
    id: "energy-safety",
    label: "Năng lượng / an toàn",
    thesis: "Các dải năng lượng phải giữ đúng phân ngành. LNG, solar/BESS và oil-and-gas safety không đại diện cho mọi vị trí điện, năng lượng hoặc EHS.",
    keywords: ["energy", "năng lượng", "electrical", "điện", "solar", "điện mặt trời", "bess", "battery", "safety", "ehs", "hse", "an toàn"],
    benchmarks: [
      {
        role: "Electrical Engineer (LNG CCPP)",
        confidence: "ADJACENT · LNG-SPECIFIC",
        keywords: ["lng electrical engineer", "power plant electrical", "electrical engineer", "kỹ sư điện nhà máy", "điện hệ thống", "et-e4", "et1"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 34 · LNG Combined-Cycle Power Plant",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "1.100–1.700 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.700–2.300 USD", minYears: 5, maxYears: null },
        ],
        note: "Chỉ cho Electrical Engineer trong LNG CCPP; không phải dải chung cho kỹ sư điện hoặc lưới điện.",
      },
      {
        role: "PV/Grid Connected BESS System Engineer",
        confidence: "DIRECT · RENEWABLE",
        keywords: ["pv system engineer", "bess engineer", "grid connected bess", "battery energy storage", "kỹ sư bess", "hệ thống lưu trữ", "điện mặt trời", "et-e4", "et1"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 31 · Renewable Energy",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "1.000–1.500 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.500–2.100 USD", minYears: 5, maxYears: null },
        ],
        note: "Dải trực tiếp cho hệ PV/BESS nối lưới; không mở rộng sang mọi vai trò dự án năng lượng tái tạo.",
      },
      {
        role: "Solar Electrical Engineer",
        confidence: "DIRECT · RENEWABLE",
        keywords: ["solar electrical engineer", "solar design engineer", "pv electrical", "kỹ sư điện mặt trời", "thiết kế solar", "et-e4", "et1"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 31 · Renewable Energy",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "1.000–1.500 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.500–2.100 USD", minYears: 5, maxYears: null },
        ],
        note: "Hàng trực tiếp cho kỹ sư điện solar; không phải benchmark cho wind hoặc project engineer chung.",
      },
      {
        role: "Safety Engineer",
        confidence: "ADJACENT · SECTOR-SPECIFIC",
        keywords: ["safety engineer", "hse engineer", "ehs engineer", "occupational safety", "kỹ sư an toàn", "an toàn lao động"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 32 · Oil & Gas",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "1.000–1.700 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.700–3.100 USD", minYears: 5, maxYears: null },
        ],
        note: "Ngữ cảnh oil & gas; chỉ là benchmark lân cận khi tra EHS công nghiệp nói chung.",
      },
    ],
  },
  {
    id: "software-ai",
    label: "Software / AI",
    thesis: "Manpower công bố dải lương cơ bản gross theo hai nhóm kinh nghiệm. Nhóm “dưới 5 năm” rất rộng và tuyệt đối không được gọi là fresher.",
    keywords: ["software", "phần mềm", "ai", "ml", "machine learning"],
    benchmarks: [
      {
        role: "AI/ML Engineer",
        confidence: "DIRECT",
        keywords: ["ai engineer", "ml engineer", "machine learning engineer", "applied ai", "trí tuệ nhân tạo", "học máy", "it-e7", "mi1"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 22",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "1.700–2.700 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "2.700–4.600 USD", minYears: 5, maxYears: null },
        ],
        note: "Dải theo chức danh và thâm niên của nguồn; không phản ánh xác suất tìm được việc AI entry-level.",
      },
      {
        role: "Full-stack Developer",
        confidence: "ADJACENT · SOFTWARE",
        keywords: ["full-stack", "full stack", "software engineer", "developer", "lập trình viên", "it-e7", "mi1"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 22",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "1.700–2.700 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "2.700–4.600 USD", minYears: 5, maxYears: null },
        ],
        note: "Trực tiếp cho full-stack, chỉ là benchmark lân cận khi nói về Software Engineer nói chung.",
      },
    ],
  },
  {
    id: "data-product",
    label: "Data / BA / Product",
    thesis: "Nhóm này giữ riêng từng nguồn và từng đơn vị. ITviec có median theo ô kinh nghiệm nhưng một số ô trống; Manpower dùng hai band dưới 5 năm và từ 5 năm.",
    keywords: ["data", "dữ liệu", "analytics", "phân tích", "bi", "business intelligence", "business analyst", "ba", "erp", "product"],
    benchmarks: [
      {
        role: "Data/Big Data Engineer",
        confidence: "DIRECT · COMBINED TITLE",
        keywords: ["data engineer", "big data engineer", "etl engineer", "kỹ sư dữ liệu", "big data", "it-e7", "mi1", "ep03"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 22 · Digital & Technology",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "1.700–2.700 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "2.700–4.200 USD", minYears: 5, maxYears: null },
        ],
        note: "Nguồn gộp Data và Big Data Engineer; dưới 5 năm không phải dải fresher.",
      },
      {
        role: "Data Analyst/Business Intelligence",
        confidence: "DIRECT · COMBINED TITLE",
        keywords: ["data analyst", "bi analyst", "business intelligence analyst", "chuyên viên phân tích dữ liệu", "phân tích dữ liệu", "ep03", "ep06", "mis", "i-hons", "mi1"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 23 · Digital & Technology",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "1.100–2.100 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "2.100–2.900 USD", minYears: 5, maxYears: null },
        ],
        note: "Một hàng gộp Data Analyst và BI; không đồng nhất với Data Scientist.",
      },
      {
        role: "Data Analyst/Data Scientist/Business Intelligence Analyst",
        confidence: "DIRECT · MEDIAN · COMBINED TITLE",
        keywords: ["data analyst", "data scientist", "bi analyst", "business intelligence analyst", "phân tích dữ liệu", "khoa học dữ liệu", "ep03", "ep06", "mis", "i-hons", "mi1"],
        source: "ITviec Vietnam IT Salary & Recruitment Market 2025–2026",
        sourceUrl: "https://itviec.com/report/vietnam-it-salary-and-recruitment-market",
        locator: "Salary by IT Position → Data Analytics",
        scope: "Việt Nam · median triệu VND/tháng · nguồn không nêu gross/net",
        bands: [
          { experience: "1–2 năm", value: "23,8", minYears: 1, maxYears: 3 },
          { experience: "5–8 năm", value: "42,5", minYears: 5, maxYears: 9 },
        ],
        note: "ITviec chỉ công bố hai ô kinh nghiệm này cho hàng gộp; các ô trống không được nội suy.",
      },
      {
        role: "Data Engineer",
        confidence: "DIRECT · MEDIAN",
        keywords: ["data engineer", "etl engineer", "kỹ sư dữ liệu", "data pipeline", "it-e7", "mi1", "ep03"],
        source: "ITviec Vietnam IT Salary & Recruitment Market 2025–2026",
        sourceUrl: "https://itviec.com/report/vietnam-it-salary-and-recruitment-market",
        locator: "Salary by IT Position → Data Analytics",
        scope: "Việt Nam · median triệu VND/tháng · nguồn không nêu gross/net",
        bands: [
          { experience: "3–4 năm", value: "56,9", minYears: 3, maxYears: 5 },
        ],
        note: "Nguồn chỉ công bố ô 3–4 năm cho chức danh này; không suy rộng sang thâm niên khác.",
      },
      {
        role: "Business Analyst",
        confidence: "DIRECT",
        keywords: ["business analyst", "ba", "systems analyst", "business systems analyst", "phân tích nghiệp vụ", "ep03", "ep06", "mis", "i-hons"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 22 · Digital & Technology",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "1.100–1.900 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.900–3.100 USD", minYears: 5, maxYears: null },
        ],
        note: "Trực tiếp cho Business Analyst; systems analyst chỉ là từ khóa lân cận.",
      },
      {
        role: "Business Analyst",
        confidence: "DIRECT · MEDIAN",
        keywords: ["business analyst", "ba", "business systems analyst", "phân tích nghiệp vụ", "ep03", "ep06", "mis", "i-hons"],
        source: "ITviec Vietnam IT Salary & Recruitment Market 2025–2026",
        sourceUrl: "https://itviec.com/report/vietnam-it-salary-and-recruitment-market",
        locator: "Salary by IT Position → Product Management",
        scope: "Việt Nam · median triệu VND/tháng · nguồn không nêu gross/net",
        bands: [
          { experience: "< 1 năm", value: "12,2", minYears: 0, maxYears: 1 },
          { experience: "1–2 năm", value: "14,0", minYears: 1, maxYears: 3 },
          { experience: "3–4 năm", value: "28,0", minYears: 3, maxYears: 5 },
          { experience: "5–8 năm", value: "37,4", minYears: 5, maxYears: 9 },
          { experience: "> 8 năm", value: "41,35", minYears: 9, maxYears: null },
        ],
        note: "Median theo kinh nghiệm; không trộn với dải USD của Manpower.",
      },
      {
        role: "ERP Engineer/ERP Consultant",
        confidence: "DIRECT · MEDIAN · COMBINED TITLE",
        keywords: ["erp engineer", "erp consultant", "sap consultant", "tư vấn erp", "kỹ sư erp", "ep06", "mis", "i-hons"],
        source: "ITviec Vietnam IT Salary & Recruitment Market 2025–2026",
        sourceUrl: "https://itviec.com/report/vietnam-it-salary-and-recruitment-market",
        locator: "Salary by IT Position → Others",
        scope: "Việt Nam · median triệu VND/tháng · nguồn không nêu gross/net",
        bands: [
          { experience: "< 1 năm", value: "15,2", minYears: 0, maxYears: 1 },
          { experience: "1–2 năm", value: "16,1", minYears: 1, maxYears: 3 },
          { experience: "3–4 năm", value: "19,5", minYears: 3, maxYears: 5 },
          { experience: "5–8 năm", value: "35,6", minYears: 5, maxYears: 9 },
        ],
        note: "Nguồn gộp ERP Engineer và ERP Consultant; không có ô trên 8 năm.",
      },
      {
        role: "Product Owner/Product Manager",
        confidence: "DIRECT · MEDIAN · COMBINED TITLE",
        keywords: ["product owner", "product manager", "po", "pm", "pm product", "quản lý sản phẩm", "chủ sản phẩm", "ep03", "ep06", "mis", "i-hons"],
        source: "ITviec Vietnam IT Salary & Recruitment Market 2025–2026",
        sourceUrl: "https://itviec.com/report/vietnam-it-salary-and-recruitment-market",
        locator: "Salary by IT Position → Product Management",
        scope: "Việt Nam · median triệu VND/tháng · nguồn không nêu gross/net",
        bands: [
          { experience: "1–2 năm", value: "25,3", minYears: 1, maxYears: 3 },
          { experience: "3–4 năm", value: "42,7", minYears: 3, maxYears: 5 },
          { experience: "5–8 năm", value: "60,4", minYears: 5, maxYears: 9 },
          { experience: "> 8 năm", value: "75,0", minYears: 9, maxYears: null },
        ],
        note: "Không có ô dưới 1 năm; PM ở đây là Product Manager, không phải Project Manager.",
      },
    ],
  },
  {
    id: "cyber",
    label: "An ninh mạng",
    thesis: "Các chức danh cyber khác nhau rất mạnh về thâm niên và điều kiện làm việc. Security Architect không phải vị trí đầu vào; DevSecOps là nhãn gộp lân cận.",
    keywords: ["cyber", "cybersecurity", "security", "an ninh mạng"],
    benchmarks: [
      {
        role: "Security Architect",
        confidence: "DIRECT · SECTOR-SPECIFIC",
        keywords: ["security architect", "kiến trúc sư bảo mật", "cybersecurity", "an ninh mạng", "it-e15"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 10 · Banking & Financial Services",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "1.900–3.100 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "3.100–4.600 USD", minYears: 5, maxYears: null },
        ],
        note: "Vai trò kiến trúc và phạm vi ngân hàng–tài chính; không đại diện cho SOC analyst mới vào nghề.",
      },
      {
        role: "DevOps/DevSecOps Engineer",
        confidence: "ADJACENT",
        keywords: ["devops", "devsecops", "cloud security", "security engineer", "an ninh mạng", "it-e15"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 23 · Digital & Technology",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "1.500–2.700 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "2.700–4.200 USD", minYears: 5, maxYears: null },
        ],
        note: "Nhãn gộp DevOps/DevSecOps, không phải dải riêng cho toàn bộ thị trường an ninh mạng.",
      },
    ],
  },
  {
    id: "supply-chain",
    label: "Chuỗi cung ứng / XNK",
    thesis: "Manpower công bố ba hàng chức danh vận hành thương mại và chuỗi cung ứng. Không có dải công khai an toàn cho demand planner hoặc production planner trong bộ nguồn hiện tại.",
    keywords: ["supply chain", "chuỗi cung ứng", "logistics", "procurement", "purchasing", "sourcing", "thu mua", "import export", "xuất nhập khẩu", "customs", "hải quan"],
    benchmarks: [
      {
        role: "Purchasing / Sourcing / Procurement / Buying / Material Executive",
        confidence: "DIRECT · COMBINED TITLE",
        keywords: ["procurement executive", "procurement officer", "purchasing executive", "sourcing executive", "buyer", "material executive", "chuyên viên thu mua", "mua hàng", "g-logsi", "ktđn-clc", "i-hons"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 52 · Logistics & Supply Chain",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "600–1.000 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.000–1.500 USD", minYears: 5, maxYears: null },
        ],
        note: "Nguồn gộp năm nhãn executive trong một hàng; không tách thành các benchmark độc lập.",
      },
      {
        role: "Import - Export Executive",
        confidence: "DIRECT",
        keywords: ["import export executive", "import export officer", "xnk executive", "chuyên viên xuất nhập khẩu", "xuất nhập khẩu", "g-logsi", "ktđn-clc", "i-hons"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 52 · Logistics & Supply Chain",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "600–1.000 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.000–1.100 USD", minYears: 5, maxYears: null },
        ],
        note: "Hàng trực tiếp cho Import - Export Executive; không đại diện cho trade compliance manager.",
      },
      {
        role: "Customs Clearance Executive",
        confidence: "DIRECT",
        keywords: ["customs clearance executive", "customs executive", "customs declaration", "chuyên viên hải quan", "khai báo hải quan", "g-logsi", "ktđn-clc", "i-hons"],
        source: "Manpower Vietnam Salary Guide 2026",
        sourceUrl: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
        locator: "Trang 52 · Logistics & Supply Chain",
        scope: "Việt Nam · USD/tháng · lương cơ bản gross, chưa gồm thưởng",
        bands: [
          { experience: "Dưới 5 năm", value: "600–1.000 USD", minYears: 0, maxYears: 5 },
          { experience: "Từ 5 năm", value: "1.000–1.100 USD", minYears: 5, maxYears: null },
        ],
        note: "Hàng trực tiếp cho Customs Clearance Executive; không suy ra lương luật hoặc quản lý hải quan.",
      },
    ],
  },
];

export const admissions2027 = {
  publishedAt: "2026-12-01",
  sourceUrl: "https://hust.edu.vn/vi/news/tin-tuc-su-kien/dai-hoc-bach-khoa-ha-noi-cong-bo-phuong-an-tuyen-sinh-dai-hoc-chinh-quy-nam-2027-656126.html",
  changes: [
    { title: "Ba phương thức", detail: "TSA, điểm thi THPT 2027 và SAT (phương thức riêng), cộng tuyển thẳng theo quy định của Bộ. Không còn xét hồ sơ năng lực kèm phỏng vấn, không còn ACT, A-Level, AP, IB." },
    { title: "IELTS chỉ còn điểm cộng nhỏ", detail: "IELTS 7.0–9.0 được cộng 0,5 điểm trên thang 30 khi xét SAT hoặc TSA. Ở phương thức THPT, IELTS 7.0 trở lên quy đổi môn tiếng Anh thành 10 (tổ hợp A01, D01, D07)." },
    { title: "Mã chương trình thay đổi", detail: "77 chương trình, 9.500 chỉ tiêu. IT-E15 chỉ còn bản tài năng IT-E15-CTTN. ET1, MI1, IT2, EE2, ME1, MS2 thành chương trình tích hợp cử nhân–thạc sĩ. Chín chương trình tài năng còn lại xét sau khi nhập học." },
  ],
  timeline: [
    { date: "5–15/12/2026", label: "Đăng ký TSA đợt 1 (thi 16–17/1/2027)" },
    { date: "5–15/2/2027", label: "Đăng ký TSA đợt 2 (thi 20–21/3/2027)" },
    { date: "5–15/4/2027", label: "Đăng ký TSA đợt 3 (thi 22–23/5/2027)" },
    { date: "Chưa công bố", label: "Công thức quy đổi SAT và ngưỡng điểm HUST 2027" },
  ],
} as const;

export const semiconductorAppendix = {
  addedAt: "2026-12-01",
  threadDate: "2026-11-27",
  sourceUrl: "https://tyka.notion.site/T-ng-h-p-thread-YVSIT-H-c-t-p-ngh-nghi-p-b-n-d-n-t-i-i-Loan-AMA-4264582caf91819b8974e750ce89c9c7",
  principle: "Càng gần khối Điện – Điện tử & Khoa học Máy tính càng tốt; các ngành khác bị phân biệt trên thị trường lao động.",
  signals: [
    "Xét thạc sĩ ở Đài Loan dựa trên ba thứ: trường đã học, ngành có gần Điện/Điện tử/CS không, và thứ hạng trong lớp. Có bài báo thì được ưu tiên.",
    "Thiết kế IC số (front-end) là hướng nhận nhiều người mới nhất. IC analog lương cao nhưng hẹp. PCB, IC layout và tự động hóa/PLC bị khuyên tránh.",
    "EDA và physical design đang cần nhiều thuật toán và toán. Chính tác giả học cử nhân Toán, thạc sĩ CS trong khoa Điện, rồi tiến sĩ EDA.",
    "Vật liệu là ngành tốt thứ ba; nên nhắm đóng gói tiên tiến, 3D IC, silicon photonics. Vi điện tử HUST chuyển sang physical design được.",
  ],
  paths: [
    { codes: "IT2 · ET1", stance: "Trục chính", direction: "Thiết kế IC số, kiến trúc máy tính, EDA; ET1 có module vi mạch từ học kỳ 5.", note: "Đúng khối Điện tử–Máy tính. ET1 đòi chịu Lý thuyết mạch và Trường điện từ hai năm đầu." },
    { codes: "MI1 · IT1", stance: "Nhánh né mạch", direction: "EDA và physical design: bài toán thuật toán, tối ưu, mô hình toán.", note: "Hợp hồ sơ còn ngại mạch, và không khóa vào bán dẫn nếu sau này đổi hướng." },
    { codes: "MS2", stance: "Có điều kiện", direction: "Công nghệ chế tạo, đóng gói tiên tiến, 3D IC, silicon photonics.", note: "Chỉ chọn khi thật sự thích vật lý và vật liệu; cờ đỏ fit cũ vẫn giữ." },
    { codes: "ET-E9 · EE2", stance: "Không phải đường chính", direction: "Nhúng/IoT; tự động hóa thì thread khuyên tránh nếu nhắm bán dẫn.", note: "Vẫn là lựa chọn tốt theo mục tiêu khác, nhưng không phải lối vào bán dẫn cấp cao." },
  ],
  actions: [
    "Giữ thứ hạng lớp từ năm nhất (Giải tích, Vật lý đại cương).",
    "Vào lab làm đề tài nghiên cứu từ năm 2–3, nhắm một công bố.",
    "Học tiếng Trung sớm nếu nhắm Đài Loan; IELTS không bù được.",
    "Thi Olympic Toán sinh viên hoặc ICPC nếu đi nhánh MI1/IT1.",
  ],
} as const;

export const admissionZones = [
  {
    id: "stretch",
    label: "Stretch",
    description: "Biên khoảng ≤ 0",
    color: "#d63c76",
    items: [
      { code: "IT-E15", name: "An toàn không gian số", cutoff: 89.89, margin: -8.06, composite: 71.6, note: "2027: chỉ còn IT-E15-CTTN" },
      { code: "EE2", name: "Kỹ thuật Điều khiển & Tự động hóa", cutoff: 89.5, margin: -7.67, composite: 60.0 },
      { code: "IT2", name: "Công nghệ thông tin: Kỹ thuật máy tính", cutoff: 88.59, margin: -6.76, composite: 73.4 },
      { code: "IT-E7", name: "Công nghệ thông tin Global ICT (AI & Big Data / AIoT)", cutoff: 86.5, margin: -4.67, composite: 75.2 },
      { code: "MS2", name: "Kỹ thuật Vi điện tử & Công nghệ nano", cutoff: 85.54, margin: -3.71, composite: 58.6 },
      { code: "ET1", name: "Kỹ thuật Điện tử – Viễn thông", cutoff: 84.92, margin: -3.09, composite: 67.6 },
      { code: "ME1", name: "Kỹ thuật Cơ điện tử", cutoff: 84.05, margin: -2.22, composite: 61.2 },
      { code: "EE1", name: "Kỹ thuật Điện", cutoff: 82.02, margin: -0.19, composite: 53.4 },
    ],
  },
  {
    id: "target",
    label: "Target",
    description: "Biên khoảng +0,5 đến +2",
    color: "#a35d00",
    items: [
      { code: "ET-E4", name: "Kỹ thuật Điện tử – Viễn thông tiên tiến", cutoff: 81.06, margin: 0.77, composite: 69.2 },
    ],
  },
  {
    id: "likely",
    label: "Likely",
    description: "Biên khoảng ≥ +2",
    color: "#137a4e",
    items: [
      { code: "MI1", name: "Toán – Tin", cutoff: 79.65, margin: 2.18, composite: 67.0 },
      { code: "MI2", name: "Hệ thống Thông tin quản lý", cutoff: 78.42, margin: 3.41, composite: 60.6 },
      { code: "EE-E18", name: "Hệ thống điện & Năng lượng tái tạo tiên tiến", cutoff: 70.56, margin: 11.27, composite: 52.2 },
      { code: "ET-E5", name: "Kỹ thuật Y sinh tiên tiến", cutoff: 62.49, margin: 19.34, composite: 62.8 },
    ],
  },
] as const;

export type UniversityShortlistEvidenceDepth =
  | "rubric-demand"
  | "hust-master"
  | "school-consolidated";

export type UniversityShortlistOption = {
  code: string;
  name: string;
  status: string;
  statusTone: "stretch" | "likely" | "conditional";
  evidenceDepth: UniversityShortlistEvidenceDepth;
  decisionProgramCode?: string;
  reason: string;
  caution: string;
};

export type UniversityShortlist = {
  school: School;
  name: string;
  summary: string;
  options: UniversityShortlistOption[];
};

export const universityShortlists: UniversityShortlist[] = [
  {
    school: "HUST",
    name: "Đại học Bách khoa Hà Nội",
    summary: "Chiều sâu kỹ thuật mạnh. Năm 2027 HUST bỏ xét tuyển tài năng và SAT thành phương thức riêng; nhãn dưới đây là proxy lịch sử nội bộ HUST năm 2026, vị thế 2027 chờ công thức quy đổi SAT.",
    options: [
      {
        code: "IT-E7",
        name: "Công nghệ thông tin Global ICT (AI & Big Data / AIoT)",
        status: "KXĐ 2027 · mốc diện 1.2 năm 2026: 86,50",
        statusTone: "conditional",
        evidenceDepth: "rubric-demand",
        decisionProgramCode: "IT-E7",
        reason: "[PHÂN TÍCH] Phù hợp cao trong rubric HUST, học 100% bằng tiếng Anh và giữ nhiều cửa rẽ giữa phần mềm, AI, dữ liệu và AIoT.",
        caution: "Năm 2026 điểm chuẩn diện 1.2 lên 86,50, cao hơn mốc hồ sơ; năm 2027 phải chờ công thức quy đổi SAT. Lộ trình 3+2 Aizu không đồng nghĩa chuyển tiếp hoặc học bổng tự động.",
      },
      {
        code: "IT2",
        name: "Công nghệ thông tin: Kỹ thuật máy tính",
        status: "KXĐ 2027 · mốc diện 1.2 năm 2026: 88,59",
        statusTone: "conditional",
        evidenceDepth: "hust-master",
        reason: "Nền máy tính rộng với ba hướng Hệ nhúng & IoT, Mạng máy tính và An toàn thông tin; phù hợp tư duy logic và tránh mạch analog nặng.",
        caution: "Năm 2027 thành chương trình tích hợp cử nhân–thạc sĩ (200 chỉ tiêu). Mốc 2026 là 88,59; dạy bằng tiếng Việt, là nguyện vọng tham vọng chứ không phải neo.",
      },
      {
        code: "IT-E15-CTTN",
        name: "An toàn không gian số — chương trình tài năng",
        status: "KXĐ 2027 · chỉ còn mã tài năng (mốc diện 1.2 năm 2026 của IT-E15: 89,89)",
        statusTone: "stretch",
        evidenceDepth: "rubric-demand",
        decisionProgramCode: "IT-E15",
        reason: "Khớp tò mò về cyber, học 100% bằng tiếng Anh, có nghiên cứu từ năm hai và thực tập từ năm ba.",
        caution: "Năm 2027 không còn mã cử nhân IT-E15: chỉ còn IT-E15-CTTN (60 chỉ tiêu, 5 năm ra Thạc sĩ), nhiều khả năng khó hơn mức 89,89 năm 2026. Tò mò cyber chưa được mini-project kiểm chứng; SOC và ứng cứu sự cố có thể kéo theo trực ca hoặc on-call trái ưu tiên WLB.",
      },
      {
        code: "ET-E4",
        name: "Kỹ thuật Điện tử – Viễn thông tiên tiến",
        status: "KXĐ 2027 · mốc diện 1.2 năm 2026: 81,06",
        statusTone: "conditional",
        evidenceDepth: "rubric-demand",
        decisionProgramCode: "ET-E4",
        reason: "[PHÂN TÍCH] Phương án cân bằng giữa tiếng Anh, kỹ thuật cứng và embedded; vẫn mở sang IC, mạng và phần mềm. Năm 2027: cử nhân, 120 chỉ tiêu.",
        caution: "Tín hiệu vi điều khiển dương sơ bộ; vẫn cần kiểm chứng mạch, tín hiệu và trường điện từ ở mức học thuật.",
      },
      {
        code: "ET1",
        name: "Kỹ thuật Điện tử – Viễn thông",
        status: "KXĐ 2027 · mốc diện 1.2 năm 2026: 84,92",
        statusTone: "conditional",
        evidenceDepth: "rubric-demand",
        decisionProgramCode: "ET1",
        reason: "[PHÂN TÍCH] Neo kỹ thuật thực dụng với năm mô-đun, cho phép rẽ sang máy tính nhúng, vi mạch, mạng, vô tuyến hoặc đa phương tiện.",
        caution: "Năm 2027 thành chương trình tích hợp cử nhân–thạc sĩ (460 chỉ tiêu, có thể dừng ở 4 năm lấy bằng cử nhân) và có ET1-CTTN xét sau nhập học. Dạy bằng tiếng Việt và vẫn có lõi mạch–tín hiệu.",
      },
    ],
  },
  {
    school: "NEU",
    name: "Đại học Kinh tế Quốc dân",
    summary: "Đối trọng data và business-tech; SAT 1500 chỉ là proxy quy đổi theo thang 30 chung năm 2026 (28,125). Đề án 2027 (mức cộng IELTS, danh sách mã) dự kiến tháng 12/2026.",
    options: [
      {
        code: "EP03",
        name: "Phân tích dữ liệu kinh tế (EDA)",
        status: "Proxy quy đổi 2026 · +0,89 · không có mốc riêng SAT · 2027 KXĐ",
        statusTone: "conditional",
        evidenceDepth: "rubric-demand",
        decisionProgramCode: "EP03",
        reason: "[PHÂN TÍCH] Lựa chọn định lượng trong khối kinh tế NEU, kết hợp học máy, R, Python, SQL và bối cảnh kinh tế–kinh doanh bằng tiếng Anh.",
        caution: "Phép thử dữ liệu DA1 có câu trả lời “Muốn tiếp tục? = không”; không nên chọn theo độ nóng của thị trường và cần kiểm chứng lại hứng thú thật với data.",
      },
      {
        code: "EP06",
        name: "Phân tích kinh doanh (Business Analytics)",
        status: "Proxy quy đổi 2026 · +0,73 · không có mốc riêng SAT · 2027 KXĐ",
        statusTone: "conditional",
        evidenceDepth: "rubric-demand",
        decisionProgramCode: "EP06",
        reason: "[PHÂN TÍCH] Cửa business-tech và quốc tế rõ, dạy bằng tiếng Anh và có cơ hội chuyển tiếp 2+2 sang CSUSB, Griffith hoặc Macquarie.",
        caution: "Công việc BA nặng stakeholder; chi phí và điều kiện giai đoạn chuyển tiếp có thể vượt trần gia đình nên phải hỏi trực tiếp AEP.",
      },
      {
        code: "7340405",
        name: "Hệ thống thông tin quản lý (MIS)",
        status: "Proxy quy đổi 2026 · +0,12 · không có mốc riêng SAT · 2027 KXĐ",
        statusTone: "conditional",
        evidenceDepth: "rubric-demand",
        decisionProgramCode: "MIS",
        reason: "[PHÂN TÍCH] Phương án chi phí thấp cho hướng BA, Product Owner và hệ thống doanh nghiệp; không có dữ liệu outcome đại diện theo chương trình.",
        caution: "Điểm chuẩn 2026 tăng lên 28,01 nên biên quy đổi chỉ còn +0,12; dạy bằng tiếng Việt và thiên cầu nối IT–kinh doanh hơn kỹ thuật sâu, nên không tận dụng tối đa IELTS 8.0.",
      },
      {
        code: "EP09",
        name: "Fintech và Ngân hàng số",
        status: "Cấu hình 2025–2026 · proxy 2026 +1,27 · cần xác nhận 2027",
        statusTone: "conditional",
        evidenceDepth: "school-consolidated",
        reason: "[PHÂN TÍCH] Lựa chọn chuyên danh nếu mục tiêu đã khóa vào tài chính số, ngân hàng số hoặc sản phẩm công nghệ tài chính.",
        caution: "Cấu trúc mã và ngành Fintech đang được NEU tái tổ chức; phải xác nhận lại tên, mã và chương trình 2027 trước khi đăng ký.",
      },
      {
        code: "EP14",
        name: "Logistics và Quản lý chuỗi cung ứng tích hợp chứng chỉ quốc tế (LSIC)",
        status: "Proxy quy đổi 2026 · +0,26 · không có mốc riêng SAT · 2027 KXĐ",
        statusTone: "conditional",
        evidenceDepth: "school-consolidated",
        reason: "[PHÂN TÍCH] Chương trình tiếng Anh đúng đích Supply Chain Analyst, có giáo trình quốc tế và lớp nghiệp vụ logistics–chuỗi cung ứng rõ.",
        caution: "Đây là lựa chọn domain-first, kém linh hoạt nếu chưa chắc thích SCM; khoảng đệm mỏng hơn EP03 và EP06, và mini-project logistics DA3 có câu trả lời “Muốn tiếp tục? = không”.",
      },
    ],
  },
  {
    school: "FTU",
    name: "Đại học Ngoại thương",
    summary: "Mạnh ở business-side quốc tế và FDI; điểm chuẩn 2026 (tổ hợp A00) lập đỉnh mới 28,70–29,70 nhưng không có mốc riêng công khai cho tuyến PT4/SAT. FTU chưa công bố phương án 2027 (tính đến 2026-12-01).",
    options: [
      {
        code: "NTHKD05",
        name: "Kinh doanh quốc tế và Phân tích dữ liệu kinh doanh (i-Hons)",
        status: "Mốc công bố 2026 (A00): 29,50 · vị thế PT4/SAT KXĐ",
        statusTone: "conditional",
        evidenceDepth: "rubric-demand",
        decisionProgramCode: "i-Hons",
        reason: "[PHÂN TÍCH] Chương trình FTU gần business-tech nhất, có analytics, machine learning và Big Data trong khung, đồng thời tận dụng tốt môi trường tiếng Anh.",
        caution: "Điểm chuẩn 2026 rất cao (29,50); trang chính thức chỉ nói có cơ hội nhận bằng UQ, không cam kết song bằng; điều kiện, tổng tín chỉ và chi phí liên quan vẫn phải xác minh.",
      },
      {
        code: "NTHKT03",
        name: "Logistics toàn cầu và Đổi mới chuỗi cung ứng (G-LOGSI)",
        status: "Mốc công bố 2026 (A00): 28,70 · vị thế PT4/SAT KXĐ",
        statusTone: "conditional",
        evidenceDepth: "rubric-demand",
        decisionProgramCode: "G-LOGSI",
        reason: "[PHÂN TÍCH] Ứng viên FTU trực tiếp cho SCM tại FDI, kết hợp dữ liệu, AI và kinh tế lượng với thương mại quốc tế và vận hành chuỗi cung ứng.",
        caution: "Điểm chuẩn 2026 là 28,70; mini-project logistics trước đó cho tín hiệu phù hợp thấp; mã, chỉ tiêu và học phí 2027 vẫn cần đối chiếu đề án mới.",
      },
      {
        code: "NTHKT02",
        name: "Kinh tế đối ngoại chất lượng cao",
        status: "Mốc công bố 2026 (A00): 28,75 · vị thế PT4/SAT KXĐ",
        statusTone: "conditional",
        evidenceDepth: "rubric-demand",
        decisionProgramCode: "KTĐN-CLC",
        reason: "[PHÂN TÍCH] Phương án FTU cân bằng về thương hiệu, môi trường tiếng Anh, chi phí và cửa nghề thương mại–FDI; phù hợp làm lựa chọn rộng.",
        caution: "Đây vẫn là business thuần hơn technical; mốc 28,75 (tăng từ 27,50 năm 2025) là điểm công bố theo tổ hợp, không phải điểm chuẩn riêng tuyến PT4/SAT.",
      },
      {
        code: "NTHKD06",
        name: "Kinh doanh quốc tế chất lượng cao",
        status: "Mốc công bố 2026 (A00): 28,75 · vị thế PT4/SAT KXĐ",
        statusTone: "conditional",
        evidenceDepth: "school-consolidated",
        reason: "[PHÂN TÍCH] Tên ngành khớp trực tiếp môi trường FDI, thương mại và kinh doanh quốc tế, với mức phí và mốc tham chiếu tương tự KTĐN chất lượng cao.",
        caution: "Ít định lượng và kỹ thuật hơn i-Hons; chỉ nên đặt cao nếu chấp nhận hướng business-facing và giao tiếp stakeholder thường xuyên.",
      },
      {
        code: "NTHKT01",
        name: "Kinh tế đối ngoại tiên tiến",
        status: "Mốc công bố 2026 (A00): 29,70 · vị thế PT4/SAT KXĐ",
        statusTone: "conditional",
        evidenceDepth: "school-consolidated",
        reason: "[PHÂN TÍCH] Chương trình quốc tế có giá trị nếu mục tiêu đã nghiêng rõ sang thương mại, kinh tế đối ngoại hoặc học tiếp ở nước ngoài.",
        caution: "Mốc 2026 cao nhất FTU (29,70) và không có dữ liệu riêng tuyến PT4/SAT; nghiên cứu hiện chỉ chốt “mạnh nhưng không chắc”, không được coi là an toàn.",
      },
    ],
  },
];

export function validateUniversityShortlists(groups: UniversityShortlist[]) {
  const decisionProgramCodes = new Set(decisionPrograms.map((program) => program.code));
  const mappedDecisionProgramCodes = new Set<string>();

  for (const group of groups) {
    for (const option of group.options) {
      if (option.statusTone === "conditional" && option.status.startsWith("Likely")) {
        throw new Error(`Conditional shortlist option ${option.code} cannot begin with Likely.`);
      }

      if (option.decisionProgramCode) {
        if (!decisionProgramCodes.has(option.decisionProgramCode)) {
          throw new Error(`Unknown decision program ${option.decisionProgramCode}.`);
        }
        if (mappedDecisionProgramCodes.has(option.decisionProgramCode)) {
          throw new Error(`Duplicate decision program mapping ${option.decisionProgramCode}.`);
        }
        mappedDecisionProgramCodes.add(option.decisionProgramCode);
      }
    }
  }
}

validateUniversityShortlists(universityShortlists);

export const semesters = [
  {
    id: "HK1",
    title: "Sống sót nền tảng",
    summary: "Giữ nhịp giải tích, đại số, lý và lập trình; đưa 3–5 bài Python nhỏ lên GitHub.",
    meta: ["Không nợ môn", "Môn nền ≥ B", "Python cơ bản"],
  },
  {
    id: "HK2",
    title: "Checkpoint lớn nhất: có hợp mạch không?",
    summary: "Thử mạch/điện tử có hỗ trợ và một bài toán phần mềm song song; lưu artifact và nhật ký phản tư.",
    meta: ["6–10 giờ/tuần", "Có mentor", "Mạch vs phần mềm"],
  },
  {
    id: "HK3",
    title: "Artifact kỹ thuật đầu tiên",
    summary: "Củng cố cơ sở ngành, CTDL & Giải thuật; hoàn thiện một repo firmware/PCB hoặc app/data pipeline.",
    meta: ["CPA ≥ 2,5", "Mục tiêu 3,2", "Repo sở hữu được"],
  },
  {
    id: "HK4",
    title: "Chốt giả thuyết nhánh",
    summary: "Chọn một nhánh chính và một dự phòng: chuyên gia, nghiên cứu, product hoặc quản lý.",
    meta: ["Nhánh chính", "Nhánh dự phòng", "Thử RA nếu hợp"],
  },
  {
    id: "HK5",
    title: "Module sâu + sản phẩm công khai",
    summary: "Chọn module phù hợp và công khai một PCB layout, firmware production-like, machine-vision demo hoặc dashboard.",
    meta: ["Chuyên sâu", "Portfolio", "Viết tài liệu tiếng Anh"],
  },
  {
    id: "HK6",
    title: "Thực tập design / office",
    summary: "Lọc JD theo ca đêm, on-call, phòng sạch và travel; ưu tiên vai trò kỹ thuật phù hợp phong cách làm việc.",
    meta: ["≥ 1 offer", "JD đã lọc", "Không mặc định shift"],
  },
  {
    id: "HK7",
    title: "Chuyển đổi hoặc đồ án lớn",
    summary: "Chuyển thực tập thành pre-offer hoặc làm đồ án lớn; thử nhánh dự phòng nếu tín hiệu nghề không tốt.",
    meta: ["Pre-offer", "Đồ án", "Quyết định bằng bằng chứng"],
  },
  {
    id: "HK8",
    title: "Đi làm hay học tiếp",
    summary: "Kết thúc với offer việc hoặc hồ sơ học bổng; chỉ học tiếp khi vị trí đích thực sự cần và có lab/tài trợ tốt.",
    meta: ["Offer hoặc hồ sơ", "Thesis/RA gate", "Không học để né thị trường"],
  },
] as const;

export type PublicDocument = {
  id: string;
  category: "Tuyển sinh" | "Lương & thị trường";
  title: string;
  publisher: string;
  year: number;
  access: "hosted" | "source";
  href: string;
  canonicalUrl?: string;
  detail: string;
};

export const publicDocuments: PublicDocument[] = [
  {
    id: "hust-xttn-2026",
    category: "Tuyển sinh",
    title: "QĐ 3030 — Xét tuyển tài năng 2026",
    publisher: "Đại học Bách khoa Hà Nội",
    year: 2026,
    access: "hosted",
    href: "/documents/HUST-QD-3030-XTTN-2026-official.pdf",
    canonicalUrl: "https://www.hust.edu.vn/uploads/sys/tuyen-sinh/2026_03/qui-dinh-ve-xttn-nam-2026-ky.pdf",
    detail: "Bản lưu nguyên vẹn của quyết định chính thức. Chỉ còn giá trị lịch sử: năm 2027 HUST bỏ xét tuyển tài năng.",
  },
  {
    id: "hust-admissions-2027",
    category: "Tuyển sinh",
    title: "Phương án tuyển sinh HUST 2027",
    publisher: "Đại học Bách khoa Hà Nội",
    year: 2026,
    access: "source",
    href: "https://hust.edu.vn/vi/news/tin-tuc-su-kien/dai-hoc-bach-khoa-ha-noi-cong-bo-phuong-an-tuyen-sinh-dai-hoc-chinh-quy-nam-2027-656126.html",
    detail: "Công bố 2026-12-01: ba phương thức TSA, THPT, SAT; bảng điểm cộng ngoại ngữ; danh mục 77 chương trình và chỉ tiêu.",
  },
  {
    id: "hust-tsa-2027",
    category: "Tuyển sinh",
    title: "Kế hoạch thi Đánh giá tư duy TSA 2027",
    publisher: "Đại học Bách khoa Hà Nội",
    year: 2026,
    access: "source",
    href: "https://hust.edu.vn/vi/news/tin-tuc-su-kien/tsa-nam-2027-mo-rong-dia-ban-ung-dung-cong-nghe-hien-dai-656076.html",
    detail: "Ba đợt thi 2027 và thời gian đăng ký từng đợt; đăng ký tại tsa.hust.edu.vn.",
  },
  {
    id: "neu-direction-2027",
    category: "Tuyển sinh",
    title: "Thông báo 1559 — Phương hướng tuyển sinh NEU 2027",
    publisher: "Đại học Kinh tế Quốc dân",
    year: 2026,
    access: "source",
    href: "https://bsneu.neu.edu.vn/wp-content/uploads/2026/07/Thong-Bao-so-1559-ngay-26.6.2026-ve-phuong-huong-tuyen-sinh-DHCQ-nam-2027-cua-DH-KTQD.pdf",
    detail: "Văn bản ngày 2026-06-26: nhóm SAT/ACT/A-Level, ĐGNL trong nước, THPT; mức cụ thể chờ đề án tháng 12/2026.",
  },
  {
    id: "hust-xttn-2025",
    category: "Tuyển sinh",
    title: "QĐ 3560 — Xét tuyển tài năng 2025",
    publisher: "Đại học Bách khoa Hà Nội",
    year: 2025,
    access: "hosted",
    href: "/documents/HUST-QD-3560-XTTN-2025-official.pdf",
    canonicalUrl: "https://hust.edu.vn/uploads/sys/tuyen-sinh/2025_04/qd-dhbk_xttn_2025.pdf",
    detail: "Quyết định chính thức dùng để hiểu khác biệt công thức giữa mốc 2025 và hồ sơ 2026.",
  },
  {
    id: "hust-conversion-2025",
    category: "Tuyển sinh",
    title: "Phương án quy đổi điểm HUST 2025",
    publisher: "Đại học Bách khoa Hà Nội",
    year: 2025,
    access: "source",
    href: "https://ts.hust.edu.vn/index.php/b/thong-tin-chung",
    detail: "Mở trang nguồn chính thức; bản PDF local chưa có provenance đủ mạnh để tái phân phối.",
  },
  {
    id: "hust-cutoff-2025",
    category: "Tuyển sinh",
    title: "HUST công bố điểm chuẩn 2025",
    publisher: "Đại học Bách khoa Hà Nội",
    year: 2025,
    access: "source",
    href: "https://hust.edu.vn/vi/news/hoat-dong-chung/dai-hoc-bach-khoa-ha-noi-cong-bo-diem-chuan-xet-tuyen-dai-hoc-nam-2025-655575.html",
    detail: "Thông báo điểm chuẩn chính thức; liên kết nguồn thay vì phát hành lại bản in trình duyệt.",
  },
  {
    id: "hust-admissions-2024",
    category: "Tuyển sinh",
    title: "Thông tin tuyển sinh HUST 2024",
    publisher: "Đại học Bách khoa Hà Nội",
    year: 2024,
    access: "source",
    href: "https://ts.hust.edu.vn/vi/tin-tuc/thong-tin-tuyen-sinh-dai-hoc-chinh-quy-nam-2024",
    detail: "Trang tuyển sinh chính thức dùng làm tài liệu lịch sử và đối chiếu mã chương trình.",
  },
  {
    id: "hust-cutoff-government-2024",
    category: "Tuyển sinh",
    title: "Điểm chuẩn HUST 2024",
    publisher: "Cổng Thông tin Chính phủ",
    year: 2024,
    access: "source",
    href: "https://xaydungchinhsach.chinhphu.vn/diem-chuan-dai-hoc-bach-khoa-ha-noi-11924081717400873.htm",
    detail: "Bài gốc của cơ quan nhà nước; không phát hành lại bản PDF được tạo từ trình duyệt.",
  },
  {
    id: "itviec-2025-2026",
    category: "Lương & thị trường",
    title: "Vietnam IT Salary & Recruitment Market",
    publisher: "ITviec",
    year: 2026,
    access: "source",
    href: "https://itviec.com/report/vietnam-it-salary-and-recruitment-market",
    detail: "Nguồn median theo kinh nghiệm cho Embedded, data, BA, ERP và product; chỉ dùng các ô được công bố, không sao chép biểu đồ hay báo cáo đầy đủ.",
  },
  {
    id: "manpower-2026",
    category: "Lương & thị trường",
    title: "Vietnam Salary Guide 2026",
    publisher: "Manpower Vietnam",
    year: 2026,
    access: "source",
    href: "https://www.manpower.com.vn/vi/insights/vietnam-salary-guide/2026",
    detail: "Nguồn 2026 cho các hàng chức danh công nghệ, bán dẫn, sản xuất, năng lượng và chuỗi cung ứng; mọi trích dẫn giữ nguyên trang, USD và định nghĩa thâm niên.",
  },
  {
    id: "adecco-2026",
    category: "Lương & thị trường",
    title: "Vietnam Salary Guide 2026",
    publisher: "Adecco Vietnam",
    year: 2026,
    access: "source",
    href: "https://www.adecco.com/en-vn/salary-guide",
    detail: "Chỉ liên kết: báo cáo cấm tái bản toàn bộ hoặc một phần khi chưa có phép.",
  },
  {
    id: "reeracoen-2025",
    category: "Lương & thị trường",
    title: "Vietnam Salary Guide 2025",
    publisher: "Reeracoen Vietnam",
    year: 2025,
    access: "source",
    href: "https://www.reeracoen.com.vn/vi/articles/vietnam-salary-guide-2025-what-employers-and-jobseekers-need-to-know",
    detail: "Chỉ liên kết tới trang nhà xuất bản do báo cáo hạn chế sao chép và tái bản.",
  },
  {
    id: "michael-page-2026",
    category: "Lương & thị trường",
    title: "Talent Trends Vietnam 2026",
    publisher: "Michael Page",
    year: 2026,
    access: "source",
    href: "https://www.michaelpage.com.vn/recruitment-expertise/talent-trends",
    detail: "Báo cáo xu hướng nhân tài; không có giấy phép tái phân phối nên chỉ mở nguồn gốc.",
  },
  {
    id: "navigos-2026",
    category: "Lương & thị trường",
    title: "Navigos Group Talent Guide 2026",
    publisher: "Navigos Group",
    year: 2026,
    access: "source",
    href: "https://www.linkedin.com/posts/navigos-search_navigosgroup-navigossearch-recruitment-activity-7421381613973975040-9Ly9",
    detail: "Chỉ liên kết: báo cáo yêu cầu xin phép khi sao chép hoặc tái xuất bản.",
  },
  {
    id: "persol-2024",
    category: "Lương & thị trường",
    title: "Vietnam Salary Guide 2024",
    publisher: "PERSOLKELLY Vietnam",
    year: 2024,
    access: "source",
    href: "https://www.persolvietnam.com/salary-guides",
    detail: "Mở kho báo cáo chính thức; bản local ghi All Rights Reserved.",
  },
  {
    id: "persol-2025",
    category: "Lương & thị trường",
    title: "Vietnam Salary Guide 2025",
    publisher: "PERSOL Vietnam",
    year: 2025,
    access: "source",
    href: "https://www.persolvietnam.com/salary-guides",
    detail: "Mở kho báo cáo chính thức; bản local ghi All Rights Reserved.",
  },
  {
    id: "persol-2026",
    category: "Lương & thị trường",
    title: "Vietnam Salary Guide 2026",
    publisher: "PERSOL Vietnam",
    year: 2026,
    access: "source",
    href: "https://www.persolvietnam.com/salary-guides",
    detail: "Chỉ liên kết vì báo cáo cấm tái phân phối khi chưa có chấp thuận bằng văn bản.",
  },
];

export const publicSources = [
  {
    title: "YVSIT — Tổng hợp thread AMA bán dẫn tại Đài Loan",
    detail: "Nguồn cấp 3 (ý kiến cá nhân, bản tổng hợp thứ cấp) · dùng cho Phụ lục A, không dùng số liệu lương",
    url: "https://tyka.notion.site/T-ng-h-p-thread-YVSIT-H-c-t-p-ngh-nghi-p-b-n-d-n-t-i-i-Loan-AMA-4264582caf91819b8974e750ce89c9c7",
  },
  {
    title: "HUST — Phương án tuyển sinh 2027",
    detail: "Ba phương thức TSA / THPT / SAT; điểm cộng IELTS tối đa 0,5/30; 77 chương trình",
    url: "https://hust.edu.vn/vi/news/tin-tuc-su-kien/dai-hoc-bach-khoa-ha-noi-cong-bo-phuong-an-tuyen-sinh-dai-hoc-chinh-quy-nam-2027-656126.html",
  },
  {
    title: "HUST — Quy định Xét tuyển tài năng 2026",
    detail: "QĐ 3030 · công thức của mốc 81,83 (chỉ còn giá trị lịch sử)",
    url: "https://www.hust.edu.vn/uploads/sys/tuyen-sinh/2026_03/qui-dinh-ve-xttn-nam-2026-ky.pdf",
  },
  {
    title: "HUST — Quy chế đào tạo 2025",
    detail: "QĐ 5445 · điều kiện chuyển ngành và chương trình thứ hai",
    url: "https://ctt.hust.edu.vn/Upload/Nguy%E1%BB%85n%20Qu%E1%BB%91c%20%C4%90%E1%BA%A1t/files/DTDH_QDQC/Hoctap/QCDT_2025_5445_QD-DHBK.pdf",
  },
  {
    title: "HUST — Global ICT IT-E7",
    detail: "Trang chương trình và thông tin 3+2 Aizu",
    url: "https://soict.hust.edu.vn/en/global-ict-program-it-e7.html",
  },
  {
    title: "HUST — Cyber Security IT-E15",
    detail: "Trang chương trình chính thức",
    url: "https://soict.hust.edu.vn/en/it-e15.html",
  },
  {
    title: "NEU — EP03 / DSEB–EDA",
    detail: "Tổng quan chương trình phân tích dữ liệu kinh tế",
    url: "https://mfe.neu.edu.vn/dseb-tong-quan-ve-chuong-trinh",
  },
  {
    title: "NEU — EP06 Business Analytics",
    detail: "Thông tin chương trình chính thức",
    url: "https://aep.neu.edu.vn/en/train/phan-tich-kinh-doanh",
  },
  {
    title: "FTU — Phương thức tuyển sinh",
    detail: "Phạm vi áp dụng tuyến SAT + chứng chỉ ngoại ngữ",
    url: "https://thongtintuyensinh.ftu.edu.vn/admissions-methods",
  },
  {
    title: "ITviec — Vietnam IT Salary Report 2025–2026",
    detail: "Ảnh chụp thị trường hiện tại; không dùng để dự báo lương cá nhân dài hạn",
    url: "https://itviec.com/report/vietnam-it-salary-and-recruitment-market",
  },
] as const;

export const caveats = [
  "HUST 2027 bỏ xét tuyển tài năng; công thức quy đổi SAT và ngưỡng điểm chưa công bố, nên vị thế từng mã HUST năm 2027 là KHÔNG XÁC MINH ĐƯỢC.",
  "Mốc 81,83 và các biên diện 1.2 chỉ mô tả mùa tuyển sinh 2026; chúng không phải phân vùng 2027.",
  "Đề án NEU 2027 (dự kiến tháng 12/2026) và phương án FTU 2027 chưa có; số liệu NEU/FTU là mốc 2026.",
  "Giới hạn điểm cộng 0,5/30 và tối đa 3 phương thức mỗi chương trình (Thông tư 95/2026) mới được đối chiếu qua báo chí, chưa đọc văn bản gốc.",
  "Điểm fit là rubric phân tích. Chênh 2–4 điểm nằm trong vùng nhiễu, không phải khác biệt đo lường chính xác.",
  "Likely không có nghĩa là chắc đỗ; FTU vẫn KXĐ vì thiếu điểm riêng tuyến SAT theo chương trình.",
  "Một nguồn khảo sát đãi ngộ mật đã bị loại hoàn toàn khỏi đầu ra công khai.",
  "Phụ lục bán dẫn dựa trên ý kiến cá nhân trong một thread cộng đồng (qua bản tổng hợp thứ cấp); không dùng các con số lương trong thread.",
];
