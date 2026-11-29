import * as $ from "svelte/internal/server";
import { Button, Heading, Input, Tabs } from "@reddb-io/design-system/base";
import { tick } from "svelte";
import { quietControl } from "@reddb-io/design-system/base";
import { filterDocuments, presentDocument, visibleDocumentIndex } from "./document.js";
import {
  documentBody,
  documentFields,
  documentRaw,
  extractDocumentSummary,
  filterDocuments as filterDocuments2,
  formatDocumentValue,
  visibleDocumentIndex as visibleDocumentIndex2,
  presentDocument as presentDocument2
} from "./document.js";
function DocumentViewer($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      documents,
      present = presentDocument,
      label = "Documents",
      selected: controlledSelected,
      onselect,
      onSelected,
      mode: controlledMode,
      onmodechange,
      onMode,
      empty,
      class: className = ""
    } = $$props;
    let query = "";
    let filterInput = void 0;
    let localSelected = 0;
    let localMode = "body";
    const items = $.derived(() => filterDocuments(documents, query, present));
    const activeMode = $.derived(() => controlledMode ?? localMode);
    const activeIndex = $.derived(() => visibleDocumentIndex(items(), resolveSelectedIndex(controlledSelected === void 0 ? localSelected : controlledSelected)));
    const activeDocument = $.derived(() => activeIndex() === null ? void 0 : documents[activeIndex()]);
    const activePresentation = $.derived(() => activeDocument() && activeIndex() !== null ? present(activeDocument(), activeIndex()) : void 0);
    const activeSummary = $.derived(() => activePresentation()?.summary);
    function resolveSelectedIndex(selected) {
      if (selected === null) return null;
      if (typeof selected === "number") {
        return selected >= 0 && selected < documents.length ? selected : null;
      }
      const index = documents.findIndex((document, documentIndex) => present(document, documentIndex).summary.id === selected);
      return index < 0 ? null : index;
    }
    function clearFilter() {
      query = "";
      void tick().then(() => filterInput?.focus());
    }
    function select(item) {
      localSelected = item.index;
      onselect?.(item.document, item.index);
      onSelected?.(item.document, item.index);
    }
    function setMode(mode) {
      localMode = mode;
      onmodechange?.(mode);
      onMode?.(mode);
    }
    const modes = [
      { value: "body", label: "Body" },
      { value: "fields", label: "Fields" },
      { value: "raw", label: "Raw" }
    ];
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<section data-document-viewer=""${$.attr("data-document-mode", activeMode())}${$.attr("aria-label", label)}${$.attr_class($.clsx(`@container/document-viewer min-h-0 w-full overflow-hidden rounded-lg border border-muted bg-transparent text-foreground ${className}`.trim()))}><div data-document-panes="" class="grid min-h-0 grid-cols-1 @2xl/document-viewer:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"><div class="min-w-0 border-b border-muted @2xl/document-viewer:border-r"><div class="border-b border-muted p-[var(--reddb-spatial-inset-sm)]">`);
      Input($$renderer3, {
        "aria-label": "Filter documents",
        type: "search",
        placeholder: "Filter documents",
        class: "w-full",
        get value() {
          return query;
        },
        set value($$value) {
          query = $$value;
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
      $$renderer3.push(`<!----></div> `);
      if (items().length) {
        $$renderer3.push(`<!--[0--><div role="listbox"${$.attr("aria-label", `${label} list`)} class="max-h-full overflow-y-auto p-[var(--reddb-spatial-inset-sm)]"><!--[-->`);
        const each_array = $.ensure_array_like(items());
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let item = each_array[$$index];
          $$renderer3.push(`<button type="button" role="option"${$.attr("aria-selected", item.index === activeIndex())}${$.attr_class($.clsx(quietControl({
            ink: "foreground",
            selected: item.index === activeIndex(),
            class: "block w-full rounded-md px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-inset-sm)] text-left"
          })))}><span class="block font-medium">${$.escape(item.summary.title)}</span> `);
          if (item.summary.subtitle) {
            $$renderer3.push(`<!--[0--><span class="block truncate text-sm text-ink-muted">${$.escape(item.summary.subtitle)}</span>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></button>`);
        }
        $$renderer3.push(`<!--]--></div>`);
      } else {
        $$renderer3.push(`<!--[-1--><div data-document-empty="" class="px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-inset-md)] text-sm text-ink-muted">`);
        if (empty) {
          $$renderer3.push("<!--[0-->");
          empty($$renderer3, { clear: clearFilter });
          $$renderer3.push(`<!---->`);
        } else {
          $$renderer3.push(`<!--[-1--><p class="m-0">No documents match.</p> `);
          if (query) {
            $$renderer3.push("<!--[0-->");
            Button($$renderer3, {
              size: "sm",
              onclick: clearFilter,
              children: ($$renderer4) => {
                $$renderer4.push(`<!---->Clear filter`);
              },
              $$slots: { default: true }
            });
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        }
        $$renderer3.push(`<!--]--></div>`);
      }
      $$renderer3.push(`<!--]--></div> <div class="min-w-0"><div class="border-b border-muted p-[var(--reddb-spatial-inset-md)]">`);
      Heading($$renderer3, {
        level: 2,
        role: "heading",
        "data-document-title": true,
        class: "m-0 truncate",
        children: ($$renderer4) => {
          $$renderer4.push(`<!---->${$.escape(activeSummary()?.title ?? "No document selected")}`);
        },
        $$slots: { default: true }
      });
      $$renderer3.push(`<!----> `);
      if (activeSummary()?.subtitle) {
        $$renderer3.push(`<!--[0--><p class="m-0 truncate text-sm text-ink-muted">${$.escape(activeSummary().subtitle)}</p>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></div> `);
      {
        let children = function($$renderer4, { value }) {
          if (activeDocument()) {
            $$renderer4.push("<!--[0-->");
            if (value === "body") {
              $$renderer4.push(`<!--[0--><div data-document-body="" class="whitespace-pre-wrap break-words">${$.escape(activePresentation().body)}</div>`);
            } else if (value === "fields") {
              $$renderer4.push(`<!--[1--><dl class="m-0 grid gap-[var(--reddb-spatial-gap-sm)]"><!--[-->`);
              const each_array_1 = $.ensure_array_like(activePresentation().fields);
              for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                let field = each_array_1[$$index_1];
                $$renderer4.push(`<div data-document-field="" class="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-[var(--reddb-spatial-gap-md)] border-b border-muted py-[var(--reddb-spatial-inset-sm)]"><dt class="font-medium">${$.escape(field.key)}</dt><dd class="m-0 min-w-0 whitespace-pre-wrap break-words font-mono text-sm">${$.escape(field.text)}</dd></div>`);
              }
              $$renderer4.push(`<!--]--></dl>`);
            } else {
              $$renderer4.push(`<!--[-1--><pre data-document-raw="" class="m-0 min-w-max whitespace-pre font-mono text-sm">${$.escape(activePresentation().raw)}</pre>`);
            }
            $$renderer4.push(`<!--]-->`);
          } else {
            $$renderer4.push(`<!--[-1--><p class="m-0 text-ink-muted">Select a document to inspect it.</p>`);
          }
          $$renderer4.push(`<!--]-->`);
        };
        Tabs($$renderer3, {
          label: "Document detail mode",
          items: modes,
          value: activeMode(),
          onvaluechange: (mode) => setMode(mode),
          listClass: "px-[var(--reddb-spatial-inset-md)]",
          contentClass: "min-w-0 overflow-auto p-[var(--reddb-spatial-inset-md)]",
          children,
          $$slots: { default: true }
        });
      }
      $$renderer3.push(`<!----></div></div></section>`);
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
  DocumentViewer as default,
  documentBody,
  documentFields,
  documentRaw,
  extractDocumentSummary,
  filterDocuments2 as filterDocuments,
  formatDocumentValue,
  presentDocument2 as presentDocument,
  visibleDocumentIndex2 as visibleDocumentIndex
};
