# ShipCode Studio

Website tiếng Việt của ShipCode, dùng React, TypeScript và Vite.

## Chạy tại máy

```sh
npm ci
npm run dev
```

Vite dùng cổng 8080. Kiểm tra trước khi triển khai:

```sh
npx tsc --noEmit -p tsconfig.app.json
npm run test
npm run build
```

## Chỉnh nội dung

- `src/lib/studio.ts`: dịch vụ, chi phí, FAQ, giải thưởng, chứng chỉ của Founder và các số liệu dự án (`projectFigures`).
- `src/lib/projects.ts`: 20 dự án có mã nguồn công khai, công nghệ, ảnh, kết quả (`result`) và trạng thái fork. Dự án nằm ở tài khoản khác khai báo thêm `owner`.
- `src/data/github-repositories.json`: snapshot metadata GitHub dùng để đối chiếu danh sách.
- `src/lib/news.ts`, `src/pages/BlogPage.tsx`: Góc chia sẻ, lấy tin qua RSS2JSON, khử trùng lặp, xử lý lỗi từng nguồn.
- `src/lib/useActiveSection.ts`: đánh dấu mục đang xem trên menu theo vị trí cuộn.

## Trang chủ: các cảnh cuộn

Mỗi cảnh là một khối cao, bên trong có khung `.cine-pin` dính vào màn hình; component đổi vị trí cuộn thành chuyển động.

| Thứ tự | Component | Khi cuộn |
| --- | --- | --- |
| 1 | `HeroScene.tsx` | Video toàn màn hình lùi dần, hiện ra là màn hình laptop |
| 2 | `Statement.tsx` | Đoạn văn sáng lên từng chữ |
| 3 | `ProjectTheatre.tsx` | Bảy dự án lần lượt lên màn chiếu, ánh sáng nền đổi theo ảnh |
| 4 | `FigureFlight.tsx` | Số liệu bay từ xa lại gần rồi vượt qua người xem |
| 5 | `ServiceReel.tsx` | Thẻ dịch vụ chạy ngang; điện thoại thì vuốt ngang |
| 6 | `PricingOptions.tsx` | Ba thẻ giá trồi lên lệch nhịp, dùng chung với `/bang-gia` |
| 7 | `FounderScene.tsx` | Hai nửa tên khép lại sau chân dung, rồi tới giải thưởng |
| 8 | `FinaleScene.tsx` | Dấu chấm của "shipcode." nở thành màn hình liên hệ |

- `src/components/studio/scene.ts`: điều kiện bật cảnh ghim, `dwell` (giữ mỗi mục đứng yên một nhịp) và `useScrub`.
- Dùng `useScrub` thay cho `useTransform(progress, [..], [..])`. Dạng mảng khiến framer-motion chuyển opacity sang hoạt ảnh cuộn gốc của trình duyệt, và phần tử hiện lại sai khi dải không phủ từ 0 đến 1.
- `Motion.tsx`: `Reveal` chạy một lần khi vào màn hình, `Rise` và `SceneTitle` bám theo vị trí cuộn.
- Người dùng chọn giảm chuyển động, hoặc màn hình thấp hơn 540px, sẽ thấy bố cục thường, không ghim, đủ nội dung.
- `src/cinematic.css`: giao diện trang chủ, header, footer và phần chung của trang con; nạp sau cùng.
- `SmoothScroll.tsx`: cuộn quán tính Lenis trên máy tính, khóa khi mở menu hoặc hộp thoại. Màn hình cảm ứng dùng cuộn gốc.
- `TikTok.tsx`: hai video đã ghim, nhúng bằng trình phát chính thức.

## Tài nguyên

Video gốc trong thư mục gốc được giữ nguyên. Các bản dùng trên web, đã tối ưu H.264 và hỗ trợ phát nhanh, nằm trong `public/media/`. Các bản `*-hero.mp4` là đoạn giới thiệu chất lượng cao dùng làm nền; bản đầy đủ dùng trong phần dự án.

Ảnh Founder giữ màu gốc từ avatar GitHub của Nguyên Khang. Ảnh Smart Fridge và nhận diện biển số lấy từ repository tương ứng. Dữ liệu dự án được chọn và kiểm tra từ tài khoản `github.com/nguyenkhang310`, không gọi GitHub API trong lúc người dùng mở website.

Thông tin học tập HCMUTE được ghi theo yêu cầu của Founder. SellerPilot là dự án mô phỏng; giới hạn này được nêu trong phần chi tiết dự án.

## Form liên hệ

Form giữ tích hợp Web3Forms có sẵn, kiểm tra dữ liệu, chống gửi trùng và giữ nội dung khi lỗi mạng. Có thể cấu hình khóa công khai riêng trong `.env.local`:

```env
VITE_WEB3FORMS_ACCESS_KEY=your_public_access_key
```

Trong kiểm tra giao diện, yêu cầu gửi form được mô phỏng, không gửi thông tin thử nghiệm đến hộp thư thật.

TikTok là dịch vụ bên ngoài: quyền riêng tư của video, mạng và chính sách trình duyệt có thể ảnh hưởng việc phát. Website chỉ hiển thị trình phát sau tín hiệu sẵn sàng hợp lệ từ đúng iframe TikTok, tránh để khung lỗi của bên thứ ba xuất hiện trên giao diện.

Năm ảnh bìa được tạo bằng công cụ image_gen tích hợp, lưu trong `public/projects/*-cover.webp`. Bộ prompt và nguồn ảnh ở `docs/project-image-prompts.md`; tên cuộc thi và phạm vi xác minh thông tin Founder ở `docs/founder-sources.md`.

Video `1K04P7M1F_6MDU2G.mov` dùng cho dự án HCMUTE.SHIPCODE trong `ProjectTheatre.tsx`. Bản web `ai-challenge-demo.mp4` giữ nguyên luồng hình H.264 1392×720 của file gốc, bỏ âm thanh và tối ưu phát nhanh.

Video R Shiny `6B3B9565-5F62-48A5-9193-9CF39112D5B6.mov` có bản giới thiệu 8 giây Full HD (`property-outro.mp4`) ở **cuối vòng video nền mở đầu**, sau SellerPilot và Climate Lab. Bản đầy đủ (`property-demo.mp4`) mở trong chi tiết repository bất động sản. Phần Founder không chứa video.

Góc chia sẻ giữ API RSS2JSON công khai có sẵn, không cần khóa API mới. Nội dung dẫn tới báo gốc, không sử dụng bài tĩnh thay cho nguồn tin. Nếu một nguồn gián đoạn, các nguồn khác vẫn hiển thị; khi tất cả nguồn lỗi, có nút thử lại và liên kết trực tiếp tới sáu báo.

Ảnh và video của SeamNest, ShipCODE SENTINAL, TTS Studio, DBSCAN, Take Ownership và sơ đồ UIT lấy từ repository tương ứng. Ảnh CardioPredict chụp từ bản chạy công khai. Hai video demo đã bỏ âm thanh và nén lại.

Mobile: `src/mobile.css` chứa bố cục gọn cho trang con trên điện thoại; `BrandMark.tsx` dùng logo theo mật độ điểm ảnh; `use-media-query.ts` chọn video mobile ngay từ lần render đầu. Phạm vi thay đổi, số liệu tài nguyên và cách kiểm tra ở `docs/mobile-optimization.md`.
