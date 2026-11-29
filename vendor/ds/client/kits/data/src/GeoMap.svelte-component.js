import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button } from "@reddb-io/design-system/base";
import PanZoomViewport from "./PanZoomViewport.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import { geoData, geoLand, geoLabelIds, MAP_WIDTH, MAP_HEIGHT } from "./geo-map.js";
import { geoMap } from "./geo-map.variants.js";
import { edge, ink, mutedInk, surface, seriesColor } from "./visualization.js";
var root = $.from_html(`<p> </p>`);
var root_1 = $.from_svg(`<path stroke-width="1" fill="none"></path>`);
var root_2 = $.from_svg(`<path fill="var(--reddb-color-muted)" stroke-width="1" fill-rule="evenodd"></path>`);
var root_3 = $.from_svg(`<path fill="none"></path>`);
var root_4 = $.from_svg(`<g role="group"><title> </title><!></g>`);
var root_5 = $.from_svg(`<text class="font-mono"> </text>`);
var root_6 = $.from_svg(`<circle fill="transparent"></circle><circle></circle><!>`, 1);
var root_7 = $.from_svg(`<svg xmlns="http://www.w3.org/2000/svg" role="group"><defs><clipPath><rect></rect></clipPath></defs><g><rect></rect><!><!><!><!><!></g></svg>`);
var root_8 = $.from_html(`<span> </span>`);
var root_9 = $.from_html(`<li><!> <span> </span></li>`);
var root_10 = $.from_html(`<li> </li>`);
var root_11 = $.from_html(`<ul></ul>`);
var root_12 = $.from_html(`<figure data-geo-map=""><figcaption><p> </p> <!></figcaption> <span class="pointer-events-none invisible absolute font-mono text-caption" aria-hidden="true">M</span> <!> <!> <details><summary class="w-fit cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"> </summary> <ul></ul> <!></details></figure>`);
function GeoMap($$anchor, $$props) {
  const id = $.props_id();
  $.push($$props, true);
  let routes = $.prop($$props, "routes", 19, () => []), selected = $.prop($$props, "selected", 15, ""), interactive = $.prop($$props, "interactive", 3, true), size = $.prop($$props, "size", 3, "md"), dataLabel = $.prop($$props, "dataLabel", 3, "Explore locations and routes");
  const styles = geoMap();
  const data = $.derived(() => geoData($$props.points, routes()));
  const land = $.derived(() => geoLand($$props.geography));
  let view = $.state(void 0);
  let glyphWidth = $.state(0);
  let lineHeight = $.state(0);
  const scale = $.derived(() => $.get(view)?.scale ?? 1);
  const labels = $.derived(() => geoLabelIds($.get(data).points, selected(), $.get(scale), $.get(glyphWidth) || 8, $.get(lineHeight) || 16));
  function select(id2) {
    selected(id2);
    $$props.onselectedchange?.(id2);
  }
  var figure = root_12();
  var figcaption = $.child(figure);
  var p = $.child(figcaption);
  var text = $.only_child(p, true);
  var node = $.sibling(p, 2);
  {
    var consequent = ($$anchor2) => {
      var p_1 = root();
      var text_1 = $.only_child(p_1, true);
      $.template_effect(
        ($0) => {
          $.set_class(p_1, 1, $0);
          $.set_text(text_1, $$props.description);
        },
        [() => $.clsx(styles.description())]
      );
      $.append($$anchor2, p_1);
    };
    $.if(node, ($$render) => {
      if ($$props.description) $$render(consequent);
    });
  }
  $.reset(figcaption);
  var span = $.sibling(figcaption, 2);
  var node_1 = $.sibling(span, 2);
  {
    let $0 = $.derived(() => `${$$props.label} map`);
    let $1 = $.derived(() => MAP_WIDTH / MAP_HEIGHT);
    PanZoomViewport(node_1, {
      get label() {
        return $.get($0);
      },
      get contentWidth() {
        return MAP_WIDTH;
      },
      get contentHeight() {
        return MAP_HEIGHT;
      },
      get aspectRatio() {
        return $.get($1);
      },
      get size() {
        return size();
      },
      get view() {
        return $.get(view);
      },
      set view($$value) {
        $.set(view, $$value, true);
      },
      children: ($$anchor2, $$slotProps) => {
        var svg = root_7();
        var defs = $.child(svg);
        var clipPath = $.child(defs);
        var rect = $.only_child(clipPath);
        $.reset(defs);
        var g = $.sibling(defs);
        var rect_1 = $.child(g);
        var node_2 = $.sibling(rect_1);
        $.each(node_2, 16, () => [-60, -30, 0, 30, 60], $.index, ($$anchor3, latitude) => {
          var path_1 = root_1();
          $.template_effect(() => {
            $.set_attribute(path_1, "d", `M0,${(90 - latitude) / 180 * MAP_HEIGHT} H${MAP_WIDTH}`);
            $.set_attribute(path_1, "stroke", edge);
          });
          $.append($$anchor3, path_1);
        });
        var node_3 = $.sibling(node_2);
        $.each(node_3, 16, () => [-120, -60, 0, 60, 120], $.index, ($$anchor3, longitude) => {
          var path_2 = root_1();
          $.template_effect(() => {
            $.set_attribute(path_2, "d", `M${(longitude + 180) / 360 * MAP_WIDTH},0 V${MAP_HEIGHT}`);
            $.set_attribute(path_2, "stroke", edge);
          });
          $.append($$anchor3, path_2);
        });
        var node_4 = $.sibling(node_3);
        $.each(node_4, 17, () => $.get(land), $.index, ($$anchor3, path) => {
          var path_3 = root_2();
          $.template_effect(() => {
            $.set_attribute(path_3, "d", $.get(path));
            $.set_attribute(path_3, "stroke", edge);
          });
          $.append($$anchor3, path_3);
        });
        var node_5 = $.sibling(node_4);
        $.each(node_5, 17, () => $.get(data).routes, (route) => route.id, ($$anchor3, route) => {
          var g_1 = root_4();
          var title = $.child(g_1);
          var text_2 = $.only_child(title, true);
          var node_6 = $.sibling(title);
          $.each(node_6, 17, () => $.get(route).paths, $.index, ($$anchor4, path) => {
            var path_4 = root_3();
            $.template_effect(
              ($02) => {
                $.set_attribute(path_4, "d", $.get(path));
                $.set_attribute(path_4, "stroke", $02);
                $.set_attribute(path_4, "stroke-width", 2 / $.get(scale));
              },
              [() => seriesColor($.get(route).series)]
            );
            $.append($$anchor4, path_4);
          });
          $.reset(g_1);
          $.template_effect(() => {
            $.set_attribute(g_1, "aria-label", $.get(route).label);
            $.set_text(text_2, $.get(route).label);
          });
          $.append($$anchor3, g_1);
        });
        var node_7 = $.sibling(node_5);
        $.each(node_7, 17, () => $.get(data).points, (point) => point.id, ($$anchor3, point) => {
          {
            let $02 = $.derived(() => $.get(point).description ? `${$.get(point).label}: ${$.get(point).description}` : $.get(point).label);
            let $12 = $.derived(() => interactive() ? select : void 0);
            Mark($$anchor3, {
              get id() {
                return $.get(point).id;
              },
              get label() {
                return $.get($02);
              },
              get selected() {
                return selected();
              },
              get onselect() {
                return $.get($12);
              },
              children: ($$anchor4, $$slotProps2) => {
                var fragment_1 = root_6();
                var circle = $.first_child(fragment_1);
                var circle_1 = $.sibling(circle);
                var node_8 = $.sibling(circle_1);
                {
                  var consequent_1 = ($$anchor5) => {
                    var text_3 = root_5();
                    let styles_1;
                    var text_4 = $.only_child(text_3, true);
                    $.template_effect(() => {
                      $.set_attribute(text_3, "x", $.get(point).position[0] + ($.get(point).position[0] > 800 ? -12 : 12) / $.get(scale));
                      $.set_attribute(text_3, "y", $.get(point).position[1] - 10 / $.get(scale));
                      $.set_attribute(text_3, "text-anchor", $.get(point).position[0] > 800 ? "end" : "start");
                      $.set_attribute(text_3, "fill", selected() === $.get(point).id ? ink : mutedInk);
                      styles_1 = $.set_style(text_3, "", styles_1, {
                        "font-size": `calc(var(--reddb-type-caption-font-size) / ${$.get(scale)})`
                      });
                      $.set_text(text_4, $.get(point).label);
                    });
                    $.append($$anchor5, text_3);
                  };
                  var d = $.derived(() => $.get(labels).has($.get(point).id));
                  $.if(node_8, ($$render) => {
                    if ($.get(d)) $$render(consequent_1);
                  });
                }
                $.template_effect(
                  ($03) => {
                    $.set_attribute(circle, "cx", $.get(point).position[0]);
                    $.set_attribute(circle, "cy", $.get(point).position[1]);
                    $.set_attribute(circle, "r", 22 / $.get(scale));
                    $.set_attribute(circle_1, "cx", $.get(point).position[0]);
                    $.set_attribute(circle_1, "cy", $.get(point).position[1]);
                    $.set_attribute(circle_1, "r", (selected() === $.get(point).id ? 6 : 4) / $.get(scale));
                    $.set_attribute(circle_1, "fill", $03);
                    $.set_attribute(circle_1, "stroke", selected() === $.get(point).id ? ink : surface);
                    $.set_attribute(circle_1, "stroke-width", 2 / $.get(scale));
                  },
                  [() => seriesColor($.get(point).series)]
                );
                $.append($$anchor4, fragment_1);
              },
              $$slots: { default: true }
            });
          }
        });
        $.reset(g);
        $.reset(svg);
        $.template_effect(
          ($02) => {
            $.set_attribute(svg, "viewBox", `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`);
            $.set_class(svg, 0, $02);
            $.set_attribute(svg, "aria-label", $$props.label);
            $.set_attribute(clipPath, "id", `${id}-clip`);
            $.set_attribute(rect, "width", MAP_WIDTH);
            $.set_attribute(rect, "height", MAP_HEIGHT);
            $.set_attribute(g, "clip-path", `url(#${id}-clip)`);
            $.set_attribute(rect_1, "width", MAP_WIDTH);
            $.set_attribute(rect_1, "height", MAP_HEIGHT);
            $.set_attribute(rect_1, "fill", surface);
          },
          [() => $.clsx(styles.svg())]
        );
        $.append($$anchor2, svg);
      },
      $$slots: { default: true }
    });
  }
  var node_9 = $.sibling(node_1, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var p_2 = root();
      var text_5 = $.only_child(p_2, true);
      $.template_effect(
        ($0) => {
          $.set_class(p_2, 1, $0);
          $.set_text(text_5, $$props.attribution);
        },
        [() => $.clsx(styles.description())]
      );
      $.append($$anchor2, p_2);
    };
    $.if(node_9, ($$render) => {
      if ($$props.attribution) $$render(consequent_2);
    });
  }
  var details = $.sibling(node_9, 2);
  var summary = $.child(details);
  var text_6 = $.only_child(summary);
  var ul = $.sibling(summary, 2);
  $.each(ul, 21, () => $$props.points, (point) => point.id, ($$anchor2, point) => {
    var li = root_9();
    var node_10 = $.child(li);
    {
      var consequent_3 = ($$anchor3) => {
        {
          let $0 = $.derived(() => selected() === $.get(point).id);
          Button($$anchor3, {
            variant: "ghost",
            size: "sm",
            get "aria-pressed"() {
              return $.get($0);
            },
            onclick: () => select($.get(point).id),
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_7 = $.text();
              $.template_effect(() => $.set_text(text_7, $.get(point).label));
              $.append($$anchor4, text_7);
            },
            $$slots: { default: true }
          });
        }
      };
      var alternate = ($$anchor3) => {
        var span_1 = root_8();
        var text_8 = $.only_child(span_1, true);
        $.template_effect(() => $.set_text(text_8, $.get(point).label));
        $.append($$anchor3, span_1);
      };
      $.if(node_10, ($$render) => {
        if (interactive()) $$render(consequent_3);
        else $$render(alternate, -1);
      });
    }
    var span_2 = $.sibling(node_10, 2);
    var text_9 = $.only_child(span_2);
    $.reset(li);
    $.template_effect(
      ($0, $1, $2) => {
        $.set_class(li, 1, $0);
        $.set_text(text_9, `${$1 ?? ""}\xB0, ${$2 ?? ""}\xB0${$.get(point).description ? ` \xB7 ${$.get(point).description}` : ""}`);
      },
      [
        () => $.clsx(styles.row()),
        () => $.get(point).latitude.toFixed(2),
        () => $.get(point).longitude.toFixed(2)
      ]
    );
    $.append($$anchor2, li);
  });
  $.reset(ul);
  var node_11 = $.sibling(ul, 2);
  {
    var consequent_4 = ($$anchor2) => {
      var ul_1 = root_11();
      $.each(ul_1, 21, routes, (route) => route.id, ($$anchor3, route) => {
        var li_1 = root_10();
        var text_10 = $.only_child(li_1, true);
        $.template_effect(() => $.set_text(text_10, $.get(route).label));
        $.append($$anchor3, li_1);
      });
      $.reset(ul_1);
      $.template_effect(
        ($0) => {
          $.set_class(ul_1, 1, $0);
          $.set_attribute(ul_1, "aria-label", `${$$props.label} routes`);
        },
        [() => $.clsx(styles.list())]
      );
      $.append($$anchor2, ul_1);
    };
    $.if(node_11, ($$render) => {
      if (routes().length) $$render(consequent_4);
    });
  }
  $.reset(details);
  $.reset(figure);
  $.template_effect(
    ($0, $1, $2, $3) => {
      $.set_class(figure, 1, $0);
      $.set_attribute(figure, "aria-labelledby", `${id}-title`);
      $.set_attribute(p, "id", `${id}-title`);
      $.set_class(p, 1, $1);
      $.set_text(text, $$props.label);
      $.set_class(details, 1, $2);
      $.set_text(text_6, `${dataLabel() ?? ""} (${$$props.points.length ?? ""})`);
      $.set_class(ul, 1, $3);
      $.set_attribute(ul, "aria-label", `${$$props.label} locations`);
    },
    [
      () => $.clsx(styles.root({ class: $$props.class })),
      () => $.clsx(styles.title()),
      () => $.clsx(styles.data()),
      () => $.clsx(styles.list())
    ]
  );
  $.bind_element_size(span, "clientWidth", ($$value) => $.set(glyphWidth, $$value));
  $.bind_element_size(span, "clientHeight", ($$value) => $.set(lineHeight, $$value));
  $.append($$anchor, figure);
  $.pop();
}
export {
  GeoMap as default
};
