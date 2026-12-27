/**
 * The header and first screen of the home page as plain HTML. The build puts it
 * into index.html (see `vite.opening.ts`); React replaces it with the same
 * elements once it has loaded. Runs in Node only.
 */
import type { CSSProperties } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/show/Hero";
import { LENGTH } from "@/components/show/timeline";

export const openingMarkup = () =>
  renderToStaticMarkup(
    <MemoryRouter>
      <div className="opening">
        <Navbar />
        <main className="home">
          <div
            className="show"
            style={{ "--length": LENGTH + 1 } as CSSProperties}
          >
            <div className="show-pin">
              <Hero first />
            </div>
          </div>
        </main>
      </div>
    </MemoryRouter>,
  );
