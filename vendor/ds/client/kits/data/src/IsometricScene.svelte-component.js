import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { operationalView } from "./operational.variants.js";
import SceneViewport from "./SceneViewport.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import { isometricView } from "./isometric.js";
import { seriesColor, tint, mutedInk, ink } from "./visualization.js";
var root = $.from_svg(`<polygon></polygon><polygon></polygon><polygon></polygon>`, 1);
var root_1 = $.from_svg(`<svg role="group"><title> </title><!></svg>`);
var root_2 = $.from_html(`<li> </li>`);
var root_3 = $.from_html(`<figure data-isometric-scene=""><figcaption> </figcaption> <!> <ul></ul></figure>`);
function IsometricScene($$anchor, $$props) {
  $.push($$props, true);
  let selected = $.prop($$props, "selected", 3, null), focused = $.prop($$props, "focused", 3, null), layer = $.prop($$props, "layer", 3, null), interactive = $.prop($$props, "interactive", 3, false), size = $.prop($$props, "size", 3, "md");
  const drawing = $.derived(() => isometricView($$props.items, layer(), focused()));
  const scene = $.derived(() => $.get(drawing).scene);
  const focus = $.derived(() => $.get(drawing).focus);
  const visual = operationalView();
  var figure = root_3();
  var figcaption = $.child(figure);
  var text = $.only_child(figcaption, true);
  var node = $.sibling(figcaption, 2);
  SceneViewport(node, {
    get label() {
      return $$props.label;
    },
    get contentWidth() {
      return $.get(scene).width;
    },
    get contentHeight() {
      return $.get(scene).height;
    },
    get focus() {
      return $.get(focus);
    },
    get size() {
      return size();
    },
    children: ($$anchor2, $$slotProps) => {
      var svg = root_1();
      var title = $.child(svg);
      var text_1 = $.only_child(title, true);
      var node_1 = $.sibling(title);
      $.each(node_1, 17, () => $.get(scene).boxes, (box) => box.id, ($$anchor3, box) => {
        {
          let $0 = $.derived(() => selected() ?? void 0);
          let $1 = $.derived(() => interactive() ? $$props.onselectedchange : void 0);
          Mark($$anchor3, {
            get id() {
              return $.get(box).id;
            },
            get label() {
              return $.get(box).label;
            },
            get selected() {
              return $.get($0);
            },
            get onselect() {
              return $.get($1);
            },
            children: ($$anchor4, $$slotProps2) => {
              var fragment_1 = root();
              var polygon = $.first_child(fragment_1);
              var polygon_1 = $.sibling(polygon);
              var polygon_2 = $.sibling(polygon_1);
              $.template_effect(
                ($02, $12, $2) => {
                  $.set_attribute(polygon, "points", $.get(box).left);
                  $.set_attribute(polygon, "fill", $02);
                  $.set_attribute(polygon, "stroke", selected() === $.get(box).id ? ink : mutedInk);
                  $.set_attribute(polygon_1, "points", $.get(box).right);
                  $.set_attribute(polygon_1, "fill", $12);
                  $.set_attribute(polygon_1, "stroke", selected() === $.get(box).id ? ink : mutedInk);
                  $.set_attribute(polygon_2, "points", $.get(box).top);
                  $.set_attribute(polygon_2, "fill", $2);
                  $.set_attribute(polygon_2, "stroke", selected() === $.get(box).id ? ink : mutedInk);
                },
                [
                  () => tint(seriesColor($.get(box).series), 25),
                  () => tint(seriesColor($.get(box).series), 40),
                  () => tint(seriesColor($.get(box).series), selected() === $.get(box).id ? 35 : 15)
                ]
              );
              $.append($$anchor4, fragment_1);
            },
            $$slots: { default: true }
          });
        }
      });
      $.reset(svg);
      $.template_effect(() => {
        $.set_attribute(svg, "width", $.get(scene).width);
        $.set_attribute(svg, "height", $.get(scene).height);
        $.set_attribute(svg, "viewBox", $.get(scene).viewBox);
        $.set_attribute(svg, "aria-label", $$props.label);
        $.set_text(text_1, $$props.label);
      });
      $.append($$anchor2, svg);
    },
    $$slots: { default: true }
  });
  var ul = $.sibling(node, 2);
  $.each(ul, 21, () => $.get(scene).boxes, (box) => box.id, ($$anchor2, box) => {
    var li = root_2();
    var text_2 = $.only_child(li);
    $.template_effect(() => $.set_text(text_2, `${$.get(box).label ?? ""}${$.get(box).layer ? `: ${$.get(box).layer}` : ""}`));
    $.append($$anchor2, li);
  });
  $.reset(ul);
  $.reset(figure);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_class(figure, 1, $0);
      $.set_class(figcaption, 1, $1);
      $.set_text(text, $$props.label);
      $.set_class(ul, 1, $2);
      $.set_attribute(ul, "aria-label", `${$$props.label} entities`);
    },
    [
      () => $.clsx(visual.sceneFigure({ class: $$props.class })),
      () => $.clsx(visual.caption()),
      () => $.clsx(visual.entityList())
    ]
  );
  $.append($$anchor, figure);
  $.pop();
}
export {
  IsometricScene as default
};
