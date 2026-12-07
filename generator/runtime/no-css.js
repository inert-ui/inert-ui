// Part of inert-ui. The build copies this file into the package.
//
// Node cannot import a stylesheet. When Node itself loads a component, which
// is what happens when a server-rendered app leaves its dependencies outside
// the bundle, "#css/*" in package.json points here instead of at the CSS.
// A bundler never comes here: it takes the stylesheet.
export {};
