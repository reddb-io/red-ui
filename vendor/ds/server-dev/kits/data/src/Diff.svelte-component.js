Diff[$.FILENAME] = "kits/data/src/Diff.svelte";
import * as $ from "svelte/internal/server";
import { diffFields, diffLines, formatDiffValue } from "./diff.js";
import { diffFields as diffFields2, diffLines as diffLines2, formatDiffValue as formatDiffValue2 } from "./diff.js";
function Diff($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $$renderer2.push(`<section data-diff-viewer=""${$.attr("data-mode", mode)}${$.attr("aria-label", label)}${$.attr_class($.clsx(`w-full min-w-0 overflow-hidden rounded-lg border border-muted bg-transparent text-foreground ${className}`.trim()))}>`);
      $.push_element($$renderer2, "section", 53, 0);
      $$renderer2.push(`<p data-diff-summary="" aria-live="polite" class="m-0 border-b border-muted px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] text-sm font-medium">`);
      $.push_element($$renderer2, "p", 59, 2);
      $$renderer2.push(`${$.escape(result().summary.added)} added \xB7 ${$.escape(result().summary.removed)} removed \xB7 ${$.escape(result().summary.changed)} changed \xB7 ${$.escape(result().summary.unchanged)} unchanged</p>`);
      $.pop_element();
      $$renderer2.push(` <div role="list" class="m-0 overflow-x-auto py-[var(--reddb-spatial-inset-sm)] font-mono text-sm leading-relaxed">`);
      $.push_element($$renderer2, "div", 67, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(entries());
      for (let index = 0, $$length = each_array.length; index < $$length; index++) {
        let entry = each_array[index];
        $$renderer2.push(`<div data-diff-entry=""${$.attr("data-change-kind", entry.kind)} role="listitem"${$.attr("aria-label", `${entry.kind}: ${entry.path}`)}${$.attr_class(`grid grid-cols-[auto_minmax(0,1fr)] gap-[var(--reddb-spatial-gap-sm)] px-[var(--reddb-spatial-inset-md)] whitespace-pre ${lineClasses(entry.kind)}`)}>`);
        $.push_element($$renderer2, "div", 69, 6);
        $$renderer2.push(`<span data-diff-marker="" aria-hidden="true" class="select-none">`);
        $.push_element($$renderer2, "span", 76, 8);
        $$renderer2.push(`${$.escape(markers[entry.kind])}</span>`);
        $.pop_element();
        $$renderer2.push(` <span class="min-w-0">`);
        $.push_element($$renderer2, "span", 77, 8);
        $$renderer2.push(`<strong>`);
        $.push_element($$renderer2, "strong", 78, 10);
        $$renderer2.push(`${$.escape(entry.path)}</strong>`);
        $.pop_element();
        $$renderer2.push(` `);
        if (entry.kind === "changed") {
          $$renderer2.push(`<!--[0--><span>`);
          $.push_element($$renderer2, "span", 80, 12);
          $$renderer2.push(`: <del>`);
          $.push_element($$renderer2, "del", 80, 20);
          $$renderer2.push(`${$.escape(formatDiffValue(entry.before))}</del>`);
          $.pop_element();
          $$renderer2.push(` \u2192 <ins>`);
          $.push_element($$renderer2, "ins", 80, 65);
          $$renderer2.push(`${$.escape(formatDiffValue(entry.after))}</ins>`);
          $.pop_element();
          $$renderer2.push(`</span>`);
          $.pop_element();
        } else if (entry.kind === "removed") {
          $$renderer2.push(`<!--[1--><span>`);
          $.push_element($$renderer2, "span", 82, 12);
          $$renderer2.push(`: ${$.escape(formatDiffValue(entry.before))}</span>`);
          $.pop_element();
        } else {
          $$renderer2.push(`<!--[-1--><span>`);
          $.push_element($$renderer2, "span", 84, 12);
          $$renderer2.push(`: ${$.escape(formatDiffValue(entry.after))}</span>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></span>`);
        $.pop_element();
        $$renderer2.push(`</div>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(`</section>`);
      $.pop_element();
    },
    Diff
  );
}
Diff.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Diff_default = Diff;
export {
  Diff_default as default,
  diffFields2 as diffFields,
  diffLines2 as diffLines,
  formatDiffValue2 as formatDiffValue
};
