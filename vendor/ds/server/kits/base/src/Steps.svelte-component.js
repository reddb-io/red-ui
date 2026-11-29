import * as $ from "svelte/internal/server";
import Link from "./Link.svelte-component.js";
import { steps } from "./steps.variants.js";
function Steps($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { items, label = "Progress", class: className } = $$props;
    const styles = steps();
    $$renderer2.push(`<nav${$.attr("aria-label", label)} data-steps=""${$.attr_class($.clsx(styles.root({ class: className })))}><ol${$.attr_class($.clsx(styles.list()))}><!--[-->`);
    const each_array = $.ensure_array_like(items);
    for (let index = 0, $$length = each_array.length; index < $$length; index++) {
      let item = each_array[index];
      $$renderer2.push(`<li${$.attr("data-step-state", item.state)}${$.attr_class($.clsx(styles.item()))}>`);
      if (item.state === "current") {
        $$renderer2.push(`<!--[0--><span aria-current="step"${$.attr_class($.clsx(styles.content()))}><span aria-hidden="true"${$.attr_class($.clsx(styles.marker()))}>${$.escape(index + 1)}</span> <span${$.attr_class($.clsx(styles.current()))}>${$.escape(item.label)}</span></span>`);
      } else if (item.href !== void 0) {
        $$renderer2.push("<!--[1-->");
        Link($$renderer2, {
          href: item.href,
          class: styles.content(),
          children: ($$renderer3) => {
            $$renderer3.push(`<span aria-hidden="true"${$.attr_class($.clsx(styles.marker()))}>${$.escape(item.state === "complete" ? "\u2713" : index + 1)}</span> <span>${$.escape(item.label)}</span> `);
            if (item.state === "complete") {
              $$renderer3.push(`<!--[0--><span${$.attr_class($.clsx(styles.status()))}>Completed</span>`);
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]-->`);
          },
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push(`<!--[-1--><span${$.attr_class($.clsx(styles.content()))}><span aria-hidden="true"${$.attr_class($.clsx(styles.marker()))}>${$.escape(item.state === "complete" ? "\u2713" : index + 1)}</span> <span>${$.escape(item.label)}</span> `);
        if (item.state === "complete") {
          $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(styles.status()))}>Completed</span>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></span>`);
      }
      $$renderer2.push(`<!--]--></li>`);
    }
    $$renderer2.push(`<!--]--></ol></nav>`);
  });
}
export {
  Steps as default
};
