export type School = "HUST" | "NEU" | "FTU";

export const profileFacts = [
  { value: "1500", label: "SAT · Math 800" },
  { value: "8.0", label: "IELTS tổng" },
  { value: "81,83", label: "XTTN HUST · công thức 2026" },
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

export type DecisionProgram = {
  code: string;
  name: string;
  school: School;
  composite: number;
  feasibility: string;
  verdict: string;
  notes: string[];
  scores: Record<Criterion, number>;
};

export const decisionPrograms: DecisionProgram[] = [
  {
    code: "IT-E7",
    name: "Global ICT · AI & Big Data / AIoT",
    school: "HUST",
    composite: 75.2,
    feasibility: "Stretch · biên +0,01 so với 2025",
    verdict: "Điểm fit tổng hợp cao nhất và cửa quốc tế mạnh, nhưng nằm đúng mép tham chiếu tuyển sinh.",
    notes: ["100% tiếng Anh", "Hướng phần mềm / AI quốc tế", "Nguyện vọng với, không phải neo an toàn"],
    scores: { "Thu nhập dài hạn": 82, "Ổn định nghề nghiệp": 68, "Phù hợp sở thích": 68, "Quốc tế · FDI": 90, "Work-life balance": 68 },
  },
  {
    code: "IT-E15",
    name: "An toàn không gian số",
    school: "HUST",
    composite: 71.6,
    feasibility: "Stretch · biên −0,49",
    verdict: "Khớp tò mò chủ động về cyber, nhưng SOC/on-call là cờ đỏ cần kiểm chứng trước khi khóa lựa chọn.",
    notes: ["Phù hợp sở thích cao", "Cửa fresher hẹp", "Rủi ro on-call 24/7"],
    scores: { "Thu nhập dài hạn": 72, "Ổn định nghề nghiệp": 74, "Phù hợp sở thích": 78, "Quốc tế · FDI": 82, "Work-life balance": 52 },
  },
  {
    code: "ET-E4",
    name: "Kỹ thuật Điện tử–Viễn thông tiên tiến",
    school: "HUST",
    composite: 69.2,
    feasibility: "Likely · biên +8,95",
    verdict: "Phương án “fit cao + khả thi” tốt nhất để kiểm chứng điện tử–nhúng trong môi trường quốc tế.",
    notes: ["100% tiếng Anh", "Lõi mạch tương đối mềm", "Đầu ra IC / nhúng / phần mềm"],
    scores: { "Thu nhập dài hạn": 72, "Ổn định nghề nghiệp": 74, "Phù hợp sở thích": 58, "Quốc tế · FDI": 80, "Work-life balance": 62 },
  },
  {
    code: "EP03",
    name: "Phân tích dữ liệu kinh tế · EDA",
    school: "NEU",
    composite: 68,
    feasibility: "Likely · SAT 28,125 cao hơn mốc 2025 khoảng +1,35",
    verdict: "Đối trọng ngoài HUST mạnh nhất: tiếng Anh, business context và data/analytics, nhưng ít chiều sâu kỹ thuật hơn.",
    notes: ["Đối trọng ngoài HUST", "Nền phân tích dữ liệu", "Cần kiểm tra mức hứng thú business"],
    scores: { "Thu nhập dài hạn": 70, "Ổn định nghề nghiệp": 65, "Phù hợp sở thích": 52, "Quốc tế · FDI": 78, "Work-life balance": 75 },
  },
  {
    code: "ET1",
    name: "Kỹ thuật Điện tử–Viễn thông chuẩn",
    school: "HUST",
    composite: 67.6,
    feasibility: "Likely · biên +5,74",
    verdict: "Nền kỹ thuật chắc và linh hoạt cho nhúng, vi mạch hoặc đa phương tiện; phù hợp làm neo thực dụng.",
    notes: ["Nguồn chương trình cấp 1", "Embedded / firmware", "Neo kỹ thuật"],
    scores: { "Thu nhập dài hạn": 72, "Ổn định nghề nghiệp": 76, "Phù hợp sở thích": 62, "Quốc tế · FDI": 66, "Work-life balance": 62 },
  },
  {
    code: "MI1",
    name: "Toán–Tin",
    school: "HUST",
    composite: 67,
    feasibility: "Likely · biên +7,41",
    verdict: "Neo phòng thủ linh hoạt với WLB cao nhất trong nhóm đầu; né mạch nhưng vẫn giữ cửa data, software và nghiên cứu.",
    notes: ["WLB 78", "Linh hoạt học thuật", "Cần hợp toán trừu tượng"],
    scores: { "Thu nhập dài hạn": 70, "Ổn định nghề nghiệp": 66, "Phù hợp sở thích": 55, "Quốc tế · FDI": 66, "Work-life balance": 78 },
  },
  {
    code: "i-Hons",
    name: "Kinh doanh quốc tế & Phân tích dữ liệu kinh doanh",
    school: "FTU",
    composite: 65,
    feasibility: "KXĐ · không có điểm chuẩn riêng tuyến SAT",
    verdict: "Quốc tế tốt nhưng lệch hồ sơ kỹ thuật; điều kiện và chi phí cơ hội bằng UQ cần xác minh riêng.",
    notes: ["Feasibility KXĐ", "Business analytics", "Không mặc định có bằng UQ"],
    scores: { "Thu nhập dài hạn": 65, "Ổn định nghề nghiệp": 60, "Phù hợp sở thích": 48, "Quốc tế · FDI": 82, "Work-life balance": 70 },
  },
  {
    code: "EP06",
    name: "Phân tích kinh doanh · BA 2+2 CSUSB",
    school: "NEU",
    composite: 63,
    feasibility: "Likely · biên +0,63",
    verdict: "Cửa quốc tế rõ nhưng BA nặng stakeholder và học phí giai đoạn chuyển tiếp có thể vượt trần gia đình.",
    notes: ["2+2 đã xác minh", "Business analyst / product", "Kiểm tra chi phí chuyển tiếp"],
    scores: { "Thu nhập dài hạn": 60, "Ổn định nghề nghiệp": 60, "Phù hợp sở thích": 45, "Quốc tế · FDI": 85, "Work-life balance": 65 },
  },
  {
    code: "G-LOGSI",
    name: "Logistics toàn cầu & Đổi mới chuỗi cung ứng",
    school: "FTU",
    composite: 60.8,
    feasibility: "KXĐ · không có điểm chuẩn riêng tuyến SAT",
    verdict: "Thị trường có nhu cầu thật nhưng mini-project logistics cho tín hiệu không phù hợp với hồ sơ hiện tại.",
    notes: ["Feasibility KXĐ", "SCM / operations", "Tín hiệu sở thích thấp"],
    scores: { "Thu nhập dài hạn": 58, "Ổn định nghề nghiệp": 68, "Phù hợp sở thích": 38, "Quốc tế · FDI": 78, "Work-life balance": 62 },
  },
  {
    code: "MIS",
    name: "Hệ thống thông tin quản lý",
    school: "NEU",
    composite: 59.8,
    feasibility: "Likely · biên +0,63",
    verdict: "Phương án BA/PO hệ thống có WLB khá, nhưng không tận dụng tối đa thiên hướng kỹ thuật sâu.",
    notes: ["BA / PO hệ thống", "WLB khá", "Fit kỹ thuật trung bình"],
    scores: { "Thu nhập dài hạn": 60, "Ổn định nghề nghiệp": 65, "Phù hợp sở thích": 50, "Quốc tế · FDI": 52, "Work-life balance": 72 },
  },
  {
    code: "KTĐN-CLC",
    name: "Kinh tế đối ngoại chất lượng cao",
    school: "FTU",
    composite: 59.8,
    feasibility: "Target / Likely theo mức chung 27,5",
    verdict: "Quốc tế mạnh nhưng là lựa chọn kinh doanh thuần, lệch nhất với trục kỹ thuật và sản phẩm hữu hình.",
    notes: ["International trade", "Quốc tế 80", "Fit sở thích 35"],
    scores: { "Thu nhập dài hạn": 58, "Ổn định nghề nghiệp": 58, "Phù hợp sở thích": 35, "Quốc tế · FDI": 80, "Work-life balance": 68 },
  },
  {
    code: "MS2",
    name: "Vi điện tử & Công nghệ nano",
    school: "HUST",
    composite: 58.6,
    feasibility: "Target trong mô hình HUST · biên +4,63",
    verdict: "Tên ngành hấp dẫn theo xu hướng bán dẫn nhưng fit hiện tại thấp vì mạch/vật lý và WLB; không nên chọn theo hype.",
    notes: ["Phân vùng chuyên biệt: Target", "Khung chương trình KXĐ", "Cờ đỏ fit / WLB"],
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

export const admissionZones = [
  {
    id: "stretch",
    label: "Stretch",
    description: "Biên khoảng ≤ 0",
    color: "#d63c76",
    items: [
      { code: "IT2", cutoff: 84.64, margin: -2.81, composite: 73.4 },
      { code: "IT-E15", cutoff: 82.32, margin: -0.49, composite: 71.6 },
      { code: "IT-E7", cutoff: 81.82, margin: 0.01, composite: 75.2 },
    ],
  },
  {
    id: "target",
    label: "Target",
    description: "Biên khoảng +3 đến +5",
    color: "#a35d00",
    items: [
      { code: "EE2", cutoff: 78.83, margin: 3.0, composite: 60.0 },
      { code: "MS2", cutoff: 77.2, margin: 4.63, composite: 58.6 },
    ],
  },
  {
    id: "likely",
    label: "Likely",
    description: "Biên khoảng ≥ +5,5",
    color: "#137a4e",
    items: [
      { code: "ET1", cutoff: 76.09, margin: 5.74, composite: 67.6 },
      { code: "ME1", cutoff: 75.04, margin: 6.79, composite: 61.2 },
      { code: "MI1", cutoff: 74.42, margin: 7.41, composite: 67.0 },
      { code: "MI2", cutoff: 73.93, margin: 7.9, composite: 60.6 },
      { code: "ET-E4", cutoff: 72.88, margin: 8.95, composite: 69.2 },
      { code: "EE1", cutoff: 72.88, margin: 8.95, composite: 53.4 },
      { code: "EE-E18", cutoff: 65.71, margin: 16.12, composite: 52.2 },
      { code: "ET-E5", cutoff: 58.62, margin: 23.21, composite: 62.8 },
    ],
  },
] as const;

export const recommendedPreferenceList = ["IT-E7", "IT-E15", "ET-E4", "ET1", "MI1"];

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

export const publicSources = [
  {
    title: "HUST — Quy định Xét tuyển tài năng 2026",
    detail: "QĐ 3030 · công thức dùng để tính mốc 81,83",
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
  "Công thức và đề án tuyển sinh 2027 chưa được công bố; mọi vị thế hiện tại là proxy 2025–2026.",
  "81,83 dùng công thức 2026 nhưng điểm chuẩn so sánh là 2025; hai thang không hoàn toàn đồng nhất.",
  "Điểm fit là rubric phân tích. Chênh 2–4 điểm nằm trong vùng nhiễu, không phải khác biệt đo lường chính xác.",
  "Likely không có nghĩa là chắc đỗ; FTU vẫn KXĐ vì thiếu điểm riêng tuyến SAT theo chương trình.",
  "Một nguồn khảo sát đãi ngộ mật đã bị loại hoàn toàn khỏi đầu ra công khai.",
];
