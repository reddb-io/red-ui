import * as $ from "svelte/internal/server";
import { ICON_SIZES, ICON_COLORS } from "./core/icon.js";
import { iconColor, iconDimension } from "./core/icon.js";
function Icon($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
      if (Glyph === "mic") {
        $$renderer2.push(`<!--[0--><rect x="9" y="2" width="6" height="12" rx="3"></rect><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"></path>`);
      } else if (Glyph === "chevron-down") {
        $$renderer2.push(`<!--[1--><path d="m6 9 6 6 6-6"></path>`);
      } else if (Glyph === "maximize") {
        $$renderer2.push(`<!--[2--><path d="M15 3h6v6"></path><path d="m21 3-7 7"></path><path d="m3 21 7-7"></path><path d="M9 21H3v-6"></path>`);
      } else if (Glyph === "restore") {
        $$renderer2.push(`<!--[3--><path d="M14 10 21 3"></path><path d="M20 10h-6V4"></path><path d="m3 21 7-7"></path><path d="M4 14h6v6"></path>`);
      } else if (Glyph === "x") {
        $$renderer2.push(`<!--[4--><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>`);
      } else {
        $$renderer2.push(`<!--[-1--><path d="M4 5h16"></path><path d="M4 12h16"></path><path d="M4 19h16"></path>`);
      }
      $$renderer2.push(`<!--]--></svg>`);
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
  });
}
export {
  ICON_COLORS,
  ICON_SIZES,
  Icon as default
};
