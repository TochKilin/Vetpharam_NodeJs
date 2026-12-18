import { createRoot } from "react-dom/client";
import App from "./App";

const savedTheme = localStorage.getItem("vetpharma_theme");
if (savedTheme === "dark") {
  document.documentElement.dataset.theme = "dark";
}

createRoot(document.getElementById("root")).render(<App />);
