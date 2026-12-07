// Run by build.test.ts with plain Node, from the root of the repository, once
// as an app's browser bundle resolves the package and once as a Server
// Component does (`--conditions=react-server`). It prints the file that
// "#opener" gives, and what that file says when it is the server's.
const file = import.meta.resolve("#opener");
console.log(file.slice(file.lastIndexOf("/") + 1));

if (file.endsWith("Opener.server.js")) {
  const { Opener } = await import("#opener");
  try {
    Opener({ target: "d", open: true });
  } catch (error) {
    console.log(error.message);
  }
}
