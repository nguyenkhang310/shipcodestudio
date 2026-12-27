# Mobile layout and startup

Updated 2026-12-28.

## Layout

- Phones run the same 3D stage and scroll scenes as desktop, with native touch scrolling.
- Phones (up to 600px) show little text: names, figures and buttons. The longer explanations stay on wide screens and on the inner pages, or unfold on a tap ("Phần việc đã làm"). Short warnings stay.
- Up to 1000px wide, services, prices and the Founder's projects are rows swiped one card at a time (`Deck.tsx`); up to 860px the TikTok phones too. A container opens its doors when it is swiped to the middle. Cards turn with the swipe where the browser supports `animation-timeline`.
- Up to 800px a bar at the bottom (`Dock.tsx`) links to the sections and to the contact page. It hides over the opening show and the closing screen, which have their own buttons.
- On upright screens the product scenes put a large iPhone in front and the laptop behind it. The stage measures the free height between the header and the text, and fits the logo and devices into it. Devices enter from the right there, so they never cross the text. Rules for screens up to 700px and 640px tall tighten the text.
- Viewports shorter than 540px, and visitors who prefer reduced motion, get the plain layout without pinning. A phone held sideways shows logo and headline side by side.
- The stage is a separate download (564 kB, 150 kB gzipped) and draws only while on screen. Texts are plain HTML over the canvas.
- Repository filters remain scrollable; the complete repository list still opens under Khám phá thêm.
- Contact fields stack below 600px, retain 16px text to avoid iOS focus zoom, and constrain native date inputs to the available width.
- Project dialogs stay inside the viewport; their overlay and close control appear above the sticky header.
- Existing dark/light alternation, prices, source links, founder image colors and news API remain intact.

## First seconds

- `src/opening.tsx` renders the header and first screen from the same components as the page. `vite.opening.ts` writes that HTML into `index.html` at build time, so logo and headline show before any script has run. Other addresses show only the header until their page is ready.
- `takeOver.ts` lets the entrance continue where it was when React replaces that HTML.
- The 3D logo is drawn in the box of its picture (`Room.logo`), at most 3px apart, and fades in once ready. Then it turns once and starts to move.
- The page of the current address is fetched before the first render, and the sections below the opening are added right after it.
- `/assets/` files have hashed names and are cached for a year on Vercel.

Measured with a local build, cache off:

| | Before | Now |
| --- | ---: | ---: |
| Phone, 6 Mbps, CPU slowed 4 times: logo visible | about 3 s | about 0.6 s |
| Same: 3D scene running | 2.7 s | 2.1 s |
| Desktop, 20 Mbps, CPU slowed 2 times: logo visible | about 1.5 s | about 0.3 s |
| Layout shift (CLS) | 1.0 | 0 |
| Main script | 495 kB | 351 kB |

## Startup assets

The transparent source logo is preserved. The header uses responsive WebP variants in `public/brand/`, preloaded from HTML. Their content-addressed names allow a one-year immutable browser cache on Vercel. The favicon uses the small variant; an additional PNG supplies the iOS home-screen icon.

| Asset | Before | Mobile variant |
| --- | ---: | ---: |
| Header logo | 142.9 KB | 4.8 / 13 KB at typical phone pixel densities |

The opening no longer plays a full-screen video. The device screens use six clips, 1.9 MB in total, in H.264 fast-start MP4 without audio, and three WebP pictures of 174 kB. Phones fetch the later products only while scrolling towards them.

## Verification

Checked on 2026-12-28 in desktop Chrome, using its phone emulation for the small sizes. These are not tests on physical devices, and Safari was not tested.

- Sizes: 320×640, 360×740, 375×553, 390×664, 430×932, 768×1024, 844×390, 1024×768, 1280×720, 1920×1080 and 2560×1300. No horizontal overflow; text rests clear of the product switcher.
- Widths from 320 to 1500px on the home page, and 560 to 1001px on eight inner pages: no horizontal overflow.
- Header links, deep links and links from inner pages land on the right section. The menu, product switcher, project list, project dialogs and form validation work without page errors.
- A header link to a far section arrives within about 60 ms and blends in over 0.42 s; before, every link scrolled for 1.3 s.
- Reduced motion and missing WebGL show the still version. Without JavaScript the first screen still shows.
- Swiping each row by touch lands a card in the middle, and scrolling up or down from a row still moves the page. Scrolling before the page has loaded keeps its place.
- Scrolling the whole page keeps the refresh rate of the screen (95th percentile 17 ms at 60 Hz) on desktop, on desktop with the CPU slowed four times, and on an emulated phone with the same slowdown. With the slowdown one to three single frames took 50 to 70 ms.
- Real TikTok playback and the sound button work on shipcodestudio.vercel.app, on desktop and phone sizes. From localhost TikTok may refuse the player; the retry button then appears.
