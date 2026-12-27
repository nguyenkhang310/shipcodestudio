/** Content of the Founder's two CVs (AI Engineer and Data Engineering, 2026). */
export const profile = {
  name: ["Bùi Nguyễn", "Nguyên Khang"] as [string, string],
  intro:
    "Founder ShipCODE, sinh viên năm ba ngành Kỹ thuật dữ liệu. Làm AI ứng dụng, dữ liệu và phần mềm: truy hồi văn bản, tinh chỉnh mô hình, tích hợp mô hình ngôn ngữ lớn, web và ứng dụng di động.",
  /** Phones show this instead of the intro. */
  brief: "Founder ShipCODE, sinh viên năm ba ngành Kỹ thuật dữ liệu.",
  portrait: "/projects/founder.png",
  github: "https://github.com/nguyenkhang310",
  linkedin: "https://www.linkedin.com/in/nguyenkhang310/",
  education: [
    {
      label: "Trường",
      value: "Đại học Công nghệ Kỹ thuật TP.HCM (HCMUTE)",
    },
    { label: "Ngành", value: "Kỹ thuật dữ liệu (Kỹ sư)" },
    { label: "Thời gian", value: "09/2024 - 2028 (dự kiến)" },
    { label: "GPA", value: "3,3 / 4,0" },
  ],
};

export interface Award {
  rank: string;
  title: string;
  detail: string;
  href?: string;
  /** Height on the podium, from 0 to 1. Left out when there was no ranking. */
  height?: number;
}

export const awards: Award[] = [
  {
    rank: "Nhất",
    title: "UTE SV-Startup 2026",
    detail: "Giải Nhất, bảng Công nghiệp và Công nghệ.",
    height: 1,
  },
  {
    rank: "Nhì",
    title: "AWS Take Ownership Build Challenge 2026",
    detail: "Giải Nhì. Dựng cửa hàng trực tuyến trong 90 phút.",
    href: "https://github.com/nguyenkhang310/take-ownership",
    height: 0.76,
  },
  {
    rank: "Ba",
    title: "Hackathon HCM-UTE 2026",
    detail: "Giải Ba với ShipCODE SENTINAL.",
    href: "https://github.com/nguyenkhang310/hackathon-ute-2026",
    height: 0.56,
  },
  {
    rank: "Ba",
    title: "IT Hackathon 2026",
    detail: "Giải Ba với SeamNest, Trường Đại học Quốc tế, ĐHQG-HCM.",
    href: "https://github.com/nguyenkhang310/FinalHackathonIU",
    height: 0.56,
  },
  {
    rank: "Top 10",
    title: "UIT Data Science Challenge 2026",
    detail: "Bảng LegalQA, hỏi đáp pháp luật tiếng Việt.",
    href: "https://github.com/solvarhuynh/UIT-Data-Science-Challenge-2026",
    height: 0.42,
  },
  {
    rank: "Dự thi",
    title: "AI Challenge TP.HCM 2026",
    detail: "Tìm kiếm và truy xuất khoảnh khắc trong video.",
    href: "https://aichallenge.hochiminhcity.gov.vn/",
  },
];

/** One measured value, or the same measure before and after the work. */
export interface Measure {
  label: string;
  value: string;
  /** Length of the bar, from 0 to 1. Left out for plain counts. */
  share?: number;
  before?: { value: string; share: number };
}

export interface CvProject {
  id: string;
  name: string;
  role: string;
  context: string;
  work: string[];
  measures: Measure[];
  note?: string;
  stack: string[];
  source: string;
  demo?: string;
}

const github = "https://github.com/nguyenkhang310";

export const cvProjects: CvProject[] = [
  {
    id: "legal",
    name: "Hỏi đáp pháp luật tiếng Việt",
    role: "Xếp hạng lại, đánh giá và vận hành",
    context: "UIT Data Science Challenge 2026, đội năm người",
    work: [
      "Viết mô-đun xếp hạng lại cross-encoder cho tìm kiếm kết hợp FAISS và BM25, trên 8.532 văn bản luật chia thành 1,27 triệu đoạn.",
      "Viết phần đo Recall@K, MRR, ROUGE-L, METEOR và bước kiểm tra trước khi nộp bài; mở rộng phần tách cấu trúc điều luật.",
    ],
    measures: [
      { label: "Điểm LegalIR của đội", value: "0,954", share: 0.954 },
      { label: "Điểm LegalQA của đội, Top 10", value: "0,652", share: 0.652 },
    ],
    stack: ["FAISS", "BM25", "Cross-encoder", "PyTorch"],
    source: "https://github.com/solvarhuynh/UIT-Data-Science-Challenge-2026",
  },
  {
    id: "sentinal",
    name: "ShipCODE SENTINAL",
    role: "Tinh chỉnh mô hình giọng nói, web, app và tích hợp AI",
    context: "Hackathon HCM-UTE 2026, giải Ba",
    work: [
      "Tinh chỉnh lớp phân loại của Wav2Vec2 trên GPU Modal để nhận biết giọng nói tiếng Việt giả mạo.",
      "Rà 50.000 mẫu giọng VSASV: tìm ra 4.276 đoạn ngoài giới hạn độ dài và 301 bản trùng. Nối Gemini vào web React và app Expo.",
    ],
    measures: [
      {
        label: "ROC-AUC",
        value: "0,759",
        share: 0.759,
        before: { value: "0,230", share: 0.23 },
      },
      {
        label: "EER, càng thấp càng tốt",
        value: "30,5%",
        share: 0.305,
        before: { value: "70,0%", share: 0.7 },
      },
    ],
    note: "Đo trên 1.200 mẫu phát triển, hai lớp cân bằng.",
    stack: ["Wav2Vec2", "Modal", "Gemini", "React", "Expo"],
    source: `${github}/hackathon-ute-2026`,
  },
  {
    id: "property",
    name: "Phân tích giá nhà TP.HCM",
    role: "Đường ống dữ liệu, mô hình giá và app Shiny",
    context: "Dự án nhóm",
    work: [
      "Dựng đường ống R 13 bước, gom tin từ sáu trang bất động sản về một bảng 27 cột, giữ bản dữ liệu tốt gần nhất khi thu thập lỗi.",
      "Huấn luyện mô hình giá trên 14.566 tin bán và 14.760 tin cho thuê, chạy bằng app Shiny đóng gói Docker.",
    ],
    measures: [
      {
        label: "R² giá bán, XGBoost so với hồi quy tuyến tính",
        value: "0,760",
        share: 0.76,
        before: { value: "0,659", share: 0.659 },
      },
    ],
    note: "Đo trên 2.914 tin kiểm tra.",
    stack: ["R", "XGBoost", "Shiny", "Docker"],
    source: `${github}/phantichnhadathcm`,
  },
  {
    id: "climate",
    name: "Climate Lab",
    role: "Tích hợp dữ liệu, mô hình và dashboard",
    context: "Dự án nhóm",
    work: [
      "Ghép dữ liệu NASA, FAOSTAT, Our World in Data và EDGAR thành 39.643 dòng theo quốc gia và năm, kiểm tra phép nối bằng SQLite 8 bảng, 2 view.",
      "Mô hình hóa nhiệt độ theo CO₂ tích lũy; làm dashboard Dash bảy trang, có kịch bản phát thải đến 2050.",
    ],
    measures: [
      { label: "R² trên giai đoạn 2015-2024", value: "0,823", share: 0.823 },
      { label: "Sai số tuyệt đối trung bình", value: "0,031°C" },
    ],
    note: "Giai đoạn 2015-2024 không dùng để huấn luyện.",
    stack: ["Python", "pandas", "SQLite", "Plotly Dash"],
    source: `${github}/climate-lab`,
    demo: "https://climatelab-shipcode.vercel.app/",
  },
  {
    id: "sellerpilot",
    name: "SellerPilot",
    role: "Tích hợp mô hình ngôn ngữ, app và backend",
    context: "Dự án nhóm",
    work: [
      "Đưa Gemini vào app React Native và FastAPI: hỏi đáp số liệu của shop, soạn bài đăng từ ảnh, nói chuyện trực tiếp.",
      "Kiểm tra đầu ra có cấu trúc của mô hình, bắt chủ shop xác nhận trước khi áp dụng thay đổi, chặn yêu cầu trùng và lưu nhật ký.",
    ],
    measures: [
      { label: "sản phẩm trong cửa hàng mô phỏng", value: "5.843" },
      { label: "đơn hàng mô phỏng", value: "1.500" },
    ],
    stack: ["React Native", "FastAPI", "Gemini"],
    source: `${github}/shipcode-sellerpilot`,
  },
  {
    id: "tts",
    name: "TTS Studio",
    role: "Web, app, AI giọng nói và triển khai AWS",
    context: "Đồ án nhóm môn Điện toán đám mây",
    work: [
      "Làm web React và app Expo cho hệ thống không máy chủ trên AWS; nối Gemini để đọc văn bản, nhận dạng chữ trong tài liệu và dịch.",
      "Đưa trạm chuyển tiếp Gemini Live lên EC2 sau CloudFront, phiên dịch trực tiếp qua WebSocket.",
    ],
    measures: [
      { label: "dịch vụ AWS: CloudFront, API Gateway, Lambda, S3, DynamoDB, EC2", value: "6" },
    ],
    stack: ["AWS Lambda", "DynamoDB", "React", "Expo"],
    source: `${github}/aws-multilingual-tts`,
  },
];

export const skills = [
  {
    name: "Lập trình & dữ liệu",
    items: [
      "Python",
      "SQL",
      "R",
      "TypeScript",
      "C++",
      "pandas",
      "thu thập và kiểm tra dữ liệu",
    ],
  },
  {
    name: "Học máy",
    items: [
      "PyTorch",
      "Hugging Face Transformers",
      "scikit-learn",
      "XGBoost",
      "đánh giá mô hình",
    ],
  },
  {
    name: "LLM & truy hồi",
    items: [
      "Gemini API",
      "RAG",
      "FAISS",
      "BM25",
      "xếp hạng lại bằng cross-encoder",
    ],
  },
  {
    name: "Ứng dụng & trực quan",
    items: [
      "React",
      "React Native (Expo)",
      "FastAPI",
      "Flask",
      "Plotly Dash",
      "R Shiny",
    ],
  },
  {
    name: "Công cụ & hạ tầng",
    items: [
      "Git",
      "Docker",
      "SQLite",
      "PostgreSQL",
      "Modal",
      "Vercel",
      "AWS (S3, CloudFront, API Gateway, EC2)",
    ],
  },
];

export const certificates = [
  "Data Engineering",
  "Cloud Web Application Builder",
  "Microservices and CI/CD Pipeline Builder",
  "Cloud Foundations",
  "Cloud Developing",
];
