Skeleton[$.FILENAME] = "kits/base/src/Skeleton.svelte";
import * as $ from "svelte/internal/server";
import { skeleton } from "./skeleton.variants.js";
import { skeletonGeometry, skeletonSvgMarkup } from "./core/skeleton.js";
function Skeleton($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        shape = "text",
        label,
        rows = 5,
        columns = 4,
        animated = true,
        style,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const geometry = $.derived(() => skeletonGeometry(shape, rows, columns));
      const markup = $.derived(() => skeletonSvgMarkup(geometry()));
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-skeleton": true,
        "data-shape": shape,
        class: $.clsx(skeleton({ shape, animated, class: className })),
        style: `${geometry()?.tracks ? `grid-template-rows:${geometry().tracks};` : ""}${style ?? ""}`,
        role: label ? "status" : void 0,
        "aria-label": label,
        "aria-live": label ? "polite" : void 0,
        "aria-busy": label ? "true" : void 0,
        "aria-hidden": label ? void 0 : "true"
      })}>`);
      $.push_element($$renderer2, "div", 26, 0);
      if (geometry()) {
        $$renderer2.push(`<!--[0--><svg data-skeleton-svg=""${$.attr("viewBox", `0 0 ${geometry().width} ${geometry().height}`)}${$.attr("preserveAspectRatio", shape === "pie" || shape === "donut" || shape === "radial" ? "xMidYMid meet" : "none")} aria-hidden="true" focusable="false" class="absolute inset-0 block h-full w-full">`);
        $.push_element($$renderer2, "svg", 39, 4);
        $$renderer2.push(`${$.html(markup())}</svg>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    Skeleton
  );
}
Skeleton.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Skeleton_default = Skeleton;
export {
  Skeleton_default as default
};
