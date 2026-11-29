HexViewer[$.FILENAME] = "kits/data/src/HexViewer.svelte";
import * as $ from "svelte/internal/server";
import { formatHex } from "./hex.js";
import { formatHex as formatHex2, hexBytes } from "./hex.js";
function HexViewer($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $$renderer2.push(`<div data-hex-viewer="" role="table"${$.attr("aria-label", label)} aria-colcount="3"${$.attr("aria-rowcount", rows().length + 1)}${$.attr_class($.clsx(`w-full overflow-x-auto rounded-lg border border-muted bg-transparent text-foreground ${className}`.trim()))}>`);
      $.push_element($$renderer2, "div", 34, 0);
      $$renderer2.push(`<div class="min-w-max font-mono text-sm leading-relaxed">`);
      $.push_element($$renderer2, "div", 42, 2);
      $$renderer2.push(`<div role="row" class="grid grid-cols-[max-content_max-content_max-content] gap-[var(--reddb-spatial-gap-lg)] border-b border-muted px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] font-medium whitespace-pre text-ink-muted">`);
      $.push_element($$renderer2, "div", 43, 4);
      $$renderer2.push(`<span role="columnheader">`);
      $.push_element($$renderer2, "span", 47, 6);
      $$renderer2.push(`${$.escape(offsetHeader())}</span>`);
      $.pop_element();
      $$renderer2.push(` <span role="columnheader">`);
      $.push_element($$renderer2, "span", 48, 6);
      $$renderer2.push(`${$.escape(hexHeader())}</span>`);
      $.pop_element();
      $$renderer2.push(` <span role="columnheader">`);
      $.push_element($$renderer2, "span", 49, 6);
      $$renderer2.push(`${$.escape(asciiHeader())}</span>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
      $$renderer2.push(` <div role="rowgroup" class="py-[var(--reddb-spatial-inset-sm)]">`);
      $.push_element($$renderer2, "div", 52, 4);
      const each_array = $.ensure_array_like(rows());
      if (each_array.length !== 0) {
        $$renderer2.push("<!--[-->");
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let row = each_array[$$index];
          $$renderer2.push(`<div data-hex-row="" role="row" class="grid grid-cols-[max-content_max-content_max-content] gap-[var(--reddb-spatial-gap-lg)] px-[var(--reddb-spatial-inset-md)] whitespace-pre hover:bg-foreground/8">`);
          $.push_element($$renderer2, "div", 54, 8);
          $$renderer2.push(`<span data-hex-offset="" role="cell" class="text-ink-muted">`);
          $.push_element($$renderer2, "span", 59, 10);
          $$renderer2.push(`${$.escape(row.offset)}</span>`);
          $.pop_element();
          $$renderer2.push(` <span data-hex-bytes="" role="cell">`);
          $.push_element($$renderer2, "span", 60, 10);
          $$renderer2.push(`${$.escape(row.hex)}</span>`);
          $.pop_element();
          $$renderer2.push(` <span data-hex-ascii="" role="cell" class="text-ink-muted">`);
          $.push_element($$renderer2, "span", 61, 10);
          $$renderer2.push(`${$.escape(row.ascii)}</span>`);
          $.pop_element();
          $$renderer2.push(`</div>`);
          $.pop_element();
        }
      } else {
        $$renderer2.push(`<!--[!--><div role="row" class="px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] text-ink-muted">`);
        $.push_element($$renderer2, "div", 64, 8);
        $$renderer2.push(`<span role="cell" aria-colspan="3">`);
        $.push_element($$renderer2, "span", 65, 10);
        $$renderer2.push(`No bytes.</span>`);
        $.pop_element();
        $$renderer2.push(`</div>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
    },
    HexViewer
  );
}
HexViewer.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var HexViewer_default = HexViewer;
export {
  HexViewer_default as default,
  formatHex2 as formatHex,
  hexBytes
};
