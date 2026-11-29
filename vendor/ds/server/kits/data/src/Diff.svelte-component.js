import * as $ from "svelte/internal/server";
import { diffFields, diffLines, formatDiffValue } from "./diff.js";
import { diffFields as diffFields2, diffLines as diffLines2, formatDiffValue as formatDiffValue2 } from "./diff.js";
function Diff($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      before,
      after,
      mode = "fields",
      label = "Changes",
      showUnchanged = true,
      class: className = ""
    } = $$props;
    const result = $.derived(() => mode === "lines" ? diffLines(String(before ?? ""), String(after ?? "")) : diffFields(before, after));
    const entries = $.derived(() => showUnchanged ? result().entries : result().entries.filter((entry) => entry.kind !== "unchanged"));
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
    $$renderer2.push(`<section data-diff-viewer=""${$.attr("data-mode", mode)}${$.attr("aria-label", label)}${$.attr_class($.clsx(`w-full min-w-0 overflow-hidden rounded-lg border border-muted bg-transparent text-foreground ${className}`.trim()))}><p data-diff-summary="" aria-live="polite" class="m-0 border-b border-muted px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] text-sm font-medium">${$.escape(result().summary.added)} added \xB7 ${$.escape(result().summary.removed)} removed \xB7 ${$.escape(result().summary.changed)} changed \xB7 ${$.escape(result().summary.unchanged)} unchanged</p> <div role="list" class="m-0 overflow-x-auto py-[var(--reddb-spatial-inset-sm)] font-mono text-sm leading-relaxed"><!--[-->`);
    const each_array = $.ensure_array_like(entries());
    for (let index = 0, $$length = each_array.length; index < $$length; index++) {
      let entry = each_array[index];
      $$renderer2.push(`<div data-diff-entry=""${$.attr("data-change-kind", entry.kind)} role="listitem"${$.attr("aria-label", `${entry.kind}: ${entry.path}`)}${$.attr_class(`grid grid-cols-[auto_minmax(0,1fr)] gap-[var(--reddb-spatial-gap-sm)] px-[var(--reddb-spatial-inset-md)] whitespace-pre ${lineClasses(entry.kind)}`)}><span data-diff-marker="" aria-hidden="true" class="select-none">${$.escape(markers[entry.kind])}</span> <span class="min-w-0"><strong>${$.escape(entry.path)}</strong> `);
      if (entry.kind === "changed") {
        $$renderer2.push(`<!--[0--><span>: <del>${$.escape(formatDiffValue(entry.before))}</del> \u2192 <ins>${$.escape(formatDiffValue(entry.after))}</ins></span>`);
      } else if (entry.kind === "removed") {
        $$renderer2.push(`<!--[1--><span>: ${$.escape(formatDiffValue(entry.before))}</span>`);
      } else {
        $$renderer2.push(`<!--[-1--><span>: ${$.escape(formatDiffValue(entry.after))}</span>`);
      }
      $$renderer2.push(`<!--]--></span></div>`);
    }
    $$renderer2.push(`<!--]--></div></section>`);
  });
}
export {
  Diff as default,
  diffFields2 as diffFields,
  diffLines2 as diffLines,
  formatDiffValue2 as formatDiffValue
};
