import { lazy, useEffect, useState, type ComponentType } from "react";
import { BrowserRouter, matchPath, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout";

/** A page in its own file. Once fetched it renders at once, without a wait. */
function page(path: string, load: () => Promise<{ default: ComponentType }>) {
  let ready: ComponentType | null = null;
  const fetchPage = async () => {
    const module = await load();
    ready = module.default;
    return module;
  };
  const Later = lazy(fetchPage);
  function Page() {
    // Kept for as long as the page is open; swapping it would remount it.
    const [View] = useState<ComponentType>(() => ready ?? Later);
    return <View />;
  }
  return { path, fetchPage, element: <Page /> };
}

const pages = [
  page("/", () => import("./pages/Home")),
  page("/dich-vu", () => import("./pages/ServicesPage")),
  page("/quy-trinh", () => import("./pages/ProcessPage")),
  page("/bang-gia", () => import("./pages/PricingPage")),
  page("/du-an", () => import("./pages/PortfolioPage")),
  page("/cong-nghe", () => import("./pages/TechPage")),
  page("/blog", () => import("./pages/BlogPage")),
  page("/blog/:slug", () => import("./pages/BlogPostPage")),
  page("/faq", () => import("./pages/FAQPage")),
  page("/lien-he", () => import("./pages/ContactPage")),
  page("*", () => import("./pages/NotFound")),
];

/** Fetches the page of an address, so the first render already has it. */
export const fetchPageAt = (pathname: string) =>
  pages.find(({ path }) => matchPath(path, pathname))!.fetchPage();

/** Fetches the other pages once the first one has settled, so links open at once. */
function usePagesInAdvance() {
  useEffect(() => {
    const timer = setTimeout(
      () => pages.forEach(({ fetchPage }) => fetchPage().catch(() => {})),
      3500,
    );
    return () => clearTimeout(timer);
  }, []);
}

const App = () => {
  usePagesInAdvance();
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          {pages.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
