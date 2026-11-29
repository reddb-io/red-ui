BrowserMockup[$.FILENAME] = "kits/base/src/BrowserMockup.svelte";
import * as $ from "svelte/internal/server";
import AspectRatio from "./AspectRatio.svelte-component.js";
import { browserMockup, DEFAULT_BROWSER_MOCKUP_RATIO } from "./browser-mockup.variants.js";
function BrowserMockup($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        address,
        ratio = DEFAULT_BROWSER_MOCKUP_RATIO,
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const styles = $.derived(browserMockup);
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-browser-mockup": true,
        role: "presentation",
        class: $.clsx(styles().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 36, 0);
      $$renderer2.push(`<div data-browser-mockup-chrome="" aria-hidden="true"${$.attr_class($.clsx(styles().chrome()))}>`);
      $.push_element($$renderer2, "div", 42, 2);
      $$renderer2.push(`<span${$.attr_class($.clsx(styles().controls()))}>`);
      $.push_element($$renderer2, "span", 43, 4);
      $$renderer2.push(`<span${$.attr_class($.clsx(styles().control()))}>`);
      $.push_element($$renderer2, "span", 44, 6);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(` <span${$.attr_class($.clsx(styles().control()))}>`);
      $.push_element($$renderer2, "span", 45, 6);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(` <span${$.attr_class($.clsx(styles().control()))}>`);
      $.push_element($$renderer2, "span", 46, 6);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(` <span${$.attr_class($.clsx(styles().address()))}>`);
      $.push_element($$renderer2, "span", 48, 4);
      $$renderer2.push(`${$.escape(address ?? "")}</span>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
      $$renderer2.push(` `);
      AspectRatio($$renderer2, {
        "data-browser-mockup-viewport": true,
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
    BrowserMockup
  );
}
BrowserMockup.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var BrowserMockup_default = BrowserMockup;
export {
  BrowserMockup_default as default
};
