/** The four products shown on 3D devices at the top of the home page. */
export interface ShowcaseItem {
  id: string;
  name: string;
  /** Two lines of the headline; the second one is set in the accent colour. */
  title: [string, string];
  text: string;
  figures: { value: string; label: string }[];
  note: string;
  /** The part of the note that phones keep, where the rest is left out. */
  warning?: string;
  deck: string;
  source?: string;
  /** Clips or pictures: laptop then phone, or middle, left and right phone. */
  screens: string[];
  /** How iOS looks around the app: colour of its status bar, and fixes. */
  phone: {
    ink: "light" | "dark";
    black?: boolean;
    statusBar?: boolean;
    recording?: boolean;
  };
  /** Picture used where the 3D stage does not run. */
  still: string;
}

const github = "https://github.com/nguyenkhang310";
const clips = "/media/show";

export const showcase: ShowcaseItem[] = [
  {
    id: "sellerpilot",
    name: "SellerPilot",
    title: ["SellerPilot", "trợ lý cho chủ shop"],
    text: "Hỏi doanh thu, tìm hàng sắp hết, soạn bài đăng bán bằng chữ hoặc giọng nói. AI muốn thay đổi gì cũng phải chờ chủ shop bấm xác nhận.",
    figures: [
      { value: "5.843", label: "sản phẩm mô phỏng" },
      { value: "1.500", label: "đơn hàng mô phỏng" },
    ],
    note: "Chạy trên cửa hàng mô phỏng, chưa nối API của sàn.",
    deck: "https://sellerpilot-shipcode.vercel.app/",
    source: `${github}/shipcode-sellerpilot`,
    screens: [
      `${clips}/sellerpilot-tro-ly.webp`,
      `${clips}/sellerpilot-quan-ly.webp`,
      `${clips}/sellerpilot-dang-ban.webp`,
    ],
    phone: { ink: "light", black: true },
    still: "/projects/sellerpilot.jpg",
  },
  {
    id: "sentinal",
    name: "SENTINAL",
    title: ["SENTINAL", "nhận biết lừa đảo"],
    text: "Kiểm tra tin nhắn, ảnh, liên kết, mã QR, tin tuyển dụng và giọng nói giả mạo trước khi bạn quyết định tin hay làm theo.",
    figures: [
      { value: "Giải Ba", label: "Hackathon HCM-UTE 2026" },
      { value: "Web + App", label: "React và Expo" },
    ],
    note: "Dự án nhóm. Kết quả là cảnh báo, không thay cho xác minh chính thức.",
    warning: "Kết quả chỉ là cảnh báo.",
    deck: "https://sentinal-shipcode.vercel.app/",
    source: `${github}/hackathon-ute-2026`,
    screens: [`${clips}/sentinal-web.mp4`, `${clips}/sentinal-app.mp4`],
    phone: { ink: "dark", statusBar: true },
    still: "/projects/sentinal.jpg",
  },
  {
    id: "seamnest",
    name: "SeamNest",
    title: ["SeamNest", "xếp rập, cắt vải"],
    text: "Xếp rập kín khổ vải, chia bàn cắt và theo dõi tổ cắt trên web lẫn điện thoại, kèm mô phỏng bàn cắt 3D.",
    figures: [
      { value: "89,50%", label: "vải được dùng, trung bình 33 lượt đo" },
      { value: "Giải Ba", label: "IT Hackathon 2026" },
    ],
    note: "Dự án nhóm, dự thi tại Trường Đại học Quốc tế, ĐHQG-HCM.",
    deck: "https://seamnest-shipcode.vercel.app/",
    source: `${github}/FinalHackathonIU`,
    screens: [`${clips}/seamnest-web.mp4`, `${clips}/seamnest-app.mp4`],
    phone: { ink: "dark" },
    still: "/projects/seamnest.jpg",
  },
  {
    id: "smartlens",
    name: "SmartLens",
    title: ["SmartLens", "soát tờ khai bằng ảnh"],
    text: "Chụp tờ khai hành chính, máy đọc chữ, đối chiếu với văn bản rồi chỉ ra chỗ cần sửa trước khi bạn đi nộp.",
    figures: [
      { value: "135/143", label: "lỗi cài sẵn tìm ra, trên 80 tờ mô phỏng" },
      { value: "101", label: "quy tắc, đang chờ chuyên gia duyệt" },
    ],
    note: "Bản dự thi VNPT AI Hackathon, dùng để tham khảo, không phải trang của cơ quan nhà nước.",
    warning: "Bản dự thi, không phải trang nhà nước.",
    deck: "https://smartlens-gioi-thieu.vercel.app/",
    screens: [`${clips}/smartlens-web.mp4`, `${clips}/smartlens-app.mp4`],
    phone: { ink: "dark" },
    still: "/projects/smartlens.webp",
  },
];
