import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { formatHex } from "./hex.js";
import { formatHex as formatHex2, hexBytes } from "./hex.js";
var root = $.from_html(`<div data-hex-row="" role="row" class="grid grid-cols-[max-content_max-content_max-content] gap-[var(--reddb-spatial-gap-lg)] px-[var(--reddb-spatial-inset-md)] whitespace-pre hover:bg-foreground/8"><span data-hex-offset="" role="cell" class="text-ink-muted"> </span> <span data-hex-bytes="" role="cell"> </span> <span data-hex-ascii="" role="cell" class="text-ink-muted"> </span></div>`);
var root_1 = $.from_html(`<div role="row" class="px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] text-ink-muted"><span role="cell" aria-colspan="3">No bytes.</span></div>`);
var root_2 = $.from_html(`<div data-hex-viewer="" role="table" aria-colcount="3"><div class="min-w-max font-mono text-sm leading-relaxed"><div role="row" class="grid grid-cols-[max-content_max-content_max-content] gap-[var(--reddb-spatial-gap-lg)] border-b border-muted px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] font-medium whitespace-pre text-ink-muted"><span role="columnheader"> </span> <span role="columnheader"> </span> <span role="columnheader"> </span></div> <div role="rowgroup" class="py-[var(--reddb-spatial-inset-sm)]"></div></div></div>`);
function HexViewer($$anchor, $$props) {
  $.push($$props, true);
  let bytesPerRow = $.prop($$props, "bytesPerRow", 3, 16), label = $.prop($$props, "label", 3, "Hex viewer"), className = $.prop($$props, "class", 3, "");
  const rows = $.derived(() => formatHex($$props.value, bytesPerRow()));
  const offsetHeader = $.derived(() => "Offset".padEnd($.get(rows)[0]?.offset.length ?? 8, " "));
  const hexHeader = $.derived(() => "Hex".padEnd(bytesPerRow() * 3 - 1, " "));
  const asciiHeader = $.derived(() => "ASCII".padEnd(bytesPerRow(), " "));
  var div = root_2();
  var div_1 = $.child(div);
  var div_2 = $.child(div_1);
  var span = $.child(div_2);
  var text = $.only_child(span, true);
  var span_1 = $.sibling(span, 2);
  var text_1 = $.only_child(span_1, true);
  var span_2 = $.sibling(span_1, 2);
  var text_2 = $.only_child(span_2, true);
  $.reset(div_2);
  var div_3 = $.sibling(div_2, 2);
  $.each(
    div_3,
    21,
    () => $.get(rows),
    (row) => row.offset,
    ($$anchor2, row) => {
      var div_4 = root();
      var span_3 = $.child(div_4);
      var text_3 = $.only_child(span_3, true);
      var span_4 = $.sibling(span_3, 2);
      var text_4 = $.only_child(span_4, true);
      var span_5 = $.sibling(span_4, 2);
      var text_5 = $.only_child(span_5, true);
      $.reset(div_4);
      $.template_effect(() => {
        $.set_text(text_3, $.get(row).offset);
        $.set_text(text_4, $.get(row).hex);
        $.set_text(text_5, $.get(row).ascii);
      });
      $.append($$anchor2, div_4);
    },
    ($$anchor2) => {
      var div_5 = root_1();
      $.append($$anchor2, div_5);
    }
  );
  $.reset(div_3);
  $.reset(div_1);
  $.reset(div);
  $.template_effect(
    ($0) => {
      $.set_attribute(div, "aria-label", label());
      $.set_attribute(div, "aria-rowcount", $.get(rows).length + 1);
      $.set_class(div, 1, $0);
      $.set_text(text, $.get(offsetHeader));
      $.set_text(text_1, $.get(hexHeader));
      $.set_text(text_2, $.get(asciiHeader));
    },
    [
      () => $.clsx(`w-full overflow-x-auto rounded-lg border border-muted bg-transparent text-foreground ${className()}`.trim())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  HexViewer as default,
  formatHex2 as formatHex,
  hexBytes
};
