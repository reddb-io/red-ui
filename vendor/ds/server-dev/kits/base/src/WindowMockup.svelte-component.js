WindowMockup[$.FILENAME] = "kits/base/src/WindowMockup.svelte";
import * as $ from "svelte/internal/server";
import AspectRatio from "./AspectRatio.svelte-component.js";
import { DEFAULT_WINDOW_MOCKUP_RATIO, windowMockup } from "./window-mockup.variants.js";
function WindowMockup($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        title,
        ratio = DEFAULT_WINDOW_MOCKUP_RATIO,
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const styles = $.derived(windowMockup);
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-window-mockup": true,
        role: "presentation",
        class: $.clsx(styles().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 33, 0);
      $$renderer2.push(`<div data-window-mockup-chrome="" aria-hidden="true"${$.attr_class($.clsx(styles().chrome()))}>`);
      $.push_element($$renderer2, "div", 39, 2);
      $$renderer2.push(`<span${$.attr_class($.clsx(styles().controls()))}>`);
      $.push_element($$renderer2, "span", 40, 4);
      $$renderer2.push(`<span${$.attr_class($.clsx(styles().control()))}>`);
      $.push_element($$renderer2, "span", 41, 6);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(` <span${$.attr_class($.clsx(styles().control()))}>`);
      $.push_element($$renderer2, "span", 42, 6);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(` <span${$.attr_class($.clsx(styles().control()))}>`);
      $.push_element($$renderer2, "span", 43, 6);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(` <span${$.attr_class($.clsx(styles().title()))}>`);
      $.push_element($$renderer2, "span", 45, 4);
      $$renderer2.push(`${$.escape(title ?? "")}</span>`);
      $.pop_element();
      $$renderer2.push(` <span${$.attr_class($.clsx(styles().balance()))}>`);
      $.push_element($$renderer2, "span", 46, 4);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
      $$renderer2.push(` `);
      AspectRatio($$renderer2, {
        "data-window-mockup-viewport": true,
        ratio,
        class: styles().viewport(),
        children: $.prevent_snippet_stringification(($$renderer3) => {
          children($$renderer3);
          $$renderer3.push(`<!---->`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
    },
    WindowMockup
  );
}
WindowMockup.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var WindowMockup_default = WindowMockup;
export {
  WindowMockup_default as default
};
