import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { operationalView } from "./operational.variants.js";
import { untrack } from "svelte";
import { sceneViewport } from "./scene-viewport.variants.js";
import { mountSceneAnnotations, sceneAnnotations } from "./scene-annotations.js";
import { Button, quietControl, useReducedMotion } from "@reddb-io/design-system/base";
import PanZoomViewport from "./PanZoomViewport.svelte-component.js";
import { mountSceneCamera, mountSceneEngine } from "./scene-viewport.js";
var root = $.from_html(`<span> </span>`);
var root_1 = $.from_html(`<button type="button" hidden=""><span> </span><!></button>`);
var root_2 = $.from_html(`<div hidden=""><span> </span><!></div>`);
var root_3 = $.from_html(`<div></div>`);
var root_4 = $.from_svg(`<svg aria-hidden="true"><defs><pattern width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="var(--reddb-color-muted)"></circle></pattern></defs><rect width="100%" height="100%"></rect></svg>`);
var root_5 = $.from_html(`<div><!> <div><!></div> <div data-scene-engine="" aria-hidden="true"></div></div>`);
var root_6 = $.from_html(`<div><!><!></div>`);
var root_7 = $.from_html(`<p role="status"> </p> <!>`, 1);
var root_8 = $.from_html(`<div data-scene-viewport=""><!> <!> <!></div>`);
function SceneViewport($$anchor, $$props) {
  const id = $.props_id();
  $.push($$props, true);
  let size = $.prop($$props, "size", 3, "md"), focus = $.prop($$props, "focus", 3, null), annotations = $.prop($$props, "annotations", 19, () => []), selected = $.prop($$props, "selected", 3, null), following = $.prop($$props, "following", 15, false), followLabel = $.prop($$props, "followLabel", 3, "Follow"), pauseFollowLabel = $.prop($$props, "pauseFollowLabel", 3, "Pause following"), reducedMotionLabel = $.prop($$props, "reducedMotionLabel", 3, "Following is paused for reduced motion."), grid = $.prop($$props, "grid", 3, true);
  let host = $.state(void 0);
  let engineHost = $.state(void 0);
  let view = $.state($.proxy({ x: 0, y: 0, scale: 1 }));
  let error = $.state(null);
  let attempt = $.state(0);
  const motion = useReducedMotion();
  const a = sceneViewport();
  const labels = $.derived(() => sceneAnnotations(annotations()));
  let labelLayout;
  function setFollowing(next, reason) {
    following(next);
    $$props.onfollowingchange?.(next, reason);
  }
  function navigate() {
    if (following()) setFollowing(false, "navigate");
  }
  $.user_effect(() => {
    if ($.get(host)) {
      labelLayout = mountSceneAnnotations($.get(host));
      return () => {
        labelLayout?.destroy();
        labelLayout = void 0;
      };
    }
  });
  $.user_effect(() => {
    $.get(labels);
    selected();
    if ($.get(view)) labelLayout?.update($.get(view));
  });
  let camera = $.state(void 0);
  $.user_effect(() => {
    if ($.get(host)) {
      $.set(camera, mountSceneCamera($.get(host), (next) => $.set(view, next, true)), true);
      return () => {
        $.get(camera)?.destroy();
        $.set(camera, void 0);
      };
    }
  });
  $.user_effect(() => {
    const reason = $.get(camera)?.update(
      focus() ?? {
        x: 0,
        y: 0,
        width: $$props.contentWidth,
        height: $$props.contentHeight
      },
      $$props.follow,
      following(),
      motion.current
    );
    if (reason) untrack(() => setFollowing(false, reason));
  });
  let renderer;
  $.user_effect(() => {
    $.get(attempt);
    if (!$.get(engineHost) || !$$props.engine) return;
    $.set(error, null);
    renderer = mountSceneEngine($.get(engineHost), $$props.engine, $$props.label, untrack(() => $$props.data), (message) => $.set(error, message, true));
    return () => {
      renderer?.destroy();
      renderer = void 0;
    };
  });
  $.user_effect(() => {
    renderer?.update($$props.data);
  });
  const visual = operationalView();
  var div = root_8();
  var node = $.child(div);
  {
    const overlay = ($$anchor2) => {
      var div_1 = root_3();
      $.each(div_1, 21, () => $.get(labels), (item) => item.id, ($$anchor3, item) => {
        var fragment = $.comment();
        var node_1 = $.first_child(fragment);
        {
          var consequent_1 = ($$anchor4) => {
            var button = root_1();
            var span = $.child(button);
            var text = $.only_child(span, true);
            var node_2 = $.sibling(span);
            {
              var consequent = ($$anchor5) => {
                var span_1 = root();
                var text_1 = $.only_child(span_1, true);
                $.template_effect(
                  ($0) => {
                    $.set_class(span_1, 1, $0);
                    $.set_text(text_1, $.get(item).description);
                  },
                  [() => $.clsx(a.description())]
                );
                $.append($$anchor5, span_1);
              };
              $.if(node_2, ($$render) => {
                if ($.get(item).description) $$render(consequent);
              });
            }
            $.reset(button);
            $.template_effect(
              ($0, $1) => {
                $.set_attribute(button, "data-scene-annotation", $.get(item).id);
                $.set_attribute(button, "data-x", $.get(item).x);
                $.set_attribute(button, "data-y", $.get(item).y);
                $.set_attribute(button, "data-selected", selected() === $.get(item).id);
                $.set_attribute(button, "aria-pressed", selected() === $.get(item).id);
                $.set_class(button, 1, $0);
                $.set_class(span, 1, $1);
                $.set_text(text, $.get(item).label);
              },
              [
                () => $.clsx(quietControl({ ink: "foreground", class: a.annotation() })),
                () => $.clsx(a.label())
              ]
            );
            $.delegated("click", button, () => $$props.onannotationselect?.($.get(item).id));
            $.append($$anchor4, button);
          };
          var alternate = ($$anchor4) => {
            var div_2 = root_2();
            var span_2 = $.child(div_2);
            var text_2 = $.only_child(span_2, true);
            var node_3 = $.sibling(span_2);
            {
              var consequent_2 = ($$anchor5) => {
                var span_3 = root();
                var text_3 = $.only_child(span_3, true);
                $.template_effect(
                  ($0) => {
                    $.set_class(span_3, 1, $0);
                    $.set_text(text_3, $.get(item).description);
                  },
                  [() => $.clsx(a.description())]
                );
                $.append($$anchor5, span_3);
              };
              $.if(node_3, ($$render) => {
                if ($.get(item).description) $$render(consequent_2);
              });
            }
            $.reset(div_2);
            $.template_effect(
              ($0, $1) => {
                $.set_attribute(div_2, "data-scene-annotation", $.get(item).id);
                $.set_attribute(div_2, "data-x", $.get(item).x);
                $.set_attribute(div_2, "data-y", $.get(item).y);
                $.set_attribute(div_2, "data-selected", selected() === $.get(item).id);
                $.set_class(div_2, 1, $0);
                $.set_class(span_2, 1, $1);
                $.set_text(text_2, $.get(item).label);
              },
              [() => $.clsx(a.annotation()), () => $.clsx(a.label())]
            );
            $.append($$anchor4, div_2);
          };
          $.if(node_1, ($$render) => {
            if ($$props.onannotationselect) $$render(consequent_1);
            else $$render(alternate, -1);
          });
        }
        $.append($$anchor3, fragment);
      });
      $.reset(div_1);
      $.template_effect(($0) => $.set_class(div_1, 1, $0), [() => $.clsx(a.annotations())]);
      $.append($$anchor2, div_1);
    };
    PanZoomViewport(node, {
      get label() {
        return $$props.label;
      },
      get contentWidth() {
        return $$props.contentWidth;
      },
      get contentHeight() {
        return $$props.contentHeight;
      },
      get size() {
        return size();
      },
      onnavigate: navigate,
      get view() {
        return $.get(view);
      },
      set view($$value) {
        $.set(view, $$value, true);
      },
      overlay,
      children: ($$anchor2, $$slotProps) => {
        var div_3 = root_5();
        var node_4 = $.child(div_3);
        {
          var consequent_3 = ($$anchor3) => {
            var svg = root_4();
            var defs = $.child(svg);
            var pattern = $.only_child(defs);
            var rect = $.sibling(defs);
            $.reset(svg);
            $.template_effect(
              ($0) => {
                $.set_class(svg, 0, $0);
                $.set_attribute(pattern, "id", id);
                $.set_attribute(rect, "fill", `url(#${id})`);
              },
              [() => $.clsx(visual.overlay())]
            );
            $.append($$anchor3, svg);
          };
          $.if(node_4, ($$render) => {
            if (grid()) $$render(consequent_3);
          });
        }
        var div_4 = $.sibling(node_4, 2);
        var node_5 = $.child(div_4);
        $.snippet(node_5, () => $$props.children);
        $.reset(div_4);
        var div_5 = $.sibling(div_4, 2);
        $.bind_this(div_5, ($$value) => $.set(engineHost, $$value), () => $.get(engineHost));
        $.reset(div_3);
        $.template_effect(
          ($0, $1, $2) => {
            $.set_class(div_3, 1, $0);
            $.set_class(div_4, 1, $1);
            $.set_class(div_5, 1, $2);
          },
          [
            () => $.clsx(visual.sceneContent()),
            () => $.clsx(visual.staticDrawing()),
            () => $.clsx(visual.engine())
          ]
        );
        $.append($$anchor2, div_3);
      },
      $$slots: { overlay: true, default: true }
    });
  }
  var node_6 = $.sibling(node, 2);
  {
    var consequent_5 = ($$anchor2) => {
      var div_6 = root_6();
      var node_7 = $.child(div_6);
      {
        let $0 = $.derived(() => following() && !motion.current);
        let $1 = $.derived(() => !$$props.follow || motion.current);
        Button(node_7, {
          size: "sm",
          variant: "secondary",
          get "aria-pressed"() {
            return $.get($0);
          },
          get disabled() {
            return $.get($1);
          },
          onclick: () => setFollowing(!following(), "control"),
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text_4 = $.text();
            $.template_effect(() => $.set_text(text_4, following() ? pauseFollowLabel() : followLabel()));
            $.append($$anchor3, text_4);
          },
          $$slots: { default: true }
        });
      }
      var node_8 = $.sibling(node_7);
      {
        var consequent_4 = ($$anchor3) => {
          var span_4 = root();
          var text_5 = $.only_child(span_4, true);
          $.template_effect(
            ($0) => {
              $.set_class(span_4, 1, $0);
              $.set_text(text_5, reducedMotionLabel());
            },
            [() => $.clsx(a.note())]
          );
          $.append($$anchor3, span_4);
        };
        $.if(node_8, ($$render) => {
          if (motion.current) $$render(consequent_4);
        });
      }
      $.reset(div_6);
      $.template_effect(($0) => $.set_class(div_6, 1, $0), [() => $.clsx(a.followControls())]);
      $.append($$anchor2, div_6);
    };
    $.if(node_6, ($$render) => {
      if ($$props.follow !== void 0) $$render(consequent_5);
    });
  }
  var node_9 = $.sibling(node_6, 2);
  {
    var consequent_6 = ($$anchor2) => {
      var fragment_2 = root_7();
      var p = $.first_child(fragment_2);
      var text_6 = $.only_child(p, true);
      var node_10 = $.sibling(p, 2);
      Button(node_10, {
        size: "sm",
        onclick: () => $.update(attempt),
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_7 = $.text("Retry renderer");
          $.append($$anchor3, text_7);
        },
        $$slots: { default: true }
      });
      $.template_effect(
        ($0) => {
          $.set_class(p, 1, $0);
          $.set_text(text_6, $.get(error));
        },
        [() => $.clsx(visual.note())]
      );
      $.append($$anchor2, fragment_2);
    };
    $.if(node_9, ($$render) => {
      if ($.get(error)) $$render(consequent_6);
    });
  }
  $.reset(div);
  $.bind_this(div, ($$value) => $.set(host, $$value), () => $.get(host));
  $.template_effect(($0) => $.set_class(div, 1, $0), [() => $.clsx(visual.scene({ class: $$props.class }))]);
  $.append($$anchor, div);
  $.pop();
}
$.delegate(["click"]);
export {
  SceneViewport as default
};
