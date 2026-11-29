ObjectStack[$.FILENAME] = "kits/data/src/ObjectStack.svelte";
import * as $ from "svelte/internal/server";
import { sceneGeometry, stackItems } from "./isometric.js";
import { seriesColor, tint, mutedInk } from "./visualization.js";
import { operationalView } from "./operational.variants.js";
function ObjectStack($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let { label, count, maxVisible = 8, series = 1, class: className } = $$props;
      const stack = $.derived(() => stackItems(count, maxVisible));
      const scene = $.derived(() => sceneGeometry(stack().items));
      const visual = operationalView();
      $$renderer2.push(`<figure data-object-stack=""${$.attr_class($.clsx(visual.figure({ class: className })))}>`);
      $.push_element($$renderer2, "figure", 22, 0);
      if (stack().shown > 0) {
        $$renderer2.push(`<!--[0--><svg${$.attr("viewBox", scene().viewBox)} role="img"${$.attr("aria-label", `${label}: ${count}`)}${$.attr_class($.clsx(visual.svg()))}>`);
        $.push_element($$renderer2, "svg", 23, 23);
        $$renderer2.push(`<title>`);
        $.push_element($$renderer2, "title", 28, 7);
        $$renderer2.push(`${$.escape(label)}: ${$.escape(count)}</title>`);
        $.pop_element();
        $$renderer2.push(`<!--[-->`);
        const each_array = $.ensure_array_like(scene().boxes);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let box = each_array[$$index];
          $$renderer2.push(`<g>`);
          $.push_element($$renderer2, "g", 28, 73);
          $$renderer2.push(`<polygon${$.attr("points", box.left)}${$.attr("fill", tint(seriesColor(series), 25))}${$.attr("stroke", mutedInk)}>`);
          $.push_element($$renderer2, "polygon", 29, 11);
          $$renderer2.push(`</polygon>`);
          $.pop_element();
          $$renderer2.push(`<polygon${$.attr("points", box.right)}${$.attr("fill", tint(seriesColor(series), 40))}${$.attr("stroke", mutedInk)}>`);
          $.push_element($$renderer2, "polygon", 33, 12);
          $$renderer2.push(`</polygon>`);
          $.pop_element();
          $$renderer2.push(`<polygon${$.attr("points", box.top)}${$.attr("fill", tint(seriesColor(series), 15))}${$.attr("stroke", mutedInk)}>`);
          $.push_element($$renderer2, "polygon", 37, 12);
          $$renderer2.push(`</polygon>`);
          $.pop_element();
          $$renderer2.push(`</g>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></svg>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <figcaption${$.attr_class($.clsx(visual.text()))}>`);
      $.push_element($$renderer2, "figcaption", 45, 2);
      $$renderer2.push(`${$.escape(label)}: <span${$.attr_class($.clsx(visual.count()))}>`);
      $.push_element($$renderer2, "span", 47, 4);
      $$renderer2.push(`${$.escape(count)}</span>`);
      $.pop_element();
      if (count > stack().shown) {
        $$renderer2.push(`<!--[0-->\xB7 ${$.escape(stack().shown)} representatives shown`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></figcaption>`);
      $.pop_element();
      $$renderer2.push(`</figure>`);
      $.pop_element();
    },
    ObjectStack
  );
}
ObjectStack.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ObjectStack_default = ObjectStack;
export {
  ObjectStack_default as default
};
