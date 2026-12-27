import { createRoot } from "react-dom/client";
import App, { fetchPageAt } from "./App.tsx";
import { noteOpening } from "./lib/takeOver";
import "./type.css";
import "./index.css";
import "./studio.css";
import "./news.css";
import "./mobile.css";
import "./brand.css";
import "./catalog.css";
import "./show.css";
import "./home.css";

const root = createRoot(document.getElementById("root")!);
fetchPageAt(window.location.pathname)
  .catch(() => {})
  .then(() => {
    noteOpening();
    root.render(<App />);
  });
