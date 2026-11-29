Timeline[$.FILENAME] = "kits/base/src/Timeline.svelte";
import * as $ from "svelte/internal/server";
import Link from "./Link.svelte-component.js";
import { timeline } from "./timeline.variants.js";
function Timeline($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      })}>`);
      $.push_element($$renderer2, "ol", 27, 0);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(items);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let item = each_array[$$index];
        $$renderer2.push(`<li data-timeline-item=""${$.attr_class($.clsx(slots().item()))}>`);
        $.push_element($$renderer2, "li", 34, 4);
        $$renderer2.push(`<span aria-hidden="true"${$.attr_class($.clsx(slots().marker()))}>`);
        $.push_element($$renderer2, "span", 35, 6);
        $$renderer2.push(`</span>`);
        $.pop_element();
        $$renderer2.push(` <span${$.attr_class($.clsx(slots().content()))}>`);
        $.push_element($$renderer2, "span", 36, 6);
        $$renderer2.push(`<time${$.attr("datetime", item.datetime)}${$.attr_class($.clsx(slots().time()))}>`);
        $.push_element($$renderer2, "time", 37, 8);
        $$renderer2.push(`${$.escape(item.time)}</time>`);
        $.pop_element();
        $$renderer2.push(` `);
        if (item.href !== void 0) {
          $$renderer2.push("<!--[0-->");
          Link($$renderer2, {
            href: item.href,
            class: slots().title(),
            children: $.prevent_snippet_stringification(($$renderer3) => {
              $$renderer3.push(`<!---->${$.escape(item.title)}`);
            }),
            $$slots: { default: true }
          });
        } else {
          $$renderer2.push(`<!--[-1--><span${$.attr_class($.clsx(slots().title()))}>`);
          $.push_element($$renderer2, "span", 41, 10);
          $$renderer2.push(`${$.escape(item.title)}</span>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--> `);
        if (item.description !== void 0) {
          $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(slots().description()))}>`);
          $.push_element($$renderer2, "p", 44, 10);
          $$renderer2.push(`${$.escape(item.description)}</p>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></span>`);
        $.pop_element();
        $$renderer2.push(`</li>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ol>`);
      $.pop_element();
    },
    Timeline
  );
}
Timeline.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Timeline_default = Timeline;
export {
  Timeline_default as default
};
