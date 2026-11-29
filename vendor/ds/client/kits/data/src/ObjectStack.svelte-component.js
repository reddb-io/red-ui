import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { sceneGeometry, stackItems } from "./isometric.js";
import { seriesColor, tint, mutedInk } from "./visualization.js";
import { operationalView } from "./operational.variants.js";
var root = $.from_svg(`<g><polygon></polygon><polygon></polygon><polygon></polygon></g>`);
var root_1 = $.from_svg(`<svg role="img"><title> </title><!></svg>`);
var root_2 = $.from_html(`<figure data-object-stack=""><!> <figcaption> <span> </span><!></figcaption></figure>`);
function ObjectStack($$anchor, $$props) {
  $.push($$props, true);
  let maxVisible = $.prop($$props, "maxVisible", 3, 8), series = $.prop($$props, "series", 3, 1);
  const stack = $.derived(() => stackItems($$props.count, maxVisible()));
  const scene = $.derived(() => sceneGeometry($.get(stack).items));
  const visual = operationalView();
  var figure = root_2();
  var node = $.child(figure);
  {
    var consequent = ($$anchor2) => {
      var svg = root_1();
      var title = $.child(svg);
      var text = $.only_child(title);
      var node_1 = $.sibling(title);
      $.each(node_1, 17, () => $.get(scene).boxes, (box) => box.id, ($$anchor3, box) => {
        var g = root();
        var polygon = $.child(g);
        var polygon_1 = $.sibling(polygon);
        var polygon_2 = $.sibling(polygon_1);
        $.reset(g);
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
        $.append($$anchor3, g);
      });
      $.reset(svg);
      $.template_effect(
        ($0) => {
          $.set_attribute(svg, "viewBox", $.get(scene).viewBox);
          $.set_attribute(svg, "aria-label", `${$$props.label}: ${$$props.count}`);
          $.set_class(svg, 0, $0);
          $.set_text(text, `${$$props.label ?? ""}: ${$$props.count ?? ""}`);
        },
        [() => $.clsx(visual.svg())]
      );
      $.append($$anchor2, svg);
    };
    $.if(node, ($$render) => {
      if ($.get(stack).shown > 0) $$render(consequent);
    });
  }
  var figcaption = $.sibling(node, 2);
  var text_1 = $.child(figcaption);
  var span = $.sibling(text_1);
  var text_2 = $.only_child(span, true);
  var node_2 = $.sibling(span);
  {
    var consequent_1 = ($$anchor2) => {
      var text_3 = $.text();
      $.template_effect(() => $.set_text(text_3, `\xB7 ${$.get(stack).shown ?? ""} representatives shown`));
      $.append($$anchor2, text_3);
    };
    $.if(node_2, ($$render) => {
      if ($$props.count > $.get(stack).shown) $$render(consequent_1);
    });
  }
  $.reset(figcaption);
  $.reset(figure);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_class(figure, 1, $0);
      $.set_class(figcaption, 1, $1);
      $.set_text(text_1, `${$$props.label ?? ""}: `);
      $.set_class(span, 1, $2);
      $.set_text(text_2, $$props.count);
    },
    [
      () => $.clsx(visual.figure({ class: $$props.class })),
      () => $.clsx(visual.text()),
      () => $.clsx(visual.count())
    ]
  );
  $.append($$anchor, figure);
  $.pop();
}
export {
  ObjectStack as default
};
