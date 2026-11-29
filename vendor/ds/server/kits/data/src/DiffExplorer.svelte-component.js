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
  $$renderer.component(($$renderer2) => {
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
      if (entries.length === 0) {
        $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(styles.detail))}>${$.escape(emptyLabel)}</p>`);
      } else {
        $$renderer3.push(`<!--[-1--><div${$.attr_class($.clsx(styles.toolbar))}><button type="button"${$.attr_class($.clsx(quietControl({
          selected: mode === "summary",
          class: "px-[var(--reddb-spatial-inset-sm)]"
        })))}${$.attr("aria-pressed", mode === "summary")}>Diff</button> <button type="button"${$.attr_class($.clsx(quietControl({
          selected: mode === "raw",
          class: "px-[var(--reddb-spatial-inset-sm)]"
        })))}${$.attr("aria-pressed", mode === "raw")}>Raw</button> <label>Filter `);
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
        $$renderer3.push(`<!----></label> `);
        if (filter) {
          $$renderer3.push(`<!--[0--><button type="button"${$.attr_class($.clsx(quietControl({ class: "px-[var(--reddb-spatial-inset-sm)]" })))}>Clear filter</button>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> <!--[-->`);
        const each_array = $.ensure_array_like(summary());
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let [change, count] = each_array[$$index];
          $$renderer3.push(`<span>${$.escape(change)} ${$.escape(count)}</span>`);
        }
        $$renderer3.push(`<!--]--> `);
        if (context) {
          $$renderer3.push(`<!--[0--><span${$.attr_class($.clsx(styles.muted))}>${$.escape(context)}</span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div> `);
        if (filtered().length === 0) {
          $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(styles.detail))}>No changes match the filter.</p>`);
        } else if (mode === "raw") {
          $$renderer3.push(`<!--[1--><pre${$.attr_class($.clsx(styles.raw))}>${$.escape(formatExplorerValue(filtered().map((entry) => entry.raw)))}</pre>`);
        } else {
          $$renderer3.push(`<!--[-1--><div${$.attr_class($.clsx(styles.content))}><div${$.attr_class($.clsx(styles.list))} role="region" aria-label="Changes" tabindex="0"><!--[-->`);
          const each_array_1 = $.ensure_array_like(filtered());
          for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
            let entry = each_array_1[$$index_1];
            $$renderer3.push(`<button type="button"${$.attr_class($.clsx(quietControl({
              selected: active()?.id === entry.id,
              focus: "inset",
              class: styles.row
            })))}${$.attr("aria-pressed", active()?.id === entry.id)}><span>${$.escape(entry.change)}</span><span>${$.escape(entry.entityId ?? entry.id)}</span>`);
            if (entry.group) {
              $$renderer3.push(`<!--[0--><span${$.attr_class($.clsx(styles.muted))}>${$.escape(entry.group)}</span>`);
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]-->`);
            if (entry.note) {
              $$renderer3.push(`<!--[0--><span>${$.escape(entry.note)}</span>`);
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--></button>`);
          }
          $$renderer3.push(`<!--]--></div> `);
          if (active()) {
            $$renderer3.push(`<!--[0--><div${$.attr_class($.clsx(styles.detail))} role="region" aria-label="Change details" tabindex="0"><p>${$.escape(active().change)} \xB7 ${$.escape(active().entityId ?? active().id)}`);
            if (active().group) {
              $$renderer3.push(`<!--[0-->\xB7 ${$.escape(active().group)}`);
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--></p> `);
            if (active().note) {
              $$renderer3.push(`<!--[0--><p>${$.escape(active().note)}</p>`);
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
              $$renderer3.push(`<!----> <p>${$.escape(visible().length)}/${$.escape(fields().length)} fields</p> `);
              if (visible().length === 0) {
                $$renderer3.push(`<!--[0--><p>No changed fields in this row.</p>`);
              } else {
                $$renderer3.push(`<!--[-1--><div role="region" aria-label="Field comparison" tabindex="0" class="max-w-full shrink-0 overflow-x-auto"><table class="w-full min-w-max text-left"><caption class="sr-only">Field comparison</caption><thead><tr><th scope="col"${$.attr_class($.clsx(styles.cell))}>Status</th><th scope="col"${$.attr_class($.clsx(styles.cell))}>Field</th><th scope="col"${$.attr_class($.clsx(styles.cell))}>Before</th><th scope="col"${$.attr_class($.clsx(styles.cell))}>After</th></tr></thead><tbody><!--[-->`);
                const each_array_2 = $.ensure_array_like(visible());
                for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
                  let field = each_array_2[$$index_2];
                  $$renderer3.push(`<tr><td${$.attr_class($.clsx(styles.cell))}>${$.escape(field.status)}</td><th scope="row"${$.attr_class($.clsx(styles.cell))}>${$.escape(field.field)}</th><td${$.attr_class($.clsx(styles.cell))}><pre${$.attr_class($.clsx(styles.value))}>${$.escape(formatExplorerValue(field.before))}</pre></td><td${$.attr_class($.clsx(styles.cell))}><pre${$.attr_class($.clsx(styles.value))}>${$.escape(formatExplorerValue(field.after))}</pre></td></tr>`);
                }
                $$renderer3.push(`<!--]--></tbody></table></div>`);
              }
              $$renderer3.push(`<!--]-->`);
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--> <p>Full before</p><pre${$.attr_class($.clsx(styles.value))}>${$.escape(formatExplorerValue(active().before))}</pre> <p>Full after</p><pre${$.attr_class($.clsx(styles.value))}>${$.escape(formatExplorerValue(active().after))}</pre></div>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
        }
        $$renderer3.push(`<!--]-->`);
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
  DiffExplorer as default,
  explorerFields2 as explorerFields,
  filterExplorerEntries2 as filterExplorerEntries,
  formatExplorerValue2 as formatExplorerValue,
  summarizeExplorerEntries2 as summarizeExplorerEntries
};
