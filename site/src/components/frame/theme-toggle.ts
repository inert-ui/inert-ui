// The theme button. A press switches to the scheme that is not showing. The
// choice is kept only while it differs from the reader's own setting, so
// pressing back to that setting follows the system again.
type Scheme = "light" | "dark";

// Starlight's inline script reads this key before the first paint.
const key = "starlight-theme";
const system = matchMedia("(prefers-color-scheme: light)");

const preferred = (): Scheme => (system.matches ? "light" : "dark");

function stored(): Scheme | undefined {
  try {
    const value = localStorage.getItem(key);
    return value === "light" || value === "dark" ? value : undefined;
  } catch {
    return undefined;
  }
}

function show(scheme: Scheme): void {
  document.documentElement.dataset["theme"] = scheme;
}

function toggle(): void {
  const scheme: Scheme = document.documentElement.dataset["theme"] === "dark" ? "light" : "dark";
  try {
    if (scheme === preferred()) localStorage.removeItem(key);
    else localStorage.setItem(key, scheme);
  } catch {
    // Storage is blocked: the scheme still changes, for this page.
  }
  show(scheme);
}

// The system's scheme changed, or another tab changed the choice.
system.addEventListener("change", () => show(stored() ?? preferred()));
addEventListener("storage", (event) => {
  if (event.key === key || event.key === null) show(stored() ?? preferred());
});

customElements.define(
  "site-theme-toggle",
  class extends HTMLElement {
    connectedCallback(): void {
      this.addEventListener("click", toggle);
    }
  },
);
