# Mobile layout and startup

Updated 2026-12-28.

## Layout

- Phones run the same 3D stage and scroll scenes as desktop, with native touch scrolling.
- On upright screens the stage measures the free height between the header and the text, and fits the logo and devices into it. Devices enter from the right there, so they never cross the text. Rules for screens up to 700px and 640px tall tighten the text.
- Viewports shorter than 540px, and visitors who prefer reduced motion, get the plain layout without pinning.
- The stage is a separate download (564 kB, 150 kB gzipped) and draws only while on screen. Texts are plain HTML over the canvas.
- Repository filters remain scrollable; the complete repository list still opens under Khám phá thêm.
- Contact fields stack below 600px, retain 16px text to avoid iOS focus zoom, and constrain native date inputs to the available width.
- Project dialogs stay inside the viewport; their overlay and close control appear above the sticky header.
- Existing dark/light alternation, prices, source links, founder image colors and news API remain intact.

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
- Reduced motion and missing WebGL show the still version.
- Frame time while scrolling the whole page, 95th percentile: about 12 ms on desktop, on desktop with the CPU slowed four times, and on an emulated phone with the same slowdown. No frame took longer than 34 ms.
- Real TikTok playback and the sound button work on shipcodestudio.vercel.app, on desktop and phone sizes. From localhost TikTok may refuse the player; the retry button then appears.
