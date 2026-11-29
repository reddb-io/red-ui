import * as $ from "svelte/internal/server";
import { formatHex } from "./hex.js";
import { formatHex as formatHex2, hexBytes } from "./hex.js";
function HexViewer($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      value,
      bytesPerRow = 16,
      label = "Hex viewer",
      class: className = ""
    } = $$props;
    const rows = $.derived(() => formatHex(value, bytesPerRow));
    const offsetHeader = $.derived(() => "Offset".padEnd(rows()[0]?.offset.length ?? 8, " "));
    const hexHeader = $.derived(() => "Hex".padEnd(bytesPerRow * 3 - 1, " "));
    const asciiHeader = $.derived(() => "ASCII".padEnd(bytesPerRow, " "));
    $$renderer2.push(`<div data-hex-viewer="" role="table"${$.attr("aria-label", label)} aria-colcount="3"${$.attr("aria-rowcount", rows().length + 1)}${$.attr_class($.clsx(`w-full overflow-x-auto rounded-lg border border-muted bg-transparent text-foreground ${className}`.trim()))}><div class="min-w-max font-mono text-sm leading-relaxed"><div role="row" class="grid grid-cols-[max-content_max-content_max-content] gap-[var(--reddb-spatial-gap-lg)] border-b border-muted px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] font-medium whitespace-pre text-ink-muted"><span role="columnheader">${$.escape(offsetHeader())}</span> <span role="columnheader">${$.escape(hexHeader())}</span> <span role="columnheader">${$.escape(asciiHeader())}</span></div> <div role="rowgroup" class="py-[var(--reddb-spatial-inset-sm)]">`);
    const each_array = $.ensure_array_like(rows());
    if (each_array.length !== 0) {
      $$renderer2.push("<!--[-->");
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let row = each_array[$$index];
        $$renderer2.push(`<div data-hex-row="" role="row" class="grid grid-cols-[max-content_max-content_max-content] gap-[var(--reddb-spatial-gap-lg)] px-[var(--reddb-spatial-inset-md)] whitespace-pre hover:bg-foreground/8"><span data-hex-offset="" role="cell" class="text-ink-muted">${$.escape(row.offset)}</span> <span data-hex-bytes="" role="cell">${$.escape(row.hex)}</span> <span data-hex-ascii="" role="cell" class="text-ink-muted">${$.escape(row.ascii)}</span></div>`);
      }
    } else {
      $$renderer2.push(`<!--[!--><div role="row" class="px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] text-ink-muted"><span role="cell" aria-colspan="3">No bytes.</span></div>`);
    }
    $$renderer2.push(`<!--]--></div></div></div>`);
  });
}
export {
  HexViewer as default,
  formatHex2 as formatHex,
  hexBytes
};
