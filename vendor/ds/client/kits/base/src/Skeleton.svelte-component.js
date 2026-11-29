import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { skeleton } from "./skeleton.variants.js";
import { skeletonGeometry, skeletonSvgMarkup } from "./core/skeleton.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "shape",
  "label",
  "rows",
  "columns",
  "animated",
  "style",
  "class"
]);
var root = $.from_svg(`<svg data-skeleton-svg="" aria-hidden="true" focusable="false" class="absolute inset-0 block h-full w-full"></svg>`);
var root_1 = $.from_html(`<div><!></div>`);
function Skeleton($$anchor, $$props) {
  $.push($$props, true);
  const shape = $.prop($$props, "shape", 3, "text"), rows = $.prop($$props, "rows", 3, 5), columns = $.prop($$props, "columns", 3, 4), animated = $.prop($$props, "animated", 3, true), rest = $.rest_props($$props, rest_excludes);
  const geometry = $.derived(() => skeletonGeometry(shape(), rows(), columns()));
  const markup = $.derived(() => skeletonSvgMarkup($.get(geometry)));
  var div = root_1();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-skeleton": true,
      "data-shape": shape(),
      class: $0,
      style: `${$.get(geometry)?.tracks ? `grid-template-rows:${$.get(geometry).tracks};` : ""}${$$props.style ?? ""}`,
      role: $$props.label ? "status" : void 0,
      "aria-label": $$props.label,
      "aria-live": $$props.label ? "polite" : void 0,
      "aria-busy": $$props.label ? "true" : void 0,
      "aria-hidden": $$props.label ? void 0 : "true"
    }),
    [
      () => skeleton({ shape: shape(), animated: animated(), class: $$props.class })
    ]
  );
  var node = $.child(div);
  {
    var consequent = ($$anchor2) => {
      var svg = root();
      $.html(svg, () => $.get(markup), true);
      $.reset(svg);
      $.template_effect(() => {
        $.set_attribute(svg, "viewBox", `0 0 ${$.get(geometry).width} ${$.get(geometry).height}`);
        $.set_attribute(svg, "preserveAspectRatio", shape() === "pie" || shape() === "donut" || shape() === "radial" ? "xMidYMid meet" : "none");
      });
      $.append($$anchor2, svg);
    };
    $.if(node, ($$render) => {
      if ($.get(geometry)) $$render(consequent);
    });
  }
  $.reset(div);
  $.append($$anchor, div);
  $.pop();
}
export {
  Skeleton as default
};
