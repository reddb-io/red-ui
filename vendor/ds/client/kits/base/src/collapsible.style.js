function sanitizeCollapsibleStyle(style) {
  if (typeof style !== "string" || style.length === 0) return void 0;
  const kept = style.split(";").map((declaration) => declaration.trim()).filter((declaration) => declaration.length > 0 && !/:\s*undefined$/.test(declaration));
  return kept.length > 0 ? kept.join("; ") : void 0;
}
export {
  sanitizeCollapsibleStyle
};
