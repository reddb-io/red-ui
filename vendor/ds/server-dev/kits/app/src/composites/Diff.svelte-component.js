Diff[$.FILENAME] = "kits/app/src/composites/Diff.svelte";
import * as $ from "svelte/internal/server";
import SplitView from "../primitives/SplitView.svelte-component.js";
import { diff } from "./diff.variants.js";
function Diff($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label = "Changes",
        rows,
        mode = "inline",
        beforeLabel = "Before",
        afterLabel = "After",
        separatorLabel = "Resize before and after panes",
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const styles = $.derived(diff);
      $.prevent_snippet_stringification(beforePane);
      function beforePane($$renderer3) {
        $.validate_snippet_args($$renderer3);
        $$renderer3.push(`<section data-diff-pane="before"${$.attr("aria-label", beforeLabel)}${$.attr_class($.clsx(styles().pane()))}>`);
        $.push_element($$renderer3, "section", 35, 2);
        $$renderer3.push(`<div data-diff-pane-heading="" aria-hidden="true"${$.attr_class($.clsx(styles().heading()))}>`);
        $.push_element($$renderer3, "div", 40, 4);
        $$renderer3.push(`${$.escape(beforeLabel)}</div>`);
        $.pop_element();
        $$renderer3.push(` <div role="list" tabindex="0"${$.attr("aria-label", beforeLabel)}${$.attr_class($.clsx(styles().lines()))}>`);
        $.push_element($$renderer3, "div", 44, 4);
        $$renderer3.push(`<!--[-->`);
        const each_array = $.ensure_array_like(rows);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let row = each_array[$$index];
          if (row.before === void 0) {
            $$renderer3.push(`<!--[0--><div data-diff-line="" data-change-kind="empty" aria-hidden="true"${$.attr_class($.clsx(styles().line({ change: "empty" })))}>`);
            $.push_element($$renderer3, "div", 52, 10);
            $$renderer3.push(`<span data-diff-marker=""${$.attr_class($.clsx(styles().marker()))}>`);
            $.push_element($$renderer3, "span", 58, 12);
            $$renderer3.push(`</span>`);
            $.pop_element();
            $$renderer3.push(`<code>`);
            $.push_element($$renderer3, "code", 58, 66);
            $$renderer3.push(`</code>`);
            $.pop_element();
            $$renderer3.push(`</div>`);
            $.pop_element();
          } else if (row.before === row.after) {
            $$renderer3.push(`<!--[1--><div data-diff-line="" data-change-kind="context" role="listitem"${$.attr_class($.clsx(styles().line({ change: "context" })))}>`);
            $.push_element($$renderer3, "div", 61, 10);
            $$renderer3.push(`<span data-diff-marker="" aria-hidden="true"${$.attr_class($.clsx(styles().marker()))}>`);
            $.push_element($$renderer3, "span", 67, 12);
            $$renderer3.push(`</span>`);
            $.pop_element();
            $$renderer3.push(`<code>`);
            $.push_element($$renderer3, "code", 68, 20);
            $$renderer3.push(`${$.escape(row.before)}</code>`);
            $.pop_element();
            $$renderer3.push(`</div>`);
            $.pop_element();
          } else {
            $$renderer3.push(`<!--[-1--><div data-diff-line="" data-change-kind="removal" role="listitem"${$.attr("aria-label", `Removed: ${row.before}`)}${$.attr_class($.clsx(styles().line({ change: "removal" })))}>`);
            $.push_element($$renderer3, "div", 71, 10);
            $$renderer3.push(`<span data-diff-marker="" aria-hidden="true"${$.attr_class($.clsx(styles().marker()))}>`);
            $.push_element($$renderer3, "span", 78, 12);
            $$renderer3.push(`\u2212</span>`);
            $.pop_element();
            $$renderer3.push(`<code>`);
            $.push_element($$renderer3, "code", 80, 13);
            $$renderer3.push(`${$.escape(row.before)}</code>`);
            $.pop_element();
            $$renderer3.push(`</div>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]-->`);
        }
        $$renderer3.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer3.push(`</section>`);
        $.pop_element();
      }
      $.prevent_snippet_stringification(afterPane);
      function afterPane($$renderer3) {
        $.validate_snippet_args($$renderer3);
        $$renderer3.push(`<section data-diff-pane="after"${$.attr("aria-label", afterLabel)}${$.attr_class($.clsx(styles().pane()))}>`);
        $.push_element($$renderer3, "section", 89, 2);
        $$renderer3.push(`<div data-diff-pane-heading="" aria-hidden="true"${$.attr_class($.clsx(styles().heading()))}>`);
        $.push_element($$renderer3, "div", 90, 4);
        $$renderer3.push(`${$.escape(afterLabel)}</div>`);
        $.pop_element();
        $$renderer3.push(` <div role="list" tabindex="0"${$.attr("aria-label", afterLabel)}${$.attr_class($.clsx(styles().lines()))}>`);
        $.push_element($$renderer3, "div", 94, 4);
        $$renderer3.push(`<!--[-->`);
        const each_array_1 = $.ensure_array_like(rows);
        for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
          let row = each_array_1[$$index_1];
          if (row.after === void 0) {
            $$renderer3.push(`<!--[0--><div data-diff-line="" data-change-kind="empty" aria-hidden="true"${$.attr_class($.clsx(styles().line({ change: "empty" })))}>`);
            $.push_element($$renderer3, "div", 102, 10);
            $$renderer3.push(`<span data-diff-marker=""${$.attr_class($.clsx(styles().marker()))}>`);
            $.push_element($$renderer3, "span", 108, 12);
            $$renderer3.push(`</span>`);
            $.pop_element();
            $$renderer3.push(`<code>`);
            $.push_element($$renderer3, "code", 108, 66);
            $$renderer3.push(`</code>`);
            $.pop_element();
            $$renderer3.push(`</div>`);
            $.pop_element();
          } else if (row.before === row.after) {
            $$renderer3.push(`<!--[1--><div data-diff-line="" data-change-kind="context" role="listitem"${$.attr_class($.clsx(styles().line({ change: "context" })))}>`);
            $.push_element($$renderer3, "div", 111, 10);
            $$renderer3.push(`<span data-diff-marker="" aria-hidden="true"${$.attr_class($.clsx(styles().marker()))}>`);
            $.push_element($$renderer3, "span", 117, 12);
            $$renderer3.push(`</span>`);
            $.pop_element();
            $$renderer3.push(`<code>`);
            $.push_element($$renderer3, "code", 118, 20);
            $$renderer3.push(`${$.escape(row.after)}</code>`);
            $.pop_element();
            $$renderer3.push(`</div>`);
            $.pop_element();
          } else {
            $$renderer3.push(`<!--[-1--><div data-diff-line="" data-change-kind="addition" role="listitem"${$.attr("aria-label", `Added: ${row.after}`)}${$.attr_class($.clsx(styles().line({ change: "addition" })))}>`);
            $.push_element($$renderer3, "div", 121, 10);
            $$renderer3.push(`<span data-diff-marker="" aria-hidden="true"${$.attr_class($.clsx(styles().marker()))}>`);
            $.push_element($$renderer3, "span", 128, 12);
            $$renderer3.push(`+</span>`);
            $.pop_element();
            $$renderer3.push(`<code>`);
            $.push_element($$renderer3, "code", 130, 13);
            $$renderer3.push(`${$.escape(row.after)}</code>`);
            $.pop_element();
            $$renderer3.push(`</div>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]-->`);
        }
        $$renderer3.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer3.push(`</section>`);
        $.pop_element();
      }
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-diff": true,
        "data-mode": mode,
        role: "region",
        "aria-label": label,
        class: $.clsx(styles().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 138, 0);
      if (mode === "side-by-side") {
        $$renderer2.push("<!--[0-->");
        SplitView($$renderer2, {
          start: beforePane,
          end: afterPane,
          label: separatorLabel,
          class: styles().split()
        });
      } else {
        $$renderer2.push(`<!--[-1--><div role="list" tabindex="0"${$.attr("aria-label", label)}${$.attr_class($.clsx(styles().lines()))}>`);
        $.push_element($$renderer2, "div", 155, 4);
        $$renderer2.push(`<!--[-->`);
        const each_array_2 = $.ensure_array_like(rows);
        for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
          let row = each_array_2[$$index_2];
          if (row.before !== void 0 && row.before === row.after) {
            $$renderer2.push(`<!--[0--><div data-diff-line="" data-change-kind="context" role="listitem"${$.attr_class($.clsx(styles().line({ change: "context" })))}>`);
            $.push_element($$renderer2, "div", 158, 10);
            $$renderer2.push(`<span data-diff-marker="" aria-hidden="true"${$.attr_class($.clsx(styles().marker()))}>`);
            $.push_element($$renderer2, "span", 164, 12);
            $$renderer2.push(`</span>`);
            $.pop_element();
            $$renderer2.push(`<code>`);
            $.push_element($$renderer2, "code", 165, 20);
            $$renderer2.push(`${$.escape(row.before)}</code>`);
            $.pop_element();
            $$renderer2.push(`</div>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
            if (row.before !== void 0) {
              $$renderer2.push(`<!--[0--><div data-diff-line="" data-change-kind="removal" role="listitem"${$.attr("aria-label", `Removed: ${row.before}`)}${$.attr_class($.clsx(styles().line({ change: "removal" })))}>`);
              $.push_element($$renderer2, "div", 169, 12);
              $$renderer2.push(`<span data-diff-marker="" aria-hidden="true"${$.attr_class($.clsx(styles().marker()))}>`);
              $.push_element($$renderer2, "span", 176, 14);
              $$renderer2.push(`\u2212</span>`);
              $.pop_element();
              $$renderer2.push(`<code>`);
              $.push_element($$renderer2, "code", 178, 15);
              $$renderer2.push(`${$.escape(row.before)}</code>`);
              $.pop_element();
              $$renderer2.push(`</div>`);
              $.pop_element();
            } else {
              $$renderer2.push("<!--[-1-->");
            }
            $$renderer2.push(`<!--]--> `);
            if (row.after !== void 0) {
              $$renderer2.push(`<!--[0--><div data-diff-line="" data-change-kind="addition" role="listitem"${$.attr("aria-label", `Added: ${row.after}`)}${$.attr_class($.clsx(styles().line({ change: "addition" })))}>`);
              $.push_element($$renderer2, "div", 182, 12);
              $$renderer2.push(`<span data-diff-marker="" aria-hidden="true"${$.attr_class($.clsx(styles().marker()))}>`);
              $.push_element($$renderer2, "span", 189, 14);
              $$renderer2.push(`+</span>`);
              $.pop_element();
              $$renderer2.push(`<code>`);
              $.push_element($$renderer2, "code", 191, 15);
              $$renderer2.push(`${$.escape(row.after)}</code>`);
              $.pop_element();
              $$renderer2.push(`</div>`);
              $.pop_element();
            } else {
              $$renderer2.push("<!--[-1-->");
            }
            $$renderer2.push(`<!--]-->`);
          }
          $$renderer2.push(`<!--]-->`);
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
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
  Diff_default as default
};
