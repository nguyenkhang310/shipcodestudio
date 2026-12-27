import { lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";

const queryClient = new QueryClient();

const pages = {
  Home: () => import("./pages/Home"),
  ServicesPage: () => import("./pages/ServicesPage"),
  ProcessPage: () => import("./pages/ProcessPage"),
  PricingPage: () => import("./pages/PricingPage"),
  PortfolioPage: () => import("./pages/PortfolioPage"),
  TechPage: () => import("./pages/TechPage"),
  BlogPage: () => import("./pages/BlogPage"),
  BlogPostPage: () => import("./pages/BlogPostPage"),
  FAQPage: () => import("./pages/FAQPage"),
  ContactPage: () => import("./pages/ContactPage"),
  NotFound: () => import("./pages/NotFound"),
};
const Home = lazy(pages.Home);
const ServicesPage = lazy(pages.ServicesPage);
const ProcessPage = lazy(pages.ProcessPage);
const PricingPage = lazy(pages.PricingPage);
const PortfolioPage = lazy(pages.PortfolioPage);
const TechPage = lazy(pages.TechPage);
const BlogPage = lazy(pages.BlogPage);
const BlogPostPage = lazy(pages.BlogPostPage);
const FAQPage = lazy(pages.FAQPage);
const ContactPage = lazy(pages.ContactPage);
const NotFound = lazy(pages.NotFound);

/** Fetches the other pages once the first one has settled, so links open at once. */
function usePagesInAdvance() {
  useEffect(() => {
    const timer = setTimeout(
      () => Object.values(pages).forEach((load) => load().catch(() => {})),
      3500,
    );
    return () => clearTimeout(timer);
  }, []);
}

const App = () => {
  usePagesInAdvance();
  return (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/dich-vu" element={<ServicesPage />} />
            <Route path="/quy-trinh" element={<ProcessPage />} />
            <Route path="/bang-gia" element={<PricingPage />} />
            <Route path="/du-an" element={<PortfolioPage />} />
            <Route path="/cong-nghe" element={<TechPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/lien-he" element={<ContactPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  );
};

export default App;
