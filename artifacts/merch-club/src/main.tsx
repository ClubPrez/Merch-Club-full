import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const root = document.getElementById("root")!;
let hiddenIds: string[] = [];
const catalogReady = !!document.getElementById("mc-catalog-visibility");
try {
  const initial = JSON.parse(document.getElementById("mc-catalog-visibility")?.textContent || "[]");
  if (Array.isArray(initial)) hiddenIds = initial.filter(id => typeof id === "string");
} catch { /* Non-catalog pages have no visibility payload. */ }
if (root.hasChildNodes()) {
  hydrateRoot(root, <App hiddenIds={hiddenIds} catalogReady={catalogReady} />);
} else {
  // Vite dev and the noindex tool ship an empty mount node.
  createRoot(root).render(<App hiddenIds={hiddenIds} catalogReady={catalogReady} />);
}
