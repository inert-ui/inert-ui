// A custom element with no library behind it: a shadow root, the plain HTML
// from the docs (the <template> in index.html), and one call.
import { adopt } from "inert-ui/shadow";

class DemoPanel extends HTMLElement {
  connectedCallback(): void {
    if (this.shadowRoot) return;
    const template = document.querySelector<HTMLTemplateElement>("template#demo-panel");
    if (!template) throw new Error("The page has lost its template");
    const root = this.attachShadow({ mode: "open" });
    root.append(template.content.cloneNode(true));
    adopt(root);
  }
}

customElements.define("demo-panel", DemoPanel);
