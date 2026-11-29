ListRow[$.FILENAME] = "kits/app/src/primitives/ListRow.svelte";
import * as $ from "svelte/internal/server";
import { quietControl } from "@reddb-io/design-system/base";
import { DEPRECATED_LIST_ROW_DENSITIES, listRow } from "./list-row.variants.js";
function ListRow($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        title,
        description,
        href,
        size,
        density,
        selected = false,
        leading,
        trailing,
        children,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const tag = $.derived(() => href !== void 0 ? "a" : rest.onclick ? "button" : "div");
      const interactive = $.derived(() => tag() !== "div");
      const native = $.derived(() => tag() === "a" ? { href } : tag() === "button" ? { type: "button" } : {});
      const resolvedSize = $.derived(() => size ?? (density !== void 0 ? DEPRECATED_LIST_ROW_DENSITIES[density] : "md"));
      const slots = $.derived(() => listRow({ size: resolvedSize(), interactive: interactive(), selected }));
      const $$tag = tag();
      $.validate_dynamic_element_tag(() => $$tag);
      $.validate_void_dynamic_element(() => $$tag);
      $.push_element($$renderer2, $$tag, 73, 0);
      $.element(
        $$renderer2,
        $$tag,
        () => {
          $$renderer2.push(`${$.attributes({
            ...rest,
            ...native(),
            class: $.clsx(interactive() ? quietControl({
              ink: "inherit",
              selected,
              class: slots().root({ class: className })
            }) : slots().root({ class: className })),
            "data-size": resolvedSize(),
            "aria-current": selected && tag() === "a" ? "true" : void 0
          })}`);
        },
        () => {
          if (leading) {
            $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(slots().leading()))}>`);
            $.push_element($$renderer2, "span", 83, 15);
            leading($$renderer2);
            $$renderer2.push(`<!----></span>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--> <span${$.attr_class($.clsx(slots().text()))}>`);
          $.push_element($$renderer2, "span", 85, 2);
          if (children) {
            $$renderer2.push("<!--[0-->");
            children($$renderer2);
            $$renderer2.push(`<!---->`);
          } else {
            $$renderer2.push("<!--[-1-->");
            if (title) {
              $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(slots().title()))}>`);
              $.push_element($$renderer2, "span", 89, 17);
              $$renderer2.push(`${$.escape(title)}</span>`);
              $.pop_element();
            } else {
              $$renderer2.push("<!--[-1-->");
            }
            $$renderer2.push(`<!--]--> `);
            if (description) {
              $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(slots().description()))}>`);
              $.push_element($$renderer2, "span", 90, 23);
              $$renderer2.push(`${$.escape(description)}</span>`);
              $.pop_element();
            } else {
              $$renderer2.push("<!--[-1-->");
            }
            $$renderer2.push(`<!--]-->`);
          }
          $$renderer2.push(`<!--]--></span>`);
          $.pop_element();
          $$renderer2.push(` `);
          if (trailing) {
            $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(slots().trailing()))}>`);
            $.push_element($$renderer2, "span", 94, 16);
            trailing($$renderer2);
            $$renderer2.push(`<!----></span>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]-->`);
        }
      );
      $.pop_element();
    },
    ListRow
  );
}
ListRow.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ListRow_default = ListRow;
export {
  ListRow_default as default
};
