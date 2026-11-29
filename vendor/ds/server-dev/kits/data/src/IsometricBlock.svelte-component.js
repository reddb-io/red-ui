IsometricBlock[$.FILENAME] = "kits/data/src/IsometricBlock.svelte";
import * as $ from "svelte/internal/server";
import { sceneGeometry } from "./isometric.js";
import { seriesColor, tint, mutedInk } from "./visualization.js";
import { operationalView } from "./operational.variants.js";
function IsometricBlock($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $$renderer2.push(`<svg data-isometric-block=""${$.attr("viewBox", scene().viewBox)} role="img"${$.attr("aria-label", label)}${$.attr_class($.clsx(s.svg({ class: className })))}>`);
      $.push_element($$renderer2, "svg", 24, 0);
      $$renderer2.push(`<title>`);
      $.push_element($$renderer2, "title", 30, 3);
      $$renderer2.push(`${$.escape(label)}</title>`);
      $.pop_element();
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(scene().boxes);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let box = each_array[$$index];
        $$renderer2.push(`<polygon${$.attr("points", box.left)}${$.attr("fill", tint(seriesColor(series), 25))}${$.attr("stroke", mutedInk)}>`);
        $.push_element($$renderer2, "polygon", 30, 60);
        $$renderer2.push(`</polygon>`);
        $.pop_element();
        $$renderer2.push(`<polygon${$.attr("points", box.right)}${$.attr("fill", tint(seriesColor(series), 40))}${$.attr("stroke", mutedInk)}>`);
        $.push_element($$renderer2, "polygon", 34, 6);
        $$renderer2.push(`</polygon>`);
        $.pop_element();
        $$renderer2.push(`<polygon${$.attr("points", box.top)}${$.attr("fill", tint(seriesColor(series), 15))}${$.attr("stroke", mutedInk)}>`);
        $.push_element($$renderer2, "polygon", 38, 6);
        $$renderer2.push(`</polygon>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></svg>`);
      $.pop_element();
    },
    IsometricBlock
  );
}
IsometricBlock.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var IsometricBlock_default = IsometricBlock;
export {
  IsometricBlock_default as default
};
