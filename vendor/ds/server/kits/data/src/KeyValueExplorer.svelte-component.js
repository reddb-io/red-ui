import * as $ from "svelte/internal/server";
import { Button, Input, quietControl } from "@reddb-io/design-system/base";
import TreeView from "./TreeView.svelte-component.js";
import {
  filterKvEntries,
  kvTreeNodes,
  kvExpandedIds,
  kvEntryAt,
  materializeKvJson,
  formatValue
} from "./key-value-explorer.js";
import { explorerClasses as styles } from "./diff-explorer.variants.js";
function KeyValueExplorer($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      entries,
      context,
      emptyLabel = "No keys to inspect.",
      class: className = ""
    } = $$props;
    let mode = "tree";
    let prefix = "";
    let selected = null;
    let input = void 0;
    let expanded = void 0;
    const filtered = $.derived(() => filterKvEntries(entries, prefix));
    const nodes = $.derived(() => kvTreeNodes(filtered()));
    const active = $.derived(() => kvEntryAt(filtered(), selected));
    const json = $.derived(() => materializeKvJson(entries, prefix.trim()));
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<section data-key-value-explorer=""${$.attr("aria-label", label)}${$.attr_class(`@container ${styles.root} ${className}`)}><div${$.attr_class($.clsx(styles.toolbar))}><!--[-->`);
      const each_array = $.ensure_array_like(["tree", "json"]);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let view = each_array[$$index];
        $$renderer3.push(`<button type="button"${$.attr("aria-pressed", mode === view)}${$.attr_class($.clsx(quietControl({
          selected: mode === view,
          class: "px-[var(--reddb-spatial-inset-sm)]"
        })))}>${$.escape(view === "tree" ? "Tree" : "JSON")}</button>`);
      }
      $$renderer3.push(`<!--]--> <label>Key prefix `);
      Input($$renderer3, {
        "aria-label": "Key prefix",
        get value() {
          return prefix;
        },
        set value($$value) {
          prefix = $$value;
          $$settled = false;
        },
        get ref() {
          return input;
        },
        set ref($$value) {
          input = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----></label> `);
      if (prefix) {
        $$renderer3.push("<!--[0-->");
        Button($$renderer3, {
          onclick: () => {
            prefix = "";
            input?.focus();
          },
          children: ($$renderer4) => {
            $$renderer4.push(`<!---->Clear prefix`);
          },
          $$slots: { default: true }
        });
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> <span>${$.escape(filtered().length)} of ${$.escape(entries.length)} keys${$.escape(context ? ` \xB7 ${context}` : "")}</span></div> `);
      if (!entries.length) {
        $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(styles.detail))}>${$.escape(emptyLabel)}</p>`);
      } else if (!filtered().length) {
        $$renderer3.push(`<!--[1--><p${$.attr_class($.clsx(styles.detail))}>No keys match prefix.</p>`);
      } else if (mode === "json") {
        $$renderer3.push(`<!--[2--><pre${$.attr_class($.clsx(styles.raw))}>${$.escape(JSON.stringify(json(), null, 2))}</pre>`);
      } else {
        $$renderer3.push(`<!--[-1--><div${$.attr_class($.clsx(styles.content))}><div${$.attr_class($.clsx(styles.list))} role="region" aria-label="Keys" tabindex="0">`);
        TreeView($$renderer3, {
          label: "Keys",
          nodes: nodes(),
          expanded: expanded ?? kvExpandedIds(nodes()),
          onexpandedchange: (value) => expanded = value,
          selected: active() ? selected : null,
          onselectedchange: (id) => selected = id,
          renamable: false,
          reorderable: false
        });
        $$renderer3.push(`<!----></div> <div${$.attr_class($.clsx(styles.detail))} role="region" aria-label="Value" tabindex="0">`);
        if (active()) {
          $$renderer3.push(`<!--[0--><p>${$.escape(active().key)}</p> <pre${$.attr_class($.clsx(styles.value))}>${$.escape(formatValue(active().value))}</pre>`);
        } else {
          $$renderer3.push(`<!--[-1--><p>Select a key to inspect its value.</p>`);
        }
        $$renderer3.push(`<!--]--></div></div>`);
      }
      $$renderer3.push(`<!--]--></section>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
  });
}
export {
  KeyValueExplorer as default
};
