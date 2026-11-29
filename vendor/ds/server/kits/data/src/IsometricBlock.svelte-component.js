import * as $ from "svelte/internal/server";
import { sceneGeometry } from "./isometric.js";
import { seriesColor, tint, mutedInk } from "./visualization.js";
import { operationalView } from "./operational.variants.js";
function IsometricBlock($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      width = 4,
      depth = 3,
      height = 1,
      series = 1,
      class: className
    } = $$props;
    const scene = $.derived(() => sceneGeometry([{ id: "block", label, x: 0, y: 0, width, depth, height }]));
    const s = operationalView();
    $$renderer2.push(`<svg data-isometric-block=""${$.attr("viewBox", scene().viewBox)} role="img"${$.attr("aria-label", label)}${$.attr_class($.clsx(s.svg({ class: className })))}><title>${$.escape(label)}</title><!--[-->`);
    const each_array = $.ensure_array_like(scene().boxes);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let box = each_array[$$index];
      $$renderer2.push(`<polygon${$.attr("points", box.left)}${$.attr("fill", tint(seriesColor(series), 25))}${$.attr("stroke", mutedInk)}></polygon><polygon${$.attr("points", box.right)}${$.attr("fill", tint(seriesColor(series), 40))}${$.attr("stroke", mutedInk)}></polygon><polygon${$.attr("points", box.top)}${$.attr("fill", tint(seriesColor(series), 15))}${$.attr("stroke", mutedInk)}></polygon>`);
    }
    $$renderer2.push(`<!--]--></svg>`);
  });
}
export {
  IsometricBlock as default
};
