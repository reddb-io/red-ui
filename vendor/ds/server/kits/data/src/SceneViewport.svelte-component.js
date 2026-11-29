import * as $ from "svelte/internal/server";
import { operationalView } from "./operational.variants.js";
import { sceneViewport } from "./scene-viewport.variants.js";
import { sceneAnnotations } from "./scene-annotations.js";
import { Button, quietControl, useReducedMotion } from "@reddb-io/design-system/base";
import PanZoomViewport from "./PanZoomViewport.svelte-component.js";
function SceneViewport($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const id = $.props_id($$renderer2);
    let {
      label,
      contentWidth,
      contentHeight,
      size = "md",
      focus = null,
      annotations = [],
      selected = null,
      onannotationselect,
      follow,
      following = false,
      onfollowingchange,
      followLabel = "Follow",
      pauseFollowLabel = "Pause following",
      reducedMotionLabel = "Following is paused for reduced motion.",
      grid = true,
      engine,
      data,
      children,
      class: className
    } = $$props;
    let host = void 0;
    let engineHost = void 0;
    let view = { x: 0, y: 0, scale: 1 };
    let error = null;
    let attempt = 0;
    const motion = useReducedMotion();
    const a = sceneViewport();
    const labels = $.derived(() => sceneAnnotations(annotations));
    let labelLayout;
    function setFollowing(next, reason) {
      following = next;
      onfollowingchange?.(next, reason);
    }
    function navigate() {
      if (following) setFollowing(false, "navigate");
    }
    let camera = void 0;
    let renderer;
    const visual = operationalView();
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<div data-scene-viewport=""${$.attr_class($.clsx(visual.scene({ class: className })))}>`);
      {
        let overlay = function($$renderer4) {
          $$renderer4.push(`<div${$.attr_class($.clsx(a.annotations()))}><!--[-->`);
          const each_array = $.ensure_array_like(labels());
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let item = each_array[$$index];
            if (onannotationselect) {
              $$renderer4.push(`<!--[0--><button type="button" hidden=""${$.attr("data-scene-annotation", item.id)}${$.attr("data-x", item.x)}${$.attr("data-y", item.y)}${$.attr("data-selected", selected === item.id)}${$.attr("aria-pressed", selected === item.id)}${$.attr_class($.clsx(quietControl({ ink: "foreground", class: a.annotation() })))}><span${$.attr_class($.clsx(a.label()))}>${$.escape(item.label)}</span>`);
              if (item.description) {
                $$renderer4.push(`<!--[0--><span${$.attr_class($.clsx(a.description()))}>${$.escape(item.description)}</span>`);
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--></button>`);
            } else {
              $$renderer4.push(`<!--[-1--><div hidden=""${$.attr("data-scene-annotation", item.id)}${$.attr("data-x", item.x)}${$.attr("data-y", item.y)}${$.attr("data-selected", selected === item.id)}${$.attr_class($.clsx(a.annotation()))}><span${$.attr_class($.clsx(a.label()))}>${$.escape(item.label)}</span>`);
              if (item.description) {
                $$renderer4.push(`<!--[0--><span${$.attr_class($.clsx(a.description()))}>${$.escape(item.description)}</span>`);
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--></div>`);
            }
            $$renderer4.push(`<!--]-->`);
          }
          $$renderer4.push(`<!--]--></div>`);
        };
        PanZoomViewport($$renderer3, {
          label,
          contentWidth,
          contentHeight,
          size,
          onnavigate: navigate,
          get view() {
            return view;
          },
          set view($$value) {
            view = $$value;
            $$settled = false;
          },
          overlay,
          children: ($$renderer4) => {
            $$renderer4.push(`<div${$.attr_class($.clsx(visual.sceneContent()))}>`);
            if (grid) {
              $$renderer4.push(`<!--[0--><svg aria-hidden="true"${$.attr_class($.clsx(visual.overlay()))}><defs><pattern${$.attr("id", id)} width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="var(--reddb-color-muted)"></circle></pattern></defs><rect width="100%" height="100%"${$.attr("fill", `url(#${id})`)}></rect></svg>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> <div${$.attr_class($.clsx(visual.staticDrawing()))}>`);
            children($$renderer4);
            $$renderer4.push(`<!----></div> <div data-scene-engine="" aria-hidden="true"${$.attr_class($.clsx(visual.engine()))}></div></div>`);
          },
          $$slots: { overlay: true, default: true }
        });
      }
      $$renderer3.push(`<!----> `);
      if (follow !== void 0) {
        $$renderer3.push(`<!--[0--><div${$.attr_class($.clsx(a.followControls()))}>`);
        Button($$renderer3, {
          size: "sm",
          variant: "secondary",
          "aria-pressed": following && !motion.current,
          disabled: !follow || motion.current,
          onclick: () => setFollowing(!following, "control"),
          children: ($$renderer4) => {
            $$renderer4.push(`<!---->${$.escape(following ? pauseFollowLabel : followLabel)}`);
          },
          $$slots: { default: true }
        });
        $$renderer3.push(`<!---->`);
        if (motion.current) {
          $$renderer3.push(`<!--[0--><span${$.attr_class($.clsx(a.note()))}>${$.escape(reducedMotionLabel)}</span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> `);
      if (error) {
        $$renderer3.push(`<!--[0--><p role="status"${$.attr_class($.clsx(visual.note()))}>${$.escape(error)}</p> `);
        Button($$renderer3, {
          size: "sm",
          onclick: () => attempt++,
          children: ($$renderer4) => {
            $$renderer4.push(`<!---->Retry renderer`);
          },
          $$slots: { default: true }
        });
        $$renderer3.push(`<!---->`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></div>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
    $.bind_props($$props, { following });
  });
}
export {
  SceneViewport as default
};
