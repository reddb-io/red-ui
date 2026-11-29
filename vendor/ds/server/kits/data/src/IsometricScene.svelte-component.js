import * as $ from "svelte/internal/server";
import { operationalView } from "./operational.variants.js";
import SceneViewport from "./SceneViewport.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import { isometricView } from "./isometric.js";
import { seriesColor, tint, mutedInk, ink } from "./visualization.js";
function IsometricScene($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      items,
      selected = null,
      focused = null,
      layer = null,
      interactive = false,
      size = "md",
      onselectedchange,
      class: className
    } = $$props;
    const drawing = $.derived(() => isometricView(items, layer, focused));
    const scene = $.derived(() => drawing().scene);
    const focus = $.derived(() => drawing().focus);
    const visual = operationalView();
    $$renderer2.push(`<figure data-isometric-scene=""${$.attr_class($.clsx(visual.sceneFigure({ class: className })))}><figcaption${$.attr_class($.clsx(visual.caption()))}>${$.escape(label)}</figcaption> `);
    SceneViewport($$renderer2, {
      label,
      contentWidth: scene().width,
      contentHeight: scene().height,
      focus: focus(),
      size,
      children: ($$renderer3) => {
        $$renderer3.push(`<svg${$.attr("width", scene().width)}${$.attr("height", scene().height)}${$.attr("viewBox", scene().viewBox)} role="group"${$.attr("aria-label", label)}><title>${$.escape(label)}</title><!--[-->`);
        const each_array = $.ensure_array_like(scene().boxes);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let box = each_array[$$index];
          Mark($$renderer3, {
            id: box.id,
            label: box.label,
            selected: selected ?? void 0,
            onselect: interactive ? onselectedchange : void 0,
            children: ($$renderer4) => {
              $$renderer4.push(`<polygon${$.attr("points", box.left)}${$.attr("fill", tint(seriesColor(box.series), 25))}${$.attr("stroke", selected === box.id ? ink : mutedInk)}></polygon><polygon${$.attr("points", box.right)}${$.attr("fill", tint(seriesColor(box.series), 40))}${$.attr("stroke", selected === box.id ? ink : mutedInk)}></polygon><polygon${$.attr("points", box.top)}${$.attr("fill", tint(seriesColor(box.series), selected === box.id ? 35 : 15))}${$.attr("stroke", selected === box.id ? ink : mutedInk)}></polygon>`);
            },
            $$slots: { default: true }
          });
        }
        $$renderer3.push(`<!--]--></svg>`);
      },
      $$slots: { default: true }
    });
    $$renderer2.push(`<!----> <ul${$.attr_class($.clsx(visual.entityList()))}${$.attr("aria-label", `${label} entities`)}><!--[-->`);
    const each_array_1 = $.ensure_array_like(scene().boxes);
    for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
      let box = each_array_1[$$index_1];
      $$renderer2.push(`<li>${$.escape(box.label)}${$.escape(box.layer ? `: ${box.layer}` : "")}</li>`);
    }
    $$renderer2.push(`<!--]--></ul></figure>`);
  });
}
export {
  IsometricScene as default
};
