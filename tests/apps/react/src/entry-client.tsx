import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { App } from "./App.tsx";

const root = document.getElementById("root");
if (root) {
  hydrateRoot(
    root,
    <StrictMode>
      <App />
    </StrictMode>,
    {
      // A hydration mismatch is recoverable, so React only logs it. The tests read this.
      onRecoverableError: (error) => {
        document.documentElement.dataset.hydrationError = String(error);
      },
    },
  );
  document.documentElement.dataset.hydrated = "true";
}
