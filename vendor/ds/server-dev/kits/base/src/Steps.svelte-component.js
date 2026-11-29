Steps[$.FILENAME] = "kits/base/src/Steps.svelte";
import * as $ from "svelte/internal/server";
import Link from "./Link.svelte-component.js";
import { steps } from "./steps.variants.js";
function Steps($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let { items, label = "Progress", class: className } = $$props;
      const styles = steps();
      $$renderer2.push(`<nav${$.attr("aria-label", label)} data-steps=""${$.attr_class($.clsx(styles.root({ class: className })))}>`);
      $.push_element($$renderer2, "nav", 26, 0);
      $$renderer2.push(`<ol${$.attr_class($.clsx(styles.list()))}>`);
      $.push_element($$renderer2, "ol", 27, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(items);
      for (let index = 0, $$length = each_array.length; index < $$length; index++) {
        let item = each_array[index];
        $$renderer2.push(`<li${$.attr("data-step-state", item.state)}${$.attr_class($.clsx(styles.item()))}>`);
        $.push_element($$renderer2, "li", 29, 6);
        if (item.state === "current") {
          $$renderer2.push(`<!--[0--><span aria-current="step"${$.attr_class($.clsx(styles.content()))}>`);
          $.push_element($$renderer2, "span", 31, 10);
          $$renderer2.push(`<span aria-hidden="true"${$.attr_class($.clsx(styles.marker()))}>`);
          $.push_element($$renderer2, "span", 32, 12);
          $$renderer2.push(`${$.escape(index + 1)}</span>`);
          $.pop_element();
          $$renderer2.push(` <span${$.attr_class($.clsx(styles.current()))}>`);
          $.push_element($$renderer2, "span", 33, 12);
          $$renderer2.push(`${$.escape(item.label)}</span>`);
          $.pop_element();
          $$renderer2.push(`</span>`);
          $.pop_element();
        } else if (item.href !== void 0) {
          $$renderer2.push("<!--[1-->");
          Link($$renderer2, {
            href: item.href,
            class: styles.content(),
            children: $.prevent_snippet_stringification(($$renderer3) => {
              $$renderer3.push(`<span aria-hidden="true"${$.attr_class($.clsx(styles.marker()))}>`);
              $.push_element($$renderer3, "span", 37, 12);
              $$renderer3.push(`${$.escape(item.state === "complete" ? "\u2713" : index + 1)}</span>`);
              $.pop_element();
              $$renderer3.push(` <span>`);
              $.push_element($$renderer3, "span", 38, 12);
              $$renderer3.push(`${$.escape(item.label)}</span>`);
              $.pop_element();
              $$renderer3.push(` `);
              if (item.state === "complete") {
                $$renderer3.push(`<!--[0--><span${$.attr_class($.clsx(styles.status()))}>`);
                $.push_element($$renderer3, "span", 39, 43);
                $$renderer3.push(`Completed</span>`);
                $.pop_element();
              } else {
                $$renderer3.push("<!--[-1-->");
              }
              $$renderer3.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
        } else {
          $$renderer2.push(`<!--[-1--><span${$.attr_class($.clsx(styles.content()))}>`);
          $.push_element($$renderer2, "span", 42, 10);
          $$renderer2.push(`<span aria-hidden="true"${$.attr_class($.clsx(styles.marker()))}>`);
          $.push_element($$renderer2, "span", 43, 12);
          $$renderer2.push(`${$.escape(item.state === "complete" ? "\u2713" : index + 1)}</span>`);
          $.pop_element();
          $$renderer2.push(` <span>`);
          $.push_element($$renderer2, "span", 44, 12);
          $$renderer2.push(`${$.escape(item.label)}</span>`);
          $.pop_element();
          $$renderer2.push(` `);
          if (item.state === "complete") {
            $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(styles.status()))}>`);
            $.push_element($$renderer2, "span", 45, 43);
            $$renderer2.push(`Completed</span>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--></span>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></li>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ol>`);
      $.pop_element();
      $$renderer2.push(`</nav>`);
      $.pop_element();
    },
    Steps
  );
}
Steps.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Steps_default = Steps;
export {
  Steps_default as default
};
