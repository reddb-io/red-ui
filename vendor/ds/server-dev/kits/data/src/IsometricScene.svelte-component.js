IsometricScene[$.FILENAME] = "kits/data/src/IsometricScene.svelte";
import * as $ from "svelte/internal/server";
import { operationalView } from "./operational.variants.js";
import SceneViewport from "./SceneViewport.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import { isometricView } from "./isometric.js";
import { seriesColor, tint, mutedInk, ink } from "./visualization.js";
function IsometricScene($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $$renderer2.push(`<figure data-isometric-scene=""${$.attr_class($.clsx(visual.sceneFigure({ class: className })))}>`);
      $.push_element($$renderer2, "figure", 34, 0);
      $$renderer2.push(`<figcaption${$.attr_class($.clsx(visual.caption()))}>`);
      $.push_element($$renderer2, "figcaption", 35, 2);
      $$renderer2.push(`${$.escape(label)}</figcaption>`);
      $.pop_element();
      $$renderer2.push(` `);
      SceneViewport($$renderer2, {
        label,
        contentWidth: scene().width,
        contentHeight: scene().height,
        focus: focus(),
        size,
        children: $.prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<svg${$.attr("width", scene().width)}${$.attr("height", scene().height)}${$.attr("viewBox", scene().viewBox)} role="group"${$.attr("aria-label", label)}>`);
          $.push_element($$renderer3, "svg", 44, 5);
          $$renderer3.push(`<title>`);
          $.push_element($$renderer3, "title", 50, 7);
          $$renderer3.push(`${$.escape(label)}</title>`);
          $.pop_element();
          $$renderer3.push(`<!--[-->`);
          const each_array = $.ensure_array_like(scene().boxes);
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let box = each_array[$$index];
            Mark($$renderer3, {
              id: box.id,
              label: box.label,
              selected: selected ?? void 0,
              onselect: interactive ? onselectedchange : void 0,
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<polygon${$.attr("points", box.left)}${$.attr("fill", tint(seriesColor(box.series), 25))}${$.attr("stroke", selected === box.id ? ink : mutedInk)}>`);
                $.push_element($$renderer4, "polygon", 55, 11);
                $$renderer4.push(`</polygon>`);
                $.pop_element();
                $$renderer4.push(`<polygon${$.attr("points", box.right)}${$.attr("fill", tint(seriesColor(box.series), 40))}${$.attr("stroke", selected === box.id ? ink : mutedInk)}>`);
                $.push_element($$renderer4, "polygon", 59, 12);
                $$renderer4.push(`</polygon>`);
                $.pop_element();
                $$renderer4.push(`<polygon${$.attr("points", box.top)}${$.attr("fill", tint(seriesColor(box.series), selected === box.id ? 35 : 15))}${$.attr("stroke", selected === box.id ? ink : mutedInk)}>`);
                $.push_element($$renderer4, "polygon", 63, 12);
                $$renderer4.push(`</polygon>`);
                $.pop_element();
              }),
              $$slots: { default: true }
            });
          }
          $$renderer3.push(`<!--]--></svg>`);
          $.pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> <ul${$.attr_class($.clsx(visual.entityList()))}${$.attr("aria-label", `${label} entities`)}>`);
      $.push_element($$renderer2, "ul", 71, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array_1 = $.ensure_array_like(scene().boxes);
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let box = each_array_1[$$index_1];
        $$renderer2.push(`<li>`);
        $.push_element($$renderer2, "li", 72, 39);
        $$renderer2.push(`${$.escape(box.label)}${$.escape(box.layer ? `: ${box.layer}` : "")}</li>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ul>`);
      $.pop_element();
      $$renderer2.push(`</figure>`);
      $.pop_element();
    },
    IsometricScene
  );
}
IsometricScene.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var IsometricScene_default = IsometricScene;
export {
  IsometricScene_default as default
};
