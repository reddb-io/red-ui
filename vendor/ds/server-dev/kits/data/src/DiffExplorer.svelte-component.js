DiffExplorer[$.FILENAME] = "kits/data/src/DiffExplorer.svelte";
import * as $ from "svelte/internal/server";
import { Checkbox, Input, quietControl } from "@reddb-io/design-system/base";
import {
  explorerFields,
  filterExplorerEntries,
  formatExplorerValue,
  summarizeExplorerEntries
} from "./diff-explorer.js";
import { explorerClasses as styles } from "./diff-explorer.variants.js";
import {
  explorerFields as explorerFields2,
  filterExplorerEntries as filterExplorerEntries2,
  formatExplorerValue as formatExplorerValue2,
  summarizeExplorerEntries as summarizeExplorerEntries2
} from "./diff-explorer.js";
function DiffExplorer($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        entries,
        context,
        emptyLabel = "No changes to inspect.",
        class: className = ""
      } = $$props;
      let mode = "summary";
      let filter = "";
      let filterInput = void 0;
      let selected = null;
      let showUnchanged = false;
      const filtered = $.derived(() => filterExplorerEntries(entries, filter));
      const summary = $.derived(() => summarizeExplorerEntries(entries));
      const active = $.derived(() => filtered().find((entry) => entry.id === selected) ?? filtered()[0] ?? null);
      const fields = $.derived(() => active() ? explorerFields(active()) : []);
      const visible = $.derived(() => showUnchanged ? fields() : fields().filter((field) => field.status !== "unchanged"));
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $$renderer3.push(`<section data-diff-explorer=""${$.attr("aria-label", label)}${$.attr_class(`@container ${styles.root} ${className}`)}>`);
        $.push_element($$renderer3, "section", 26, 0);
        if (entries.length === 0) {
          $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(styles.detail))}>`);
          $.push_element($$renderer3, "p", 28, 4);
          $$renderer3.push(`${$.escape(emptyLabel)}</p>`);
          $.pop_element();
        } else {
          $$renderer3.push(`<!--[-1--><div${$.attr_class($.clsx(styles.toolbar))}>`);
          $.push_element($$renderer3, "div", 30, 4);
          $$renderer3.push(`<button type="button"${$.attr_class($.clsx(quietControl({
            selected: mode === "summary",
            class: "px-[var(--reddb-spatial-inset-sm)]"
          })))}${$.attr("aria-pressed", mode === "summary")}>`);
          $.push_element($$renderer3, "button", 31, 6);
          $$renderer3.push(`Diff</button>`);
          $.pop_element();
          $$renderer3.push(` <button type="button"${$.attr_class($.clsx(quietControl({
            selected: mode === "raw",
            class: "px-[var(--reddb-spatial-inset-sm)]"
          })))}${$.attr("aria-pressed", mode === "raw")}>`);
          $.push_element($$renderer3, "button", 32, 6);
          $$renderer3.push(`Raw</button>`);
          $.pop_element();
          $$renderer3.push(` <label>`);
          $.push_element($$renderer3, "label", 33, 6);
          $$renderer3.push(`Filter `);
          Input($$renderer3, {
            type: "search",
            "aria-label": "Filter",
            get value() {
              return filter;
            },
            set value($$value) {
              filter = $$value;
              $$settled = false;
            },
            get ref() {
              return filterInput;
            },
            set ref($$value) {
              filterInput = $$value;
              $$settled = false;
            }
          });
          $$renderer3.push(`<!----></label>`);
          $.pop_element();
          $$renderer3.push(` `);
          if (filter) {
            $$renderer3.push(`<!--[0--><button type="button"${$.attr_class($.clsx(quietControl({ class: "px-[var(--reddb-spatial-inset-sm)]" })))}>`);
            $.push_element($$renderer3, "button", 34, 18);
            $$renderer3.push(`Clear filter</button>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> <!--[-->`);
          const each_array = $.ensure_array_like(summary());
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let [change, count] = each_array[$$index];
            $$renderer3.push(`<span>`);
            $.push_element($$renderer3, "span", 35, 49);
            $$renderer3.push(`${$.escape(change)} ${$.escape(count)}</span>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]--> `);
          if (context) {
            $$renderer3.push(`<!--[0--><span${$.attr_class($.clsx(styles.muted))}>`);
            $.push_element($$renderer3, "span", 36, 19);
            $$renderer3.push(`${$.escape(context)}</span>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
          $.pop_element();
          $$renderer3.push(` `);
          if (filtered().length === 0) {
            $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(styles.detail))}>`);
            $.push_element($$renderer3, "p", 39, 6);
            $$renderer3.push(`No changes match the filter.</p>`);
            $.pop_element();
          } else if (mode === "raw") {
            $$renderer3.push(`<!--[1--><pre${$.attr_class($.clsx(styles.raw))}>`);
            $.push_element($$renderer3, "pre", 41, 6);
            $$renderer3.push(`${$.escape(formatExplorerValue(filtered().map((entry) => entry.raw)))}</pre>`);
            $.pop_element();
          } else {
            $$renderer3.push(`<!--[-1--><div${$.attr_class($.clsx(styles.content))}>`);
            $.push_element($$renderer3, "div", 43, 6);
            $$renderer3.push(`<div${$.attr_class($.clsx(styles.list))} role="region" aria-label="Changes" tabindex="0">`);
            $.push_element($$renderer3, "div", 45, 8);
            $$renderer3.push(`<!--[-->`);
            const each_array_1 = $.ensure_array_like(filtered());
            for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
              let entry = each_array_1[$$index_1];
              $$renderer3.push(`<button type="button"${$.attr_class($.clsx(quietControl({
                selected: active()?.id === entry.id,
                focus: "inset",
                class: styles.row
              })))}${$.attr("aria-pressed", active()?.id === entry.id)}>`);
              $.push_element($$renderer3, "button", 47, 12);
              $$renderer3.push(`<span>`);
              $.push_element($$renderer3, "span", 48, 14);
              $$renderer3.push(`${$.escape(entry.change)}</span>`);
              $.pop_element();
              $$renderer3.push(`<span>`);
              $.push_element($$renderer3, "span", 48, 41);
              $$renderer3.push(`${$.escape(entry.entityId ?? entry.id)}</span>`);
              $.pop_element();
              if (entry.group) {
                $$renderer3.push(`<!--[0--><span${$.attr_class($.clsx(styles.muted))}>`);
                $.push_element($$renderer3, "span", 48, 99);
                $$renderer3.push(`${$.escape(entry.group)}</span>`);
                $.pop_element();
              } else {
                $$renderer3.push("<!--[-1-->");
              }
              $$renderer3.push(`<!--]-->`);
              if (entry.note) {
                $$renderer3.push(`<!--[0--><span>`);
                $.push_element($$renderer3, "span", 48, 167);
                $$renderer3.push(`${$.escape(entry.note)}</span>`);
                $.pop_element();
              } else {
                $$renderer3.push("<!--[-1-->");
              }
              $$renderer3.push(`<!--]--></button>`);
              $.pop_element();
            }
            $$renderer3.push(`<!--]--></div>`);
            $.pop_element();
            $$renderer3.push(` `);
            if (active()) {
              $$renderer3.push(`<!--[0--><div${$.attr_class($.clsx(styles.detail))} role="region" aria-label="Change details" tabindex="0">`);
              $.push_element($$renderer3, "div", 54, 10);
              $$renderer3.push(`<p>`);
              $.push_element($$renderer3, "p", 55, 12);
              $$renderer3.push(`${$.escape(active().change)} \xB7 ${$.escape(active().entityId ?? active().id)}`);
              if (active().group) {
                $$renderer3.push(`<!--[0-->\xB7 ${$.escape(active().group)}`);
              } else {
                $$renderer3.push("<!--[-1-->");
              }
              $$renderer3.push(`<!--]--></p>`);
              $.pop_element();
              $$renderer3.push(` `);
              if (active().note) {
                $$renderer3.push(`<!--[0--><p>`);
                $.push_element($$renderer3, "p", 56, 29);
                $$renderer3.push(`${$.escape(active().note)}</p>`);
                $.pop_element();
              } else {
                $$renderer3.push("<!--[-1-->");
              }
              $$renderer3.push(`<!--]--> `);
              if (fields().length > 0) {
                $$renderer3.push("<!--[0-->");
                Checkbox($$renderer3, {
                  label: "Show unchanged fields",
                  get checked() {
                    return showUnchanged;
                  },
                  set checked($$value) {
                    showUnchanged = $$value;
                    $$settled = false;
                  }
                });
                $$renderer3.push(`<!----> <p>`);
                $.push_element($$renderer3, "p", 59, 14);
                $$renderer3.push(`${$.escape(visible().length)}/${$.escape(fields().length)} fields</p>`);
                $.pop_element();
                $$renderer3.push(` `);
                if (visible().length === 0) {
                  $$renderer3.push(`<!--[0--><p>`);
                  $.push_element($$renderer3, "p", 60, 40);
                  $$renderer3.push(`No changed fields in this row.</p>`);
                  $.pop_element();
                } else {
                  $$renderer3.push(`<!--[-1--><div role="region" aria-label="Field comparison" tabindex="0" class="max-w-full shrink-0 overflow-x-auto">`);
                  $.push_element($$renderer3, "div", 62, 16);
                  $$renderer3.push(`<table class="w-full min-w-max text-left">`);
                  $.push_element($$renderer3, "table", 63, 18);
                  $$renderer3.push(`<caption class="sr-only">`);
                  $.push_element($$renderer3, "caption", 63, 60);
                  $$renderer3.push(`Field comparison</caption>`);
                  $.pop_element();
                  $$renderer3.push(`<thead>`);
                  $.push_element($$renderer3, "thead", 63, 111);
                  $$renderer3.push(`<tr>`);
                  $.push_element($$renderer3, "tr", 63, 118);
                  $$renderer3.push(`<th scope="col"${$.attr_class($.clsx(styles.cell))}>`);
                  $.push_element($$renderer3, "th", 63, 122);
                  $$renderer3.push(`Status</th>`);
                  $.pop_element();
                  $$renderer3.push(`<th scope="col"${$.attr_class($.clsx(styles.cell))}>`);
                  $.push_element($$renderer3, "th", 63, 169);
                  $$renderer3.push(`Field</th>`);
                  $.pop_element();
                  $$renderer3.push(`<th scope="col"${$.attr_class($.clsx(styles.cell))}>`);
                  $.push_element($$renderer3, "th", 63, 215);
                  $$renderer3.push(`Before</th>`);
                  $.pop_element();
                  $$renderer3.push(`<th scope="col"${$.attr_class($.clsx(styles.cell))}>`);
                  $.push_element($$renderer3, "th", 63, 262);
                  $$renderer3.push(`After</th>`);
                  $.pop_element();
                  $$renderer3.push(`</tr>`);
                  $.pop_element();
                  $$renderer3.push(`</thead>`);
                  $.pop_element();
                  $$renderer3.push(`<tbody>`);
                  $.push_element($$renderer3, "tbody", 64, 20);
                  $$renderer3.push(`<!--[-->`);
                  const each_array_2 = $.ensure_array_like(visible());
                  for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
                    let field = each_array_2[$$index_2];
                    $$renderer3.push(`<tr>`);
                    $.push_element($$renderer3, "tr", 64, 65);
                    $$renderer3.push(`<td${$.attr_class($.clsx(styles.cell))}>`);
                    $.push_element($$renderer3, "td", 64, 69);
                    $$renderer3.push(`${$.escape(field.status)}</td>`);
                    $.pop_element();
                    $$renderer3.push(`<th scope="row"${$.attr_class($.clsx(styles.cell))}>`);
                    $.push_element($$renderer3, "th", 64, 112);
                    $$renderer3.push(`${$.escape(field.field)}</th>`);
                    $.pop_element();
                    $$renderer3.push(`<td${$.attr_class($.clsx(styles.cell))}>`);
                    $.push_element($$renderer3, "td", 64, 166);
                    $$renderer3.push(`<pre${$.attr_class($.clsx(styles.value))}>`);
                    $.push_element($$renderer3, "pre", 64, 190);
                    $$renderer3.push(`${$.escape(formatExplorerValue(field.before))}</pre>`);
                    $.pop_element();
                    $$renderer3.push(`</td>`);
                    $.pop_element();
                    $$renderer3.push(`<td${$.attr_class($.clsx(styles.cell))}>`);
                    $.push_element($$renderer3, "td", 64, 262);
                    $$renderer3.push(`<pre${$.attr_class($.clsx(styles.value))}>`);
                    $.push_element($$renderer3, "pre", 64, 286);
                    $$renderer3.push(`${$.escape(formatExplorerValue(field.after))}</pre>`);
                    $.pop_element();
                    $$renderer3.push(`</td>`);
                    $.pop_element();
                    $$renderer3.push(`</tr>`);
                    $.pop_element();
                  }
                  $$renderer3.push(`<!--]--></tbody>`);
                  $.pop_element();
                  $$renderer3.push(`</table>`);
                  $.pop_element();
                  $$renderer3.push(`</div>`);
                  $.pop_element();
                }
                $$renderer3.push(`<!--]-->`);
              } else {
                $$renderer3.push("<!--[-1-->");
              }
              $$renderer3.push(`<!--]--> <p>`);
              $.push_element($$renderer3, "p", 68, 12);
              $$renderer3.push(`Full before</p>`);
              $.pop_element();
              $$renderer3.push(`<pre${$.attr_class($.clsx(styles.value))}>`);
              $.push_element($$renderer3, "pre", 68, 30);
              $$renderer3.push(`${$.escape(formatExplorerValue(active().before))}</pre>`);
              $.pop_element();
              $$renderer3.push(` <p>`);
              $.push_element($$renderer3, "p", 69, 12);
              $$renderer3.push(`Full after</p>`);
              $.pop_element();
              $$renderer3.push(`<pre${$.attr_class($.clsx(styles.value))}>`);
              $.push_element($$renderer3, "pre", 69, 29);
              $$renderer3.push(`${$.escape(formatExplorerValue(active().after))}</pre>`);
              $.pop_element();
              $$renderer3.push(`</div>`);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--></div>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]-->`);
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
    DiffExplorer
  );
}
DiffExplorer.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var DiffExplorer_default = DiffExplorer;
export {
  DiffExplorer_default as default,
  explorerFields2 as explorerFields,
  filterExplorerEntries2 as filterExplorerEntries,
  formatExplorerValue2 as formatExplorerValue,
  summarizeExplorerEntries2 as summarizeExplorerEntries
};
