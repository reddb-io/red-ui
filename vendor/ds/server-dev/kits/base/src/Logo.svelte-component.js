Logo[$.FILENAME] = "kits/base/src/Logo.svelte";
import * as $ from "svelte/internal/server";
import { DEFAULT_SYMBOL_PX, logoBox, px } from "./logo.box.js";
import { selectMark } from "./logo.marks.js";
import { activeSurface } from "./logo.surface.js";
import { logo, logoMark } from "./logo.variants.js";
function Logo($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        layout = "horizontal",
        on,
        size = DEFAULT_SYMBOL_PX,
        loading = "eager",
        fetchpriority,
        href,
        label = "reddb.io home",
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      let observedSurface = activeSurface();
      let markImageElement = void 0;
      const surface = $.derived(() => on ?? observedSurface);
      const mark = $.derived(() => selectMark(layout, surface()));
      const box = $.derived(() => logoBox(mark(), size));
      const tag = $.derived(() => href !== void 0 ? "a" : "span");
      const $$tag = tag();
      $.validate_dynamic_element_tag(() => $$tag);
      $.validate_void_dynamic_element(() => $$tag);
      $.push_element($$renderer2, $$tag, 139, 0);
      $.element(
        $$renderer2,
        $$tag,
        () => {
          $$renderer2.push(`${$.attributes({
            ...rest,
            href,
            class: $.clsx(logo({ interactive: href !== void 0, class: className })),
            style: `padding:${$.stringify(px(box().clearspace))}`,
            "aria-label": href !== void 0 ? label : void 0,
            "data-logo-layout": layout,
            "data-logo-on": surface(),
            "data-logo-mark": mark().file
          })}`);
        },
        () => {
          $$renderer2.push(`<!---->`);
          {
            $$renderer2.push(`<img${$.attr("src", mark().src)}${$.attr("alt", href !== void 0 ? "" : "RedDB")}${$.attr("width", Math.round(box().markWidth))}${$.attr("height", Math.round(box().markHeight))}${$.attr_style(`width:${$.stringify(px(box().markWidth))};height:${$.stringify(px(box().markHeight))}`)}${$.attr_class($.clsx(logoMark()))}${$.attr("loading", loading)}${$.attr("fetchpriority", fetchpriority)} decoding="async"${$.attr("aria-hidden", href !== void 0 ? "true" : void 0)}/>`);
            $.push_element($$renderer2, "img", 169, 4);
            $.pop_element();
          }
          $$renderer2.push(`<!---->`);
        }
      );
      $.pop_element();
    },
    Logo
  );
}
Logo.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Logo_default = Logo;
export {
  Logo_default as default
};
