KeyValueExplorer[$.FILENAME] = "kits/data/src/KeyValueExplorer.svelte";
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
  $$renderer.component(
    ($$renderer2) => {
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
        $$renderer3.push(`<section data-key-value-explorer=""${$.attr("aria-label", label)}${$.attr_class(`@container ${styles.root} ${className}`)}>`);
        $.push_element($$renderer3, "section", 40, 0);
        $$renderer3.push(`<div${$.attr_class($.clsx(styles.toolbar))}>`);
        $.push_element($$renderer3, "div", 45, 2);
        $$renderer3.push(`<!--[-->`);
        const each_array = $.ensure_array_like(["tree", "json"]);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let view = each_array[$$index];
          $$renderer3.push(`<button type="button"${$.attr("aria-pressed", mode === view)}${$.attr_class($.clsx(quietControl({
            selected: mode === view,
            class: "px-[var(--reddb-spatial-inset-sm)]"
          })))}>`);
          $.push_element($$renderer3, "button", 46, 36);
          $$renderer3.push(`${$.escape(view === "tree" ? "Tree" : "JSON")}</button>`);
          $.pop_element();
        }
        $$renderer3.push(`<!--]--> <label>`);
        $.push_element($$renderer3, "label", 56, 4);
        $$renderer3.push(`Key prefix `);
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
        $$renderer3.push(`<!----></label>`);
        $.pop_element();
        $$renderer3.push(` `);
        if (prefix) {
          $$renderer3.push("<!--[0-->");
          Button($$renderer3, {
            onclick: () => {
              prefix = "";
              input?.focus();
            },
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->Clear prefix`);
            }),
            $$slots: { default: true }
          });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> <span>`);
        $.push_element($$renderer3, "span", 69, 4);
        $$renderer3.push(`${$.escape(filtered().length)} of ${$.escape(entries.length)} keys${$.escape(context ? ` \xB7 ${context}` : "")}</span>`);
        $.pop_element();
        $$renderer3.push(`</div>`);
        $.pop_element();
        $$renderer3.push(` `);
        if (!entries.length) {
          $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(styles.detail))}>`);
          $.push_element($$renderer3, "p", 75, 23);
          $$renderer3.push(`${$.escape(emptyLabel)}</p>`);
          $.pop_element();
        } else if (!filtered().length) {
          $$renderer3.push(`<!--[1--><p${$.attr_class($.clsx(styles.detail))}>`);
          $.push_element($$renderer3, "p", 76, 29);
          $$renderer3.push(`No keys match prefix.</p>`);
          $.pop_element();
        } else if (mode === "json") {
          $$renderer3.push(`<!--[2--><pre${$.attr_class($.clsx(styles.raw))}>`);
          $.push_element($$renderer3, "pre", 77, 28);
          $$renderer3.push(`${$.escape(JSON.stringify(json(), null, 2))}</pre>`);
          $.pop_element();
        } else {
          $$renderer3.push(`<!--[-1--><div${$.attr_class($.clsx(styles.content))}>`);
          $.push_element($$renderer3, "div", 82, 9);
          $$renderer3.push(`<div${$.attr_class($.clsx(styles.list))} role="region" aria-label="Keys" tabindex="0">`);
          $.push_element($$renderer3, "div", 84, 6);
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
          $$renderer3.push(`<!----></div>`);
          $.pop_element();
          $$renderer3.push(` <div${$.attr_class($.clsx(styles.detail))} role="region" aria-label="Value" tabindex="0">`);
          $.push_element($$renderer3, "div", 97, 6);
          if (active()) {
            $$renderer3.push(`<!--[0--><p>`);
            $.push_element($$renderer3, "p", 98, 20);
            $$renderer3.push(`${$.escape(active().key)}</p>`);
            $.pop_element();
            $$renderer3.push(` <pre${$.attr_class($.clsx(styles.value))}>`);
            $.push_element($$renderer3, "pre", 99, 10);
            $$renderer3.push(`${$.escape(formatValue(active().value))}</pre>`);
            $.pop_element();
          } else {
            $$renderer3.push(`<!--[-1--><p>`);
            $.push_element($$renderer3, "p", 99, 76);
            $$renderer3.push(`Select a key to inspect its value.</p>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]--></div>`);
          $.pop_element();
          $$renderer3.push(`</div>`);
          $.pop_element();
        }
        $$renderer3.push(`<!--]--></section>`);
        $.pop_element();
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
    },
    KeyValueExplorer
  );
}
KeyValueExplorer.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var KeyValueExplorer_default = KeyValueExplorer;
export {
  KeyValueExplorer_default as default
};
