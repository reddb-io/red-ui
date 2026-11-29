SceneViewport[$.FILENAME] = "kits/data/src/SceneViewport.svelte";
import * as $ from "svelte/internal/server";
import { operationalView } from "./operational.variants.js";
import { sceneViewport } from "./scene-viewport.variants.js";
import { sceneAnnotations } from "./scene-annotations.js";
import { Button, quietControl, useReducedMotion } from "@reddb-io/design-system/base";
import PanZoomViewport from "./PanZoomViewport.svelte-component.js";
function SceneViewport($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
        $.push_element($$renderer3, "div", 131, 0);
        {
          let overlay = function($$renderer4) {
            $.validate_snippet_args($$renderer4);
            $$renderer4.push(`<div${$.attr_class($.clsx(a.annotations()))}>`);
            $.push_element($$renderer4, "div", 165, 6);
            $$renderer4.push(`<!--[-->`);
            const each_array = $.ensure_array_like(labels());
            for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
              let item = each_array[$$index];
              if (onannotationselect) {
                $$renderer4.push(`<!--[0--><button type="button" hidden=""${$.attr("data-scene-annotation", item.id)}${$.attr("data-x", item.x)}${$.attr("data-y", item.y)}${$.attr("data-selected", selected === item.id)}${$.attr("aria-pressed", selected === item.id)}${$.attr_class($.clsx(quietControl({ ink: "foreground", class: a.annotation() })))}>`);
                $.push_element($$renderer4, "button", 167, 34);
                $$renderer4.push(`<span${$.attr_class($.clsx(a.label()))}>`);
                $.push_element($$renderer4, "span", 177, 15);
                $$renderer4.push(`${$.escape(item.label)}</span>`);
                $.pop_element();
                if (item.description) {
                  $$renderer4.push(`<!--[0--><span${$.attr_class($.clsx(a.description()))}>`);
                  $.push_element($$renderer4, "span", 178, 37);
                  $$renderer4.push(`${$.escape(item.description)}</span>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]--></button>`);
                $.pop_element();
              } else {
                $$renderer4.push(`<!--[-1--><div hidden=""${$.attr("data-scene-annotation", item.id)}${$.attr("data-x", item.x)}${$.attr("data-y", item.y)}${$.attr("data-selected", selected === item.id)}${$.attr_class($.clsx(a.annotation()))}>`);
                $.push_element($$renderer4, "div", 182, 17);
                $$renderer4.push(`<span${$.attr_class($.clsx(a.label()))}>`);
                $.push_element($$renderer4, "span", 190, 14);
                $$renderer4.push(`${$.escape(item.label)}</span>`);
                $.pop_element();
                if (item.description) {
                  $$renderer4.push(`<!--[0--><span${$.attr_class($.clsx(a.description()))}>`);
                  $.push_element($$renderer4, "span", 191, 37);
                  $$renderer4.push(`${$.escape(item.description)}</span>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]--></div>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]-->`);
            }
            $$renderer4.push(`<!--]--></div>`);
            $.pop_element();
          };
          $.prevent_snippet_stringification(overlay);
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
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<div${$.attr_class($.clsx(visual.sceneContent()))}>`);
              $.push_element($$renderer4, "div", 143, 5);
              if (grid) {
                $$renderer4.push(`<!--[0--><svg aria-hidden="true"${$.attr_class($.clsx(visual.overlay()))}>`);
                $.push_element($$renderer4, "svg", 144, 16);
                $$renderer4.push(`<defs>`);
                $.push_element($$renderer4, "defs", 145, 11);
                $$renderer4.push(`<pattern${$.attr("id", id)} width="24" height="24" patternUnits="userSpaceOnUse">`);
                $.push_element($$renderer4, "pattern", 146, 13);
                $$renderer4.push(`<circle cx="1" cy="1" r="1" fill="var(--reddb-color-muted)">`);
                $.push_element($$renderer4, "circle", 147, 15);
                $$renderer4.push(`</circle>`);
                $.pop_element();
                $$renderer4.push(`</pattern>`);
                $.pop_element();
                $$renderer4.push(`</defs>`);
                $.pop_element();
                $$renderer4.push(`<rect width="100%" height="100%"${$.attr("fill", `url(#${id})`)}>`);
                $.push_element($$renderer4, "rect", 154, 11);
                $$renderer4.push(`</rect>`);
                $.pop_element();
                $$renderer4.push(`</svg>`);
                $.pop_element();
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--> <div${$.attr_class($.clsx(visual.staticDrawing()))}>`);
              $.push_element($$renderer4, "div", 156, 6);
              children($$renderer4);
              $$renderer4.push(`<!----></div>`);
              $.pop_element();
              $$renderer4.push(` <div data-scene-engine="" aria-hidden="true"${$.attr_class($.clsx(visual.engine()))}>`);
              $.push_element($$renderer4, "div", 157, 6);
              $$renderer4.push(`</div>`);
              $.pop_element();
              $$renderer4.push(`</div>`);
              $.pop_element();
            }),
            $$slots: { overlay: true, default: true }
          });
        }
        $$renderer3.push(`<!----> `);
        if (follow !== void 0) {
          $$renderer3.push(`<!--[0--><div${$.attr_class($.clsx(a.followControls()))}>`);
          $.push_element($$renderer3, "div", 199, 28);
          Button($$renderer3, {
            size: "sm",
            variant: "secondary",
            "aria-pressed": following && !motion.current,
            disabled: !follow || motion.current,
            onclick: () => setFollowing(!following, "control"),
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->${$.escape(following ? pauseFollowLabel : followLabel)}`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!---->`);
          if (motion.current) {
            $$renderer3.push(`<!--[0--><span${$.attr_class($.clsx(a.note()))}>`);
            $.push_element($$renderer3, "span", 207, 27);
            $$renderer3.push(`${$.escape(reducedMotionLabel)}</span>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (error) {
          $$renderer3.push(`<!--[0--><p role="status"${$.attr_class($.clsx(visual.note()))}>`);
          $.push_element($$renderer3, "p", 210, 13);
          $$renderer3.push(`${$.escape(error)}</p>`);
          $.pop_element();
          $$renderer3.push(` `);
          Button($$renderer3, {
            size: "sm",
            onclick: () => attempt++,
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->Retry renderer`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!---->`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div>`);
        $.pop_element();
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { following });
    },
    SceneViewport
  );
}
SceneViewport.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SceneViewport_default = SceneViewport;
export {
  SceneViewport_default as default
};
