import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App, { DEFAULTS, type Settings } from "./App";

function start(data: Partial<Settings> = {}) {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App initial={{ ...DEFAULTS, ...data }} />
    </StrictMode>,
  );
}

// Garde les réglages quand la page est republiée pendant qu'elle est ouverte.
const hot = (window as any).claude?.hot;
if (hot?.ready) hot.ready(start);
else start(hot?.data ?? {});
