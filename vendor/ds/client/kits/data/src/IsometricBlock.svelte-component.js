import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { sceneGeometry } from "./isometric.js";
import { seriesColor, tint, mutedInk } from "./visualization.js";
import { operationalView } from "./operational.variants.js";
var root = $.from_svg(`<polygon></polygon><polygon></polygon><polygon></polygon>`, 1);
var root_1 = $.from_svg(`<svg data-isometric-block="" role="img"><title> </title><!></svg>`);
function IsometricBlock($$anchor, $$props) {
  $.push($$props, true);
  let width = $.prop($$props, "width", 3, 4), depth = $.prop($$props, "depth", 3, 3), height = $.prop($$props, "height", 3, 1), series = $.prop($$props, "series", 3, 1);
  const scene = $.derived(() => sceneGeometry([
    {
      id: "block",
      label: $$props.label,
      x: 0,
      y: 0,
      width: width(),
      depth: depth(),
      height: height()
    }
  ]));
  const s = operationalView();
  var svg = root_1();
  var title = $.child(svg);
  var text = $.only_child(title, true);
  var node = $.sibling(title);
  $.each(node, 17, () => $.get(scene).boxes, (box) => box.id, ($$anchor2, box) => {
    var fragment = root();
    var polygon = $.first_child(fragment);
    var polygon_1 = $.sibling(polygon);
    var polygon_2 = $.sibling(polygon_1);
    $.template_effect(
      ($0, $1, $2) => {
        $.set_attribute(polygon, "points", $.get(box).left);
        $.set_attribute(polygon, "fill", $0);
        $.set_attribute(polygon, "stroke", mutedInk);
        $.set_attribute(polygon_1, "points", $.get(box).right);
        $.set_attribute(polygon_1, "fill", $1);
        $.set_attribute(polygon_1, "stroke", mutedInk);
        $.set_attribute(polygon_2, "points", $.get(box).top);
        $.set_attribute(polygon_2, "fill", $2);
        $.set_attribute(polygon_2, "stroke", mutedInk);
      },
      [
        () => tint(seriesColor(series()), 25),
        () => tint(seriesColor(series()), 40),
        () => tint(seriesColor(series()), 15)
      ]
    );
    $.append($$anchor2, fragment);
  });
  $.reset(svg);
  $.template_effect(
    ($0) => {
      $.set_attribute(svg, "viewBox", $.get(scene).viewBox);
      $.set_attribute(svg, "aria-label", $$props.label);
      $.set_class(svg, 0, $0);
      $.set_text(text, $$props.label);
    },
    [() => $.clsx(s.svg({ class: $$props.class }))]
  );
  $.append($$anchor, svg);
  $.pop();
}
export {
  IsometricBlock as default
};
