# ShipCODE Studio

Website tiếng Việt của ShipCODE, dùng React, TypeScript và Vite.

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

- `src/lib/showcase.ts`: bốn sản phẩm chiếu trên thiết bị 3D ở đầu trang: tên, mô tả, số liệu, link slide, video màn hình.
- `src/lib/cv.ts`: phần Founder theo CV: học vấn, giải thưởng, sáu dự án kèm số đo, kỹ năng, chứng chỉ.
- `src/lib/studio.ts`: dịch vụ, bốn bước làm việc, chi phí, FAQ.
- `src/lib/projects.ts`: 20 dự án có mã nguồn công khai, công nghệ, ảnh, kết quả (`result`) và trạng thái fork. Dự án nằm ở tài khoản khác khai báo thêm `owner`.
- `src/data/github-repositories.json`: snapshot metadata GitHub dùng để đối chiếu danh sách.
- `src/lib/news.ts`, `src/pages/BlogPage.tsx`: Góc chia sẻ, lấy tin qua RSS2JSON, khử trùng lặp, xử lý lỗi từng nguồn.
- `src/lib/useActiveSection.ts`: đánh dấu mục đang xem trên menu theo vị trí cuộn.

## Trang chủ: các cảnh cuộn

Trang mở bằng một sân khấu three.js dính vào màn hình, sau đó là các cảnh cuộn dựng bằng CSS 3D và framer-motion.

| Thứ tự | Component | Khi cuộn |
| --- | --- | --- |
| 1 | `show/ShowScene.tsx` | Logo ShipCODE gốc dựng nổi trên mặt biển, tách lớp khi cuộn |
| 2 | `show/ShowScene.tsx` | Tàu container chạy qua bốn bước: yêu cầu, thiết kế, lập trình, bàn giao |
| 3 | `show/ShowScene.tsx` | SellerPilot, SENTINAL, SeamNest, SmartLens chiếu trên iPhone và laptop 3D |
| 4 | `ProjectWall.tsx`, `ProjectExplorer.tsx` | Tường ảnh 18 dự án nghiêng theo cuộn, rồi danh mục đủ 20 dự án |
| 5 | `TikTok.tsx` | Hai video đã ghim, phát trong hai iPhone |
| 6 | `ServiceContainers.tsx` | Mỗi dịch vụ là một container |
| 7 | `PricingOptions.tsx` | Ba gói giá, dùng chung với `/bang-gia` |
| 8 | `FounderScene.tsx` | CV của Nguyên Khang: học vấn, bục giải thưởng, dự án, kỹ năng, chứng chỉ |
| 9 | `FinaleScene.tsx` | Logo ghép lại và lời mời liên hệ |

### Sân khấu 3D (`src/components/show/`)

- `timeline.ts`: độ dài từng nhịp, tính bằng số màn hình cuộn. Đổi thứ tự hay tốc độ ở đây.
- `stage.ts`: máy quay, ánh sáng, chuyển cảnh. Tải riêng bằng `import("./stage")`, chỉ vẽ khi cảnh đang hiện.
- `Hero.tsx`: màn hình đầu. `src/opening.tsx` và `vite.opening.ts` ghi sẵn phần này vào `index.html` lúc build, nên logo và tiêu đề hiện trước khi script chạy; `src/lib/takeOver.ts` nối tiếp hiệu ứng khi React thay vào.
- `logo.ts`, `LogoLayers.tsx`: logo cắt từ `logo shipcode xóa phông.png` thành bốn lớp trong `src/assets/logo/`; mặt trước giữ nguyên điểm ảnh gốc, chỉ thêm cạnh dày. `LogoLayers` là bản CSS dùng ở cuối trang.
- `devices.ts`: iPhone (71,5 × 149,6 mm, viền titan, Dynamic Island) và laptop. Mục `phone` trong `showcase.ts` chọn màu khung máy và thanh trạng thái iOS cho từng sản phẩm.
- `sea.ts`, `ship.ts`, `backdrop.ts`: biển, tàu, phông nền của từng sản phẩm.
- Chữ là HTML thường, nằm trên canvas, nên vẫn đọc, chọn và tìm kiếm được.
- Máy không có WebGL2, người dùng chọn giảm chuyển động, hoặc màn hình thấp hơn 540px sẽ thấy bản tĩnh đủ nội dung.

### Phần còn lại

- `IPhone.tsx`: khung iPhone bằng CSS có thanh trạng thái, Dynamic Island và vạch Home; dùng cho TikTok.
- `src/lib/useTravel.ts`: đi tới một mục khi bấm menu. Mục cách dưới 1,5 màn hình thì trượt tới; xa hơn thì chuyển cảnh bằng View Transitions, không cuộn qua các cảnh ở giữa. Trình duyệt chưa hỗ trợ thì nhảy thẳng.
- `scene.ts`: điều kiện bật cảnh ghim (`useSceneMotion`) và `useScrub`.
- Dùng `useScrub` thay cho `useTransform(progress, [..], [..])`. Dạng mảng khiến framer-motion chuyển opacity sang hoạt ảnh cuộn gốc của trình duyệt, và phần tử hiện lại sai khi dải không phủ từ 0 đến 1.
- `Motion.tsx`: `Reveal` chạy một lần khi vào màn hình, `Rise` bám theo vị trí cuộn.
- `SmoothScroll.tsx`: cuộn quán tính Lenis trên máy tính, khóa khi mở menu hoặc hộp thoại. Màn hình cảm ứng dùng cuộn gốc.
- CSS nạp theo thứ tự trong `src/main.tsx`: `type.css` (font), các file cũ, `brand.css` (màu, header, footer, trang con), `catalog.css` (tường ảnh, danh mục), `show.css` (sân khấu 3D), `home.css` (TikTok, dịch vụ, Founder, cuối trang).
- Tiêu đề dùng Archivo nghiêng, bản rộng; chữ thường dùng Be Vietnam Pro. Cả hai được lưu cùng website, không gọi Google Fonts.

## Tài nguyên

Video gốc trong thư mục gốc được giữ nguyên. Các bản dùng trên web, đã tối ưu H.264 và hỗ trợ phát nhanh, nằm trong `public/media/`. Các đoạn ngắn trong `public/media/show/` chạy trên màn hình của iPhone và laptop 3D. Các bản `*-hero.mp4` và `property-outro*.mp4` thuộc giao diện cũ, hiện không trang nào dùng.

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

Video `1K04P7M1F_6MDU2G.mov` dùng cho dự án HCMUTE.SHIPCODE trong danh mục dự án. Bản web `ai-challenge-demo.mp4` giữ nguyên luồng hình H.264 1392×720 của file gốc, bỏ âm thanh và tối ưu phát nhanh.

Video R Shiny `6B3B9565-5F62-48A5-9193-9CF39112D5B6.mov` có bản đầy đủ (`property-demo.mp4`) mở trong chi tiết repository bất động sản. Phần Founder không chứa video.

Ba ảnh màn hình SellerPilot và video màn hình của SENTINAL, SeamNest, SmartLens lấy từ slide của từng sản phẩm. SellerPilot dùng iPhone khung đen và cách xếp ba máy như trong slide. Repository SmartLens để riêng tư nên website chỉ dẫn tới slide.

`public/og-image.jpg` là ảnh hiện khi chia sẻ link. Chụp lại ảnh này khi đổi phần mở đầu.

Góc chia sẻ giữ API RSS2JSON công khai có sẵn, không cần khóa API mới. Nội dung dẫn tới báo gốc, không sử dụng bài tĩnh thay cho nguồn tin. Nếu một nguồn gián đoạn, các nguồn khác vẫn hiển thị; khi tất cả nguồn lỗi, có nút thử lại và liên kết trực tiếp tới sáu báo.

Ảnh và video của SeamNest, ShipCODE SENTINAL, TTS Studio, DBSCAN, Take Ownership và sơ đồ UIT lấy từ repository tương ứng. Ảnh CardioPredict chụp từ bản chạy công khai. Hai video demo đã bỏ âm thanh và nén lại.

Mobile: `Deck.tsx` là hàng thẻ vuốt ngang, `Dock.tsx` là thanh điều hướng ở đáy, điện thoại chỉ giữ tên, con số và nút bấm (cuối `home.css`, `show.css`). `src/mobile.css` chứa bố cục gọn cho trang con trên điện thoại; `BrandMark.tsx` dùng logo theo mật độ điểm ảnh; `use-media-query.ts` chọn video mobile ngay từ lần render đầu. Phạm vi thay đổi, số liệu tài nguyên và cách kiểm tra ở `docs/mobile-optimization.md`.
