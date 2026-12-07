// A page that does not use inert-ui. The component brings the rules and the
// variables with it, and nothing leaks out to the page.
import { LitElement, html } from "lit";
import { sheet, tokens } from "inert-ui/shadow";

class DemoWidget extends LitElement {
  // In a browser both exist; the check is for the type, which allows for a server.
  static override styles = sheet && tokens ? [tokens, sheet] : [];

  override render() {
    return html`
      <button
        class="in-button"
        type="button"
        data-variant="primary"
        commandfor="hi"
        command="show-modal"
      >
        Say hi
      </button>
      <dialog class="in-dialog" id="hi" aria-labelledby="hi-title" closedby="any">
        <h2 id="hi-title">Hi!</h2>
        <form method="dialog"><button class="in-button" type="submit">Close</button></form>
      </dialog>
    `;
  }
}

customElements.define("demo-widget", DemoWidget);
