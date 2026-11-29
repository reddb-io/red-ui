Icon[$.FILENAME] = "kits/base/src/Icon.svelte";
import * as $ from "svelte/internal/server";
import { ICON_SIZES, ICON_COLORS } from "./core/icon.js";
import { iconColor, iconDimension } from "./core/icon.js";
function Icon($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        icon: Glyph,
        size = "md",
        color = "foreground",
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const dimension = $.derived(() => iconDimension(size));
      const resolvedColor = $.derived(() => iconColor(color));
      const RenderGlyph = $.derived(() => Glyph);
      if (typeof Glyph === "string") {
        $$renderer2.push(`<!--[0--><svg${$.attributes(
          {
            ...rest,
            "data-icon": true,
            width: dimension(),
            height: dimension(),
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: resolvedColor(),
            "stroke-width": "2",
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            class: $.clsx(className)
          },
          void 0,
          void 0,
          void 0,
          3
        )}>`);
        $.push_element($$renderer2, "svg", 70, 2);
        if (Glyph === "mic") {
          $$renderer2.push(`<!--[0--><rect x="9" y="2" width="6" height="12" rx="3">`);
          $.push_element($$renderer2, "rect", 71, 25);
          $$renderer2.push(`</rect>`);
          $.pop_element();
          $$renderer2.push(`<path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8">`);
          $.push_element($$renderer2, "path", 71, 74);
          $$renderer2.push(`</path>`);
          $.pop_element();
        } else if (Glyph === "chevron-down") {
          $$renderer2.push(`<!--[1--><path d="m6 9 6 6 6-6">`);
          $.push_element($$renderer2, "path", 71, 157);
          $$renderer2.push(`</path>`);
          $.pop_element();
        } else if (Glyph === "maximize") {
          $$renderer2.push(`<!--[2--><path d="M15 3h6v6">`);
          $.push_element($$renderer2, "path", 71, 213);
          $$renderer2.push(`</path>`);
          $.pop_element();
          $$renderer2.push(`<path d="m21 3-7 7">`);
          $.push_element($$renderer2, "path", 71, 235);
          $$renderer2.push(`</path>`);
          $.pop_element();
          $$renderer2.push(`<path d="m3 21 7-7">`);
          $.push_element($$renderer2, "path", 71, 257);
          $$renderer2.push(`</path>`);
          $.pop_element();
          $$renderer2.push(`<path d="M9 21H3v-6">`);
          $.push_element($$renderer2, "path", 71, 279);
          $$renderer2.push(`</path>`);
          $.pop_element();
        } else if (Glyph === "restore") {
          $$renderer2.push(`<!--[3--><path d="M14 10 21 3">`);
          $.push_element($$renderer2, "path", 71, 332);
          $$renderer2.push(`</path>`);
          $.pop_element();
          $$renderer2.push(`<path d="M20 10h-6V4">`);
          $.push_element($$renderer2, "path", 71, 356);
          $$renderer2.push(`</path>`);
          $.pop_element();
          $$renderer2.push(`<path d="m3 21 7-7">`);
          $.push_element($$renderer2, "path", 71, 380);
          $$renderer2.push(`</path>`);
          $.pop_element();
          $$renderer2.push(`<path d="M4 14h6v6">`);
          $.push_element($$renderer2, "path", 71, 402);
          $$renderer2.push(`</path>`);
          $.pop_element();
        } else if (Glyph === "x") {
          $$renderer2.push(`<!--[4--><path d="M18 6 6 18">`);
          $.push_element($$renderer2, "path", 71, 448);
          $$renderer2.push(`</path>`);
          $.pop_element();
          $$renderer2.push(`<path d="m6 6 12 12">`);
          $.push_element($$renderer2, "path", 71, 471);
          $$renderer2.push(`</path>`);
          $.pop_element();
        } else {
          $$renderer2.push(`<!--[-1--><path d="M4 5h16">`);
          $.push_element($$renderer2, "path", 71, 501);
          $$renderer2.push(`</path>`);
          $.pop_element();
          $$renderer2.push(`<path d="M4 12h16">`);
          $.push_element($$renderer2, "path", 71, 521);
          $$renderer2.push(`</path>`);
          $.pop_element();
          $$renderer2.push(`<path d="M4 19h16">`);
          $.push_element($$renderer2, "path", 71, 542);
          $$renderer2.push(`</path>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></svg>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
        if (RenderGlyph()) {
          $$renderer2.push("<!--[-->");
          RenderGlyph()($$renderer2, $.spread_props([
            rest,
            {
              "data-icon": true,
              size: dimension(),
              color: resolvedColor(),
              strokeWidth: 2,
              class: className
            }
          ]));
          $$renderer2.push("<!--]-->");
        } else {
          $$renderer2.push("<!--[!-->");
          $$renderer2.push("<!--]-->");
        }
      }
      $$renderer2.push(`<!--]-->`);
    },
    Icon
  );
}
Icon.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Icon_default = Icon;
export {
  ICON_COLORS,
  ICON_SIZES,
  Icon_default as default
};
