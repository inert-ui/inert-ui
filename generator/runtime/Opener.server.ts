// Part of inert-ui. The generator copies this file next to the components
// that import it. Edit it here: it is checked and linted here too.
//
// What a Server Component gets in place of the Opener: "#opener" in
// package.json points here under the `react-server` condition. `inOpen` needs
// the browser, as a callback does, and a server has no effect to run. Saying
// so at once is better than a dialog that silently stays closed.
import type { OpenerProps } from "./Opener.ts";

export function Opener(props: OpenerProps): never {
  const prop = props.open === undefined ? "onInOpenChange" : "inOpen";
  throw new Error(
    `inert-ui: \`${prop}\` needs the browser, so it cannot be passed from a Server Component. ` +
      `Render this dialog from a client component: a file that starts with "use client".`,
  );
}
