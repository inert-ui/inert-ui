// The htmx the recipes are written for: the version examples/htmx installs and
// its tests run on. A test fails when the two differ. The library itself
// works with any htmx: a component only passes `hx-` attributes through.
const version = "4.0.2";
const [major = "", minor = ""] = version.split(".");

export const htmx = {
  /** The exact version the example is tested with: "4.0.2". */
  version,
  /** "4" */
  major,
  /** "4.0" */
  line: `${major}.${minor}`,
};
