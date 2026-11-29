import * as $ from "svelte/internal/server";
import { sceneGeometry, stackItems } from "./isometric.js";
import { seriesColor, tint, mutedInk } from "./visualization.js";
import { operationalView } from "./operational.variants.js";
function ObjectStack($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { label, count, maxVisible = 8, series = 1, class: className } = $$props;
    const stack = $.derived(() => stackItems(count, maxVisible));
    const scene = $.derived(() => sceneGeometry(stack().items));
    const visual = operationalView();
    $$renderer2.push(`<figure data-object-stack=""${$.attr_class($.clsx(visual.figure({ class: className })))}>`);
    if (stack().shown > 0) {
      $$renderer2.push(`<!--[0--><svg${$.attr("viewBox", scene().viewBox)} role="img"${$.attr("aria-label", `${label}: ${count}`)}${$.attr_class($.clsx(visual.svg()))}><title>${$.escape(label)}: ${$.escape(count)}</title><!--[-->`);
      const each_array = $.ensure_array_like(scene().boxes);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let box = each_array[$$index];
        $$renderer2.push(`<g><polygon${$.attr("points", box.left)}${$.attr("fill", tint(seriesColor(series), 25))}${$.attr("stroke", mutedInk)}></polygon><polygon${$.attr("points", box.right)}${$.attr("fill", tint(seriesColor(series), 40))}${$.attr("stroke", mutedInk)}></polygon><polygon${$.attr("points", box.top)}${$.attr("fill", tint(seriesColor(series), 15))}${$.attr("stroke", mutedInk)}></polygon></g>`);
      }
      $$renderer2.push(`<!--]--></svg>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <figcaption${$.attr_class($.clsx(visual.text()))}>${$.escape(label)}: <span${$.attr_class($.clsx(visual.count()))}>${$.escape(count)}</span>`);
    if (count > stack().shown) {
      $$renderer2.push(`<!--[0-->\xB7 ${$.escape(stack().shown)} representatives shown`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></figcaption></figure>`);
  });
}
export {
  ObjectStack as default
};
