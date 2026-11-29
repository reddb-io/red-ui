MultiColumnLayout[$.FILENAME] = "kits/app/src/composites/MultiColumnLayout.svelte";
import * as $ from "svelte/internal/server";
import { Stack } from "@reddb-io/design-system/base";
import { multiColumnLayout } from "./multi-column-layout.variants.js";
function MultiColumnLayout($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        start,
        children,
        end,
        gap = "layout-md",
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const columns = $.derived(() => end ? "three" : "two");
      const slots = $.derived(() => multiColumnLayout({ columns: columns() }));
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-multi-column-layout": true,
        "data-columns": columns(),
        class: $.clsx(slots().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 40, 0);
      Stack($$renderer2, {
        gap,
        class: slots().column({ class: slots().start() }),
        "data-column": "start",
        children: $.prevent_snippet_stringification(($$renderer3) => {
          start?.($$renderer3);
          $$renderer3.push(`<!---->`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      Stack($$renderer2, {
        gap,
        class: slots().column({ class: slots().main() }),
        "data-column": "main",
        children: $.prevent_snippet_stringification(($$renderer3) => {
          children?.($$renderer3);
          $$renderer3.push(`<!---->`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      if (end) {
        $$renderer2.push("<!--[0-->");
        Stack($$renderer2, {
          gap,
          class: slots().column({ class: slots().end() }),
          "data-column": "end",
          children: $.prevent_snippet_stringification(($$renderer3) => {
            end($$renderer3);
            $$renderer3.push(`<!---->`);
          }),
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    MultiColumnLayout
  );
}
MultiColumnLayout.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var MultiColumnLayout_default = MultiColumnLayout;
export {
  MultiColumnLayout_default as default
};
