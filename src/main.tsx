import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./studio.css";
import "./news.css";
import "./mobile.css";
import "./cinematic.css";

createRoot(document.getElementById("root")!).render(<App />);
