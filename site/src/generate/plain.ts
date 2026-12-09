/** Markdown's marks taken out of a line: code marks, and a link down to its text. */
export const plain = (text: string): string =>
  text.replaceAll("`", "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
