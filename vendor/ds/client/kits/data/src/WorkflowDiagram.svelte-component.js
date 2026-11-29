import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { operationalView } from "./operational.variants.js";
import { observeActivity } from "@reddb-io/design-system/base";
import SceneViewport from "./SceneViewport.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import { operationalToneInk } from "./operational.js";
import { workflowLayout, workflowFocus, workflowNodeLabel } from "./workflow.js";
import { ink, mutedInk, surface, edge, seriesColor, short } from "./visualization.js";
var root = $.from_svg(`<text text-anchor="middle"> </text>`);
var root_1 = $.from_svg(`<text y="-8"> </text>`);
var root_2 = $.from_svg(`<g aria-hidden="true"><animateMotion dur="2s" repeatCount="indefinite"></animateMotion><circle r="3"></circle><!></g>`);
var root_3 = $.from_svg(`<path fill="none"></path><path fill="none"></path><!><!>`, 1);
var root_4 = $.from_svg(`<text> </text>`);
var root_5 = $.from_svg(`<rect></rect><rect></rect>`, 1);
var root_6 = $.from_svg(`<circle r="3"><title> </title></circle>`);
var root_7 = $.from_svg(`<rect></rect><text> </text><text> </text><!><!><!>`, 1);
var root_8 = $.from_svg(`<svg role="group"><title> </title><!><!></svg>`);
var root_9 = $.from_html(`<li> </li>`);
var root_10 = $.from_html(`<div data-workflow-diagram=""><span aria-hidden="true"></span> <p> </p> <!> <ul></ul></div>`);
function WorkflowDiagram($$anchor, $$props) {
  $.push($$props, true);
  let direction = $.prop($$props, "direction", 3, "right"), selected = $.prop($$props, "selected", 3, null), focused = $.prop($$props, "focused", 3, null), interactive = $.prop($$props, "interactive", 3, false), playing = $.prop($$props, "playing", 3, false), size = $.prop($$props, "size", 3, "md");
  let host = $.state(void 0);
  let allowed = $.state(false);
  let unit = $.state(0);
  const scene = $.derived(() => workflowLayout($$props.data, direction(), $.get(unit) || 32));
  const focus = $.derived(() => workflowFocus($.get(scene), focused()));
  $.user_effect(() => {
    if ($.get(host)) return observeActivity($.get(host), (next) => $.set(allowed, next, true));
  });
  const visual = operationalView();
  var div = root_10();
  var span = $.child(div);
  var p = $.sibling(span, 2);
  var text = $.only_child(p, true);
  var node_1 = $.sibling(p, 2);
  SceneViewport(node_1, {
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
      var svg = root_8();
      var title = $.child(svg);
      var text_1 = $.only_child(title, true);
      var node_2 = $.sibling(title);
      $.each(node_2, 17, () => $.get(scene).edges, (channel) => channel.id, ($$anchor3, channel) => {
        {
          let $0 = $.derived(() => `${$.get(channel).label}: ${$.get(channel).source} \u2192 ${$.get(channel).target}`);
          let $1 = $.derived(() => selected() ?? void 0);
          let $2 = $.derived(() => interactive() ? $$props.onselectedchange : void 0);
          Mark($$anchor3, {
            get id() {
              return $.get(channel).id;
            },
            get label() {
              return $.get($0);
            },
            get selected() {
              return $.get($1);
            },
            get onselect() {
              return $.get($2);
            },
            children: ($$anchor4, $$slotProps2) => {
              var fragment_1 = root_3();
              var path = $.first_child(fragment_1);
              var path_1 = $.sibling(path);
              var node_3 = $.sibling(path_1);
              {
                var consequent = ($$anchor5) => {
                  var text_2 = root();
                  var text_3 = $.only_child(text_2, true);
                  $.template_effect(
                    ($02, $12) => {
                      $.set_attribute(text_2, "x", $.get(channel).labelX);
                      $.set_attribute(text_2, "y", $.get(channel).labelY);
                      $.set_attribute(text_2, "fill", mutedInk);
                      $.set_class(text_2, 0, $02);
                      $.set_text(text_3, $12);
                    },
                    [
                      () => $.clsx(visual.nodeText()),
                      () => $.get(channel).channel === 0 ? short($.get(channel).bus, 9) : ""
                    ]
                  );
                  $.append($$anchor5, text_2);
                };
                $.if(node_3, ($$render) => {
                  if ($.get(channel).bus) $$render(consequent);
                });
              }
              var node_4 = $.sibling(node_3);
              {
                var consequent_2 = ($$anchor5) => {
                  var g = root_2();
                  var animateMotion = $.child(g);
                  var circle = $.sibling(animateMotion);
                  var node_5 = $.sibling(circle);
                  {
                    var consequent_1 = ($$anchor6) => {
                      var text_4 = root_1();
                      var text_5 = $.only_child(text_4, true);
                      $.template_effect(
                        ($02, $12) => {
                          $.set_attribute(text_4, "fill", ink);
                          $.set_class(text_4, 0, $02);
                          $.set_text(text_5, $12);
                        },
                        [
                          () => $.clsx(visual.nodeText()),
                          () => short($.get(channel).packetLabel, 12)
                        ]
                      );
                      $.append($$anchor6, text_4);
                    };
                    $.if(node_5, ($$render) => {
                      if ($.get(channel).packetLabel) $$render(consequent_1);
                    });
                  }
                  $.reset(g);
                  $.template_effect(
                    ($02) => {
                      $.set_attribute(animateMotion, "path", $.get(channel).path);
                      $.set_attribute(circle, "fill", $02);
                    },
                    [() => seriesColor(1)]
                  );
                  $.append($$anchor5, g);
                };
                $.if(node_4, ($$render) => {
                  if ($.get(channel).active && playing() && $.get(allowed)) $$render(consequent_2);
                });
              }
              $.template_effect(() => {
                $.set_attribute(path, "d", $.get(channel).path);
                $.set_attribute(path, "stroke", selected() === $.get(channel).id ? ink : mutedInk);
                $.set_attribute(path, "stroke-width", selected() === $.get(channel).id ? 2 : 1.25);
                $.set_attribute(path_1, "d", $.get(channel).arrow);
                $.set_attribute(path_1, "stroke", selected() === $.get(channel).id ? ink : mutedInk);
              });
              $.append($$anchor4, fragment_1);
            },
            $$slots: { default: true }
          });
        }
      });
      var node_6 = $.sibling(node_2);
      $.each(node_6, 17, () => $.get(scene).nodes, (node) => node.id, ($$anchor3, node) => {
        {
          let $0 = $.derived(() => workflowNodeLabel($.get(node)));
          let $1 = $.derived(() => selected() ?? void 0);
          let $2 = $.derived(() => interactive() ? $$props.onselectedchange : void 0);
          Mark($$anchor3, {
            get id() {
              return $.get(node).id;
            },
            get label() {
              return $.get($0);
            },
            get selected() {
              return $.get($1);
            },
            get onselect() {
              return $.get($2);
            },
            children: ($$anchor4, $$slotProps2) => {
              var fragment_3 = root_7();
              var rect = $.first_child(fragment_3);
              var text_6 = $.sibling(rect);
              var text_7 = $.only_child(text_6, true);
              var text_8 = $.sibling(text_6);
              var text_9 = $.only_child(text_8, true);
              var node_7 = $.sibling(text_8);
              {
                var consequent_3 = ($$anchor5) => {
                  var text_10 = root_4();
                  var text_11 = $.only_child(text_10, true);
                  $.template_effect(
                    ($02) => {
                      $.set_attribute(text_10, "x", $.get(node).x + $.get(node).paint.inset);
                      $.set_attribute(text_10, "y", $.get(node).y + $.get(node).paint.descriptionY);
                      $.set_attribute(text_10, "fill", mutedInk);
                      $.set_class(text_10, 0, $02);
                      $.set_text(text_11, $.get(node).paint.description);
                    },
                    [() => $.clsx(visual.nodeText())]
                  );
                  $.append($$anchor5, text_10);
                };
                $.if(node_7, ($$render) => {
                  if ($.get(node).description) $$render(consequent_3);
                });
              }
              var node_8 = $.sibling(node_7);
              {
                var consequent_4 = ($$anchor5) => {
                  var fragment_4 = root_5();
                  var rect_1 = $.first_child(fragment_4);
                  var rect_2 = $.sibling(rect_1);
                  $.template_effect(() => {
                    $.set_attribute(rect_1, "x", $.get(node).x + $.get(node).paint.inset);
                    $.set_attribute(rect_1, "y", $.get(node).y + $.get(node).paint.progressY);
                    $.set_attribute(rect_1, "width", $.get(node).width - $.get(node).paint.inset * 2);
                    $.set_attribute(rect_1, "height", $.get(node).paint.trackHeight);
                    $.set_attribute(rect_1, "fill", edge);
                    $.set_attribute(rect_2, "x", $.get(node).x + $.get(node).paint.inset);
                    $.set_attribute(rect_2, "y", $.get(node).y + $.get(node).paint.progressY);
                    $.set_attribute(rect_2, "width", ($.get(node).width - $.get(node).paint.inset * 2) * $.get(node).percent / 100);
                    $.set_attribute(rect_2, "height", $.get(node).paint.trackHeight);
                    $.set_attribute(rect_2, "fill", ink);
                  });
                  $.append($$anchor5, fragment_4);
                };
                $.if(node_8, ($$render) => {
                  if ($.get(node).percent !== null) $$render(consequent_4);
                });
              }
              var node_9 = $.sibling(node_8);
              $.each(node_9, 17, () => $.get(node).portPositions, (port) => port.id, ($$anchor5, port) => {
                var circle_1 = root_6();
                var title_1 = $.child(circle_1);
                var text_12 = $.only_child(title_1, true);
                $.reset(circle_1);
                $.template_effect(() => {
                  $.set_attribute(circle_1, "cx", $.get(port).x);
                  $.set_attribute(circle_1, "cy", $.get(port).y);
                  $.set_attribute(circle_1, "fill", surface);
                  $.set_attribute(circle_1, "stroke", mutedInk);
                  $.set_text(text_12, $.get(port).label);
                });
                $.append($$anchor5, circle_1);
              });
              $.template_effect(
                ($02, $12, $22, $3) => {
                  $.set_attribute(rect, "x", $.get(node).x);
                  $.set_attribute(rect, "y", $.get(node).y);
                  $.set_attribute(rect, "width", $.get(node).width);
                  $.set_attribute(rect, "height", $.get(node).height);
                  $.set_attribute(rect, "rx", $.get(node).paint.radius);
                  $.set_attribute(rect, "fill", surface);
                  $.set_attribute(rect, "stroke", selected() === $.get(node).id ? ink : mutedInk);
                  $.set_attribute(rect, "stroke-width", selected() === $.get(node).id ? 2 : 1);
                  $.set_attribute(text_6, "x", $.get(node).x + $.get(node).paint.inset);
                  $.set_attribute(text_6, "y", $.get(node).y + $.get(node).paint.labelY);
                  $.set_attribute(text_6, "fill", ink);
                  $.set_class(text_6, 0, $02);
                  $.set_text(text_7, $.get(node).paint.label);
                  $.set_attribute(text_8, "x", $.get(node).x + $.get(node).paint.inset);
                  $.set_attribute(text_8, "y", $.get(node).y + $.get(node).paint.stateY);
                  $.set_attribute(text_8, "fill", $12);
                  $.set_class(text_8, 0, $22);
                  $.set_text(text_9, $3);
                },
                [
                  () => $.clsx(visual.nodeTitle()),
                  () => operationalToneInk($.get(node).tone) ?? mutedInk,
                  () => $.clsx(visual.nodeText()),
                  () => short($.get(node).state, 24)
                ]
              );
              $.append($$anchor4, fragment_3);
            },
            $$slots: { default: true }
          });
        }
      });
      $.reset(svg);
      $.template_effect(() => {
        $.set_attribute(svg, "width", $.get(scene).width);
        $.set_attribute(svg, "height", $.get(scene).height);
        $.set_attribute(svg, "aria-label", $$props.label);
        $.set_text(text_1, $$props.label);
      });
      $.append($$anchor2, svg);
    },
    $$slots: { default: true }
  });
  var ul = $.sibling(node_1, 2);
  $.each(ul, 21, () => $$props.data.nodes, (node) => node.id, ($$anchor2, node) => {
    var li = root_9();
    var text_13 = $.only_child(li);
    $.template_effect(() => $.set_text(text_13, `${$.get(node).label ?? ""}: ${$.get(node).state ?? ""}${$.get(node).progress == null ? "" : `, ${$.get(node).progress}%`}`));
    $.append($$anchor2, li);
  });
  $.reset(ul);
  $.reset(div);
  $.bind_this(div, ($$value) => $.set(host, $$value), () => $.get(host));
  $.template_effect(
    ($0, $1, $2, $3) => {
      $.set_class(div, 1, $0);
      $.set_class(span, 1, $1);
      $.set_class(p, 1, $2);
      $.set_text(text, $$props.label);
      $.set_class(ul, 1, $3);
      $.set_attribute(ul, "aria-label", `${$$props.label} tasks`);
    },
    [
      () => $.clsx(visual.scene({ class: $$props.class })),
      () => $.clsx(visual.probe()),
      () => $.clsx(visual.caption()),
      () => $.clsx(visual.srOnly())
    ]
  );
  $.bind_element_size(span, "clientHeight", ($$value) => $.set(unit, $$value));
  $.append($$anchor, div);
  $.pop();
}
export {
  WorkflowDiagram as default
};
