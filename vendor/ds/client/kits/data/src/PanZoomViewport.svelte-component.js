import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { onMount, untrack } from "svelte";
import { Button } from "@reddb-io/design-system/base";
import { checkView, fitView, zoomView } from "./pan-zoom.js";
import { panZoom } from "./pan-zoom.variants.js";
var root_1 = $.from_html(`<div role="group"><!> <!> <span aria-live="off"> </span> <!></div>`);
var root_2 = $.from_html(`<div data-pan-zoom=""><p class="sr-only"> </p> <div role="region" tabindex="0"><div data-pan-zoom-content=""><!></div> <!></div> <!></div>`);
function PanZoomViewport($$anchor, $$props) {
  const id = $.props_id();
  $.push($$props, true);
  let view = $.prop($$props, "view", 15), minScale = $.prop($$props, "minScale", 3, 0.05), maxScale = $.prop($$props, "maxScale", 3, 8), size = $.prop($$props, "size", 3, "md"), showControls = $.prop($$props, "showControls", 3, true), zoomInLabel = $.prop($$props, "zoomInLabel", 3, "Zoom in"), zoomOutLabel = $.prop($$props, "zoomOutLabel", 3, "Zoom out"), fitLabel = $.prop($$props, "fitLabel", 3, "Fit"), instructions = $.prop($$props, "instructions", 3, "Drag to pan. Use arrow keys to move, plus or minus to zoom, and Home to fit. Control or Command plus wheel zooms around the pointer.");
  const styles = panZoom();
  const rows = { sm: 6, md: 10, lg: 14 };
  let viewport = $.state(void 0);
  let width = $.state(0);
  let height = $.state(0);
  let interacted = false;
  const initialView = untrack(() => view());
  const current = $.derived(() => {
    fitView({ width: $$props.contentWidth, height: $$props.contentHeight }, { width: 1, height: 1 }, minScale(), maxScale());
    if ($$props.aspectRatio !== void 0 && (!Number.isFinite($$props.aspectRatio) || $$props.aspectRatio <= 0)) throw new Error("PanZoomViewport: aspectRatio must be finite and positive");
    return checkView(view() ?? { x: 0, y: 0, scale: 1 }, minScale(), maxScale());
  });
  const pointers = /* @__PURE__ */ new Map();
  function update(next, manual = true) {
    if (manual) $$props.onnavigate?.();
    view(checkView(next, minScale(), maxScale()));
    $$props.onviewchange?.(view());
  }
  function reset(manual = false) {
    if ($.get(width) && $.get(height)) update(fitView({ width: $$props.contentWidth, height: $$props.contentHeight }, { width: $.get(width), height: $.get(height) }, minScale(), maxScale()), manual);
  }
  function zoom(factor, anchor = { x: $.get(width) / 2, y: $.get(height) / 2 }) {
    interacted = true;
    update(zoomView($.get(current), factor, anchor, minScale(), maxScale()));
  }
  $.user_effect(() => {
    if ($.get(width) && $.get(height) && !interacted && !initialView) untrack(reset);
  });
  function point(event) {
    const box = $.get(viewport).getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }
  function interactive(target) {
    return target instanceof Element && target.closest("button,a,input,textarea,select,[contenteditable=true],[role=button],[role=link]");
  }
  function down(event) {
    if (event.button !== 0 || interactive(event.target)) return;
    interacted = true;
    event.preventDefault();
    $.get(viewport)?.focus({ preventScroll: true });
    pointers.set(event.pointerId, point(event));
    $.get(viewport)?.setPointerCapture(event.pointerId);
  }
  function move(event) {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const next = point(event), other = [...pointers.entries()].find(([id2]) => id2 !== event.pointerId)?.[1];
    if (other) {
      const before = Math.hypot(previous.x - other.x, previous.y - other.y), after = Math.hypot(next.x - other.x, next.y - other.y);
      const oldCenter = { x: (previous.x + other.x) / 2, y: (previous.y + other.y) / 2 };
      const newCenter = { x: (next.x + other.x) / 2, y: (next.y + other.y) / 2 };
      const scaled = zoomView($.get(current), before > 0 ? Math.max(0.01, after / before) : 1, oldCenter, minScale(), maxScale());
      update({
        ...scaled,
        x: scaled.x + newCenter.x - oldCenter.x,
        y: scaled.y + newCenter.y - oldCenter.y
      });
    } else update({
      ...$.get(current),
      x: $.get(current).x + next.x - previous.x,
      y: $.get(current).y + next.y - previous.y
    });
    pointers.set(event.pointerId, next);
  }
  function release(event) {
    pointers.delete(event.pointerId);
  }
  function revealFocus(event) {
    if (!$.get(viewport) || event.target === $.get(viewport) || !(event.target instanceof Element)) return;
    const box = $.get(viewport).getBoundingClientRect(), target = event.target.getBoundingClientRect();
    const dx = target.left < box.left ? box.left - target.left : target.right > box.right ? box.right - target.right : 0;
    const dy = target.top < box.top ? box.top - target.top : target.bottom > box.bottom ? box.bottom - target.bottom : 0;
    if (dx || dy) {
      interacted = true;
      update({
        ...$.get(current),
        x: $.get(current).x + dx,
        y: $.get(current).y + dy
      });
    }
    $.get(viewport).scrollLeft = 0;
    $.get(viewport).scrollTop = 0;
  }
  onMount(() => {
    const root = $.get(viewport);
    function wheel(event) {
      if (!event.ctrlKey && !event.metaKey || interactive(event.target)) return;
      event.preventDefault();
      zoom(Math.exp(-Math.max(-100, Math.min(100, event.deltaY)) * 0.01), point(event));
    }
    root.addEventListener("wheel", wheel, { passive: false });
    return () => {
      root.removeEventListener("wheel", wheel);
      pointers.clear();
    };
  });
  function key(event) {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "+" || event.key === "=") zoom(1.2);
    else if (event.key === "-") zoom(1 / 1.2);
    else if (event.key === "Home" || event.key === "0") {
      interacted = false;
      reset(true);
    } else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
      interacted = true;
      const distance = Math.min($.get(width), $.get(height)) / 10;
      update({
        ...$.get(current),
        x: $.get(current).x + (event.key === "ArrowLeft" ? distance : event.key === "ArrowRight" ? -distance : 0),
        y: $.get(current).y + (event.key === "ArrowUp" ? distance : event.key === "ArrowDown" ? -distance : 0)
      });
    } else return;
    event.preventDefault();
  }
  var div = root_2();
  var p = $.child(div);
  var text = $.only_child(p, true);
  var div_1 = $.sibling(p, 2);
  let styles_1;
  var div_2 = $.child(div_1);
  let styles_2;
  var node = $.child(div_2);
  $.snippet(node, () => $$props.children);
  $.reset(div_2);
  var node_1 = $.sibling(div_2, 2);
  $.snippet(node_1, () => $$props.overlay ?? $.noop, () => $.get(current));
  $.reset(div_1);
  $.bind_this(div_1, ($$value) => $.set(viewport, $$value), () => $.get(viewport));
  var node_2 = $.sibling(div_1, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var fragment = $.comment();
      var node_3 = $.first_child(fragment);
      {
        var consequent = ($$anchor3) => {
          var fragment_1 = $.comment();
          var node_4 = $.first_child(fragment_1);
          $.snippet(node_4, () => $$props.controls, () => ({
            zoomIn: () => zoom(1.2),
            zoomOut: () => zoom(1 / 1.2),
            reset: () => reset(true),
            view: $.get(current)
          }));
          $.append($$anchor3, fragment_1);
        };
        var alternate = ($$anchor3) => {
          var div_3 = root_1();
          var node_5 = $.child(div_3);
          {
            let $0 = $.derived(() => $.get(current).scale >= maxScale());
            Button(node_5, {
              size: "sm",
              variant: "secondary",
              get disabled() {
                return $.get($0);
              },
              onclick: () => zoom(1.2),
              children: ($$anchor4, $$slotProps) => {
                $.next();
                var text_1 = $.text();
                $.template_effect(() => $.set_text(text_1, zoomInLabel()));
                $.append($$anchor4, text_1);
              },
              $$slots: { default: true }
            });
          }
          var node_6 = $.sibling(node_5, 2);
          {
            let $0 = $.derived(() => $.get(current).scale <= minScale());
            Button(node_6, {
              size: "sm",
              variant: "secondary",
              get disabled() {
                return $.get($0);
              },
              onclick: () => zoom(1 / 1.2),
              children: ($$anchor4, $$slotProps) => {
                $.next();
                var text_2 = $.text();
                $.template_effect(() => $.set_text(text_2, zoomOutLabel()));
                $.append($$anchor4, text_2);
              },
              $$slots: { default: true }
            });
          }
          var span = $.sibling(node_6, 2);
          var text_3 = $.only_child(span);
          var node_7 = $.sibling(span, 2);
          Button(node_7, {
            size: "sm",
            variant: "ghost",
            onclick: () => {
              interacted = false;
              reset(true);
            },
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_4 = $.text();
              $.template_effect(() => $.set_text(text_4, fitLabel()));
              $.append($$anchor4, text_4);
            },
            $$slots: { default: true }
          });
          $.reset(div_3);
          $.template_effect(
            ($0, $1, $2) => {
              $.set_class(div_3, 1, $0);
              $.set_attribute(div_3, "aria-label", `${$$props.label} controls`);
              $.set_class(span, 1, $1);
              $.set_text(text_3, `${$2 ?? ""}%`);
            },
            [
              () => $.clsx(styles.controls()),
              () => $.clsx(styles.status()),
              () => Math.round($.get(current).scale * 100)
            ]
          );
          $.append($$anchor3, div_3);
        };
        $.if(node_3, ($$render) => {
          if ($$props.controls) $$render(consequent);
          else $$render(alternate, -1);
        });
      }
      $.append($$anchor2, fragment);
    };
    $.if(node_2, ($$render) => {
      if (showControls()) $$render(consequent_1);
    });
  }
  $.reset(div);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_class(div, 1, $0);
      $.set_attribute(p, "id", `${id}-instructions`);
      $.set_text(text, instructions());
      $.set_class(div_1, 1, $1);
      $.set_attribute(div_1, "aria-label", $$props.label);
      $.set_attribute(div_1, "aria-describedby", `${id}-instructions`);
      styles_1 = $.set_style(div_1, "", styles_1, {
        height: $$props.aspectRatio === void 0 ? `calc(var(--reddb-spatial-control-height-md) * ${rows[size()]})` : void 0,
        "aspect-ratio": $$props.aspectRatio,
        "max-height": `calc(var(--reddb-spatial-control-height-md) * ${rows[size()]})`
      });
      $.set_class(div_2, 1, $2);
      styles_2 = $.set_style(div_2, "", styles_2, {
        width: `${$$props.contentWidth}px`,
        height: `${$$props.contentHeight}px`,
        transform: `translate(${$.get(current).x}px, ${$.get(current).y}px) scale(${$.get(current).scale})`
      });
    },
    [
      () => $.clsx(styles.root({ class: $$props.class })),
      () => $.clsx(styles.viewport()),
      () => $.clsx(styles.content())
    ]
  );
  $.delegated("keydown", div_1, key);
  $.delegated("pointerdown", div_1, down);
  $.delegated("pointermove", div_1, move);
  $.delegated("pointerup", div_1, release);
  $.event("pointercancel", div_1, release);
  $.event("lostpointercapture", div_1, release);
  $.delegated("focusin", div_1, revealFocus);
  $.bind_element_size(div_1, "clientWidth", ($$value) => $.set(width, $$value));
  $.bind_element_size(div_1, "clientHeight", ($$value) => $.set(height, $$value));
  $.append($$anchor, div);
  $.pop();
}
$.delegate([
  "keydown",
  "pointerdown",
  "pointermove",
  "pointerup",
  "focusin"
]);
export {
  PanZoomViewport as default
};
