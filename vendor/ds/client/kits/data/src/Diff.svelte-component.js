import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { diffFields, diffLines, formatDiffValue } from "./diff.js";
import { diffFields as diffFields2, diffLines as diffLines2, formatDiffValue as formatDiffValue2 } from "./diff.js";
var root = $.from_html(`<span>: <del> </del> \u2192 <ins> </ins></span>`);
var root_1 = $.from_html(`<span> </span>`);
var root_2 = $.from_html(`<div data-diff-entry="" role="listitem"><span data-diff-marker="" aria-hidden="true" class="select-none"> </span> <span class="min-w-0"><strong> </strong> <!></span></div>`);
var root_3 = $.from_html(`<section data-diff-viewer=""><p data-diff-summary="" aria-live="polite" class="m-0 border-b border-muted px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] text-sm font-medium"> </p> <div role="list" class="m-0 overflow-x-auto py-[var(--reddb-spatial-inset-sm)] font-mono text-sm leading-relaxed"></div></section>`);
function Diff($$anchor, $$props) {
  $.push($$props, true);
  let mode = $.prop($$props, "mode", 3, "fields"), label = $.prop($$props, "label", 3, "Changes"), showUnchanged = $.prop($$props, "showUnchanged", 3, true), className = $.prop($$props, "class", 3, "");
  const result = $.derived(() => mode() === "lines" ? diffLines(String($$props.before ?? ""), String($$props.after ?? "")) : diffFields($$props.before, $$props.after));
  const entries = $.derived(() => showUnchanged() ? $.get(result).entries : $.get(result).entries.filter((entry) => entry.kind !== "unchanged"));
  const markers = { added: "+", removed: "\u2212", changed: "~", unchanged: " " };
  function lineClasses(kind) {
    if (kind === "added") {
      return "bg-[var(--reddb-color-feedback-success-surface)] text-[var(--reddb-color-feedback-success-foreground)]";
    }
    if (kind === "removed") {
      return "bg-[var(--reddb-color-feedback-danger-surface)] text-[var(--reddb-color-feedback-danger-foreground)]";
    }
    if (kind === "changed") {
      return "bg-[var(--reddb-color-feedback-warning-surface)] text-[var(--reddb-color-feedback-warning-foreground)]";
    }
    return "bg-transparent text-foreground";
  }
  var section = root_3();
  var p = $.child(section);
  var text = $.only_child(p);
  var div = $.sibling(p, 2);
  $.each(div, 23, () => $.get(entries), (entry, index) => `${entry.path}:${entry.kind}:${index}`, ($$anchor2, entry) => {
    var div_1 = root_2();
    var span = $.child(div_1);
    var text_1 = $.only_child(span, true);
    var span_1 = $.sibling(span, 2);
    var strong = $.child(span_1);
    var text_2 = $.only_child(strong, true);
    var node = $.sibling(strong, 2);
    {
      var consequent = ($$anchor3) => {
        var span_2 = root();
        var del = $.sibling($.child(span_2));
        var text_3 = $.only_child(del, true);
        var ins = $.sibling(del, 2);
        var text_4 = $.only_child(ins, true);
        $.reset(span_2);
        $.template_effect(
          ($0, $1) => {
            $.set_text(text_3, $0);
            $.set_text(text_4, $1);
          },
          [
            () => formatDiffValue($.get(entry).before),
            () => formatDiffValue($.get(entry).after)
          ]
        );
        $.append($$anchor3, span_2);
      };
      var consequent_1 = ($$anchor3) => {
        var span_3 = root_1();
        var text_5 = $.only_child(span_3);
        $.template_effect(($0) => $.set_text(text_5, `: ${$0 ?? ""}`), [() => formatDiffValue($.get(entry).before)]);
        $.append($$anchor3, span_3);
      };
      var alternate = ($$anchor3) => {
        var span_4 = root_1();
        var text_6 = $.only_child(span_4);
        $.template_effect(($0) => $.set_text(text_6, `: ${$0 ?? ""}`), [() => formatDiffValue($.get(entry).after)]);
        $.append($$anchor3, span_4);
      };
      $.if(node, ($$render) => {
        if ($.get(entry).kind === "changed") $$render(consequent);
        else if ($.get(entry).kind === "removed") $$render(consequent_1, 1);
        else $$render(alternate, -1);
      });
    }
    $.reset(span_1);
    $.reset(div_1);
    $.template_effect(
      ($0) => {
        $.set_attribute(div_1, "data-change-kind", $.get(entry).kind);
        $.set_attribute(div_1, "aria-label", `${$.get(entry).kind}: ${$.get(entry).path}`);
        $.set_class(div_1, 1, $0);
        $.set_text(text_1, markers[$.get(entry).kind]);
        $.set_text(text_2, $.get(entry).path);
      },
      [
        () => `grid grid-cols-[auto_minmax(0,1fr)] gap-[var(--reddb-spatial-gap-sm)] px-[var(--reddb-spatial-inset-md)] whitespace-pre ${lineClasses($.get(entry).kind)}`
      ]
    );
    $.append($$anchor2, div_1);
  });
  $.reset(div);
  $.reset(section);
  $.template_effect(
    ($0) => {
      $.set_attribute(section, "data-mode", mode());
      $.set_attribute(section, "aria-label", label());
      $.set_class(section, 1, $0);
      $.set_text(text, `${$.get(result).summary.added ?? ""} added \xB7 ${$.get(result).summary.removed ?? ""} removed \xB7 ${$.get(result).summary.changed ?? ""} changed \xB7 ${$.get(result).summary.unchanged ?? ""} unchanged`);
    },
    [
      () => $.clsx(`w-full min-w-0 overflow-hidden rounded-lg border border-muted bg-transparent text-foreground ${className()}`.trim())
    ]
  );
  $.append($$anchor, section);
  $.pop();
}
export {
  Diff as default,
  diffFields2 as diffFields,
  diffLines2 as diffLines,
  formatDiffValue2 as formatDiffValue
};
