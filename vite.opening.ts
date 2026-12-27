import { createServer, type AliasOptions, type Plugin } from "vite";

const ROOT = '<div id="root"></div>';

/** Chunks the home page needs next, in order of need. */
const NEXT = ["/src/pages/Home.tsx", "/src/components/show/stage.ts"];

/**
 * Writes the header and first screen of the home page into index.html. Other
 * addresses get the same file; there a small script hides everything but the
 * header before anything is painted.
 */
export function openingInHtml(): Plugin {
  let alias: AliasOptions = [];
  return {
    name: "opening-in-html",
    configResolved(config) {
      ({ alias } = config.resolve);
    },
    transformIndexHtml: {
      order: "post",
      async handler(html, { server, bundle }) {
        const source =
          server ??
          (await createServer({
            configFile: false,
            appType: "custom",
            logLevel: "error",
            resolve: { alias },
            esbuild: { jsx: "automatic", jsxDev: false },
            optimizeDeps: { noDiscovery: true },
            server: { middlewareMode: true, hmr: false, ws: false },
          }));
        let markup: string;
        try {
          const module = await source.ssrLoadModule("/src/opening.tsx");
          markup = module.openingMarkup();
        } finally {
          if (!server) await source.close();
        }
        if (!html.includes(ROOT)) throw new Error(`index.html has no ${ROOT}`);

        const next = NEXT.flatMap((page) =>
          Object.values(bundle ?? {})
            .filter(
              (file) =>
                file.type === "chunk" &&
                file.moduleIds.some((id) => id.endsWith(page)),
            )
            .map((file) => `/${file.fileName}`),
        );
        const script = `(function(){
  var home=location.pathname==="/",plain=!home||location.hash||matchMedia("(prefers-reduced-motion:reduce),(max-height:539px)").matches;
  history.scrollRestoration="manual";
  if(plain)document.documentElement.classList.add("no-opening");
  if(home)${JSON.stringify(next)}.forEach(function(file){var l=document.createElement("link");l.rel="modulepreload";l.href=file;l.fetchPriority="low";document.head.appendChild(l)});
})()`;
        return {
          html: html.replace(ROOT, () => `<div id="root">${markup}</div>`),
          tags: [{ tag: "script", children: script, injectTo: "head-prepend" }],
        };
      },
    },
  };
}
