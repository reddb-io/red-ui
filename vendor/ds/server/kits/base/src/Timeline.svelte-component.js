import * as $ from "svelte/internal/server";
import Link from "./Link.svelte-component.js";
import { timeline } from "./timeline.variants.js";
function Timeline($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      items,
      label = "Timeline",
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const slots = $.derived(timeline);
    $$renderer2.push(`<ol${$.attributes({
      ...rest,
      "data-timeline": true,
      "aria-label": label,
      class: $.clsx(slots().root({ class: className }))
    })}><!--[-->`);
    const each_array = $.ensure_array_like(items);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let item = each_array[$$index];
      $$renderer2.push(`<li data-timeline-item=""${$.attr_class($.clsx(slots().item()))}><span aria-hidden="true"${$.attr_class($.clsx(slots().marker()))}></span> <span${$.attr_class($.clsx(slots().content()))}><time${$.attr("datetime", item.datetime)}${$.attr_class($.clsx(slots().time()))}>${$.escape(item.time)}</time> `);
      if (item.href !== void 0) {
        $$renderer2.push("<!--[0-->");
        Link($$renderer2, {
          href: item.href,
          class: slots().title(),
          children: ($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(item.title)}`);
          },
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push(`<!--[-1--><span${$.attr_class($.clsx(slots().title()))}>${$.escape(item.title)}</span>`);
      }
      $$renderer2.push(`<!--]--> `);
      if (item.description !== void 0) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(slots().description()))}>${$.escape(item.description)}</p>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></span></li>`);
    }
    $$renderer2.push(`<!--]--></ol>`);
  });
}
export {
  Timeline as default
};
