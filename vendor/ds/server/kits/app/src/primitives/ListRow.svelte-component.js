import * as $ from "svelte/internal/server";
import { quietControl } from "@reddb-io/design-system/base";
import { DEPRECATED_LIST_ROW_DENSITIES, listRow } from "./list-row.variants.js";
function ListRow($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    $.element(
      $$renderer2,
      tag(),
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
          leading($$renderer2);
          $$renderer2.push(`<!----></span>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <span${$.attr_class($.clsx(slots().text()))}>`);
        if (children) {
          $$renderer2.push("<!--[0-->");
          children($$renderer2);
          $$renderer2.push(`<!---->`);
        } else {
          $$renderer2.push("<!--[-1-->");
          if (title) {
            $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(slots().title()))}>${$.escape(title)}</span>`);
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--> `);
          if (description) {
            $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(slots().description()))}>${$.escape(description)}</span>`);
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]-->`);
        }
        $$renderer2.push(`<!--]--></span> `);
        if (trailing) {
          $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(slots().trailing()))}>`);
          trailing($$renderer2);
          $$renderer2.push(`<!----></span>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]-->`);
      }
    );
  });
}
export {
  ListRow as default
};
