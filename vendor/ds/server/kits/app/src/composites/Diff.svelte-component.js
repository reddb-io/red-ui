import * as $ from "svelte/internal/server";
import SplitView from "../primitives/SplitView.svelte-component.js";
import { diff } from "./diff.variants.js";
function Diff($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    function beforePane($$renderer3) {
      $$renderer3.push(`<section data-diff-pane="before"${$.attr("aria-label", beforeLabel)}${$.attr_class($.clsx(styles().pane()))}><div data-diff-pane-heading="" aria-hidden="true"${$.attr_class($.clsx(styles().heading()))}>${$.escape(beforeLabel)}</div> <div role="list" tabindex="0"${$.attr("aria-label", beforeLabel)}${$.attr_class($.clsx(styles().lines()))}><!--[-->`);
      const each_array = $.ensure_array_like(rows);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let row = each_array[$$index];
        if (row.before === void 0) {
          $$renderer3.push(`<!--[0--><div data-diff-line="" data-change-kind="empty" aria-hidden="true"${$.attr_class($.clsx(styles().line({ change: "empty" })))}><span data-diff-marker=""${$.attr_class($.clsx(styles().marker()))}></span><code></code></div>`);
        } else if (row.before === row.after) {
          $$renderer3.push(`<!--[1--><div data-diff-line="" data-change-kind="context" role="listitem"${$.attr_class($.clsx(styles().line({ change: "context" })))}><span data-diff-marker="" aria-hidden="true"${$.attr_class($.clsx(styles().marker()))}></span><code>${$.escape(row.before)}</code></div>`);
        } else {
          $$renderer3.push(`<!--[-1--><div data-diff-line="" data-change-kind="removal" role="listitem"${$.attr("aria-label", `Removed: ${row.before}`)}${$.attr_class($.clsx(styles().line({ change: "removal" })))}><span data-diff-marker="" aria-hidden="true"${$.attr_class($.clsx(styles().marker()))}>\u2212</span><code>${$.escape(row.before)}</code></div>`);
        }
        $$renderer3.push(`<!--]-->`);
      }
      $$renderer3.push(`<!--]--></div></section>`);
    }
    function afterPane($$renderer3) {
      $$renderer3.push(`<section data-diff-pane="after"${$.attr("aria-label", afterLabel)}${$.attr_class($.clsx(styles().pane()))}><div data-diff-pane-heading="" aria-hidden="true"${$.attr_class($.clsx(styles().heading()))}>${$.escape(afterLabel)}</div> <div role="list" tabindex="0"${$.attr("aria-label", afterLabel)}${$.attr_class($.clsx(styles().lines()))}><!--[-->`);
      const each_array_1 = $.ensure_array_like(rows);
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let row = each_array_1[$$index_1];
        if (row.after === void 0) {
          $$renderer3.push(`<!--[0--><div data-diff-line="" data-change-kind="empty" aria-hidden="true"${$.attr_class($.clsx(styles().line({ change: "empty" })))}><span data-diff-marker=""${$.attr_class($.clsx(styles().marker()))}></span><code></code></div>`);
        } else if (row.before === row.after) {
          $$renderer3.push(`<!--[1--><div data-diff-line="" data-change-kind="context" role="listitem"${$.attr_class($.clsx(styles().line({ change: "context" })))}><span data-diff-marker="" aria-hidden="true"${$.attr_class($.clsx(styles().marker()))}></span><code>${$.escape(row.after)}</code></div>`);
        } else {
          $$renderer3.push(`<!--[-1--><div data-diff-line="" data-change-kind="addition" role="listitem"${$.attr("aria-label", `Added: ${row.after}`)}${$.attr_class($.clsx(styles().line({ change: "addition" })))}><span data-diff-marker="" aria-hidden="true"${$.attr_class($.clsx(styles().marker()))}>+</span><code>${$.escape(row.after)}</code></div>`);
        }
        $$renderer3.push(`<!--]-->`);
      }
      $$renderer3.push(`<!--]--></div></section>`);
    }
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-diff": true,
      "data-mode": mode,
      role: "region",
      "aria-label": label,
      class: $.clsx(styles().root({ class: className }))
    })}>`);
    if (mode === "side-by-side") {
      $$renderer2.push("<!--[0-->");
      SplitView($$renderer2, {
        start: beforePane,
        end: afterPane,
        label: separatorLabel,
        class: styles().split()
      });
    } else {
      $$renderer2.push(`<!--[-1--><div role="list" tabindex="0"${$.attr("aria-label", label)}${$.attr_class($.clsx(styles().lines()))}><!--[-->`);
      const each_array_2 = $.ensure_array_like(rows);
      for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
        let row = each_array_2[$$index_2];
        if (row.before !== void 0 && row.before === row.after) {
          $$renderer2.push(`<!--[0--><div data-diff-line="" data-change-kind="context" role="listitem"${$.attr_class($.clsx(styles().line({ change: "context" })))}><span data-diff-marker="" aria-hidden="true"${$.attr_class($.clsx(styles().marker()))}></span><code>${$.escape(row.before)}</code></div>`);
        } else {
          $$renderer2.push("<!--[-1-->");
          if (row.before !== void 0) {
            $$renderer2.push(`<!--[0--><div data-diff-line="" data-change-kind="removal" role="listitem"${$.attr("aria-label", `Removed: ${row.before}`)}${$.attr_class($.clsx(styles().line({ change: "removal" })))}><span data-diff-marker="" aria-hidden="true"${$.attr_class($.clsx(styles().marker()))}>\u2212</span><code>${$.escape(row.before)}</code></div>`);
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--> `);
          if (row.after !== void 0) {
            $$renderer2.push(`<!--[0--><div data-diff-line="" data-change-kind="addition" role="listitem"${$.attr("aria-label", `Added: ${row.after}`)}${$.attr_class($.clsx(styles().line({ change: "addition" })))}><span data-diff-marker="" aria-hidden="true"${$.attr_class($.clsx(styles().marker()))}>+</span><code>${$.escape(row.after)}</code></div>`);
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]-->`);
        }
        $$renderer2.push(`<!--]-->`);
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  Diff as default
};
