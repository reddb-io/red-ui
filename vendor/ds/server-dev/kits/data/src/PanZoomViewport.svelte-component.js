PanZoomViewport[$.FILENAME] = "kits/data/src/PanZoomViewport.svelte";
import * as $ from "svelte/internal/server";
import { onMount, untrack } from "svelte";
import { Button } from "@reddb-io/design-system/base";
import { checkView, fitView, zoomView } from "./pan-zoom.js";
import { panZoom } from "./pan-zoom.variants.js";
function PanZoomViewport($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const id = $.props_id($$renderer2);
      let {
        label,
        contentWidth,
        contentHeight,
        view = void 0,
        onviewchange,
        onnavigate,
        overlay,
        minScale = 0.05,
        maxScale = 8,
        size = "md",
        aspectRatio,
        showControls = true,
        controls,
        zoomInLabel = "Zoom in",
        zoomOutLabel = "Zoom out",
        fitLabel = "Fit",
        instructions = "Drag to pan. Use arrow keys to move, plus or minus to zoom, and Home to fit. Control or Command plus wheel zooms around the pointer.",
        children,
        class: className
      } = $$props;
      const styles = panZoom();
      const rows = { sm: 6, md: 10, lg: 14 };
      let viewport = void 0;
      let width = 0;
      let height = 0;
      let interacted = false;
      const initialView = untrack(() => view);
      const current = $.derived(() => {
        fitView({ width: contentWidth, height: contentHeight }, { width: 1, height: 1 }, minScale, maxScale);
        if (aspectRatio !== void 0 && (!Number.isFinite(aspectRatio) || aspectRatio <= 0)) throw new Error("PanZoomViewport: aspectRatio must be finite and positive");
        return checkView(view ?? { x: 0, y: 0, scale: 1 }, minScale, maxScale);
      });
      const pointers = /* @__PURE__ */ new Map();
      function update(next, manual = true) {
        if (manual) onnavigate?.();
        view = checkView(next, minScale, maxScale);
        onviewchange?.(view);
      }
      function reset(manual = false) {
        if (width && height) update(fitView({ width: contentWidth, height: contentHeight }, { width, height }, minScale, maxScale), manual);
      }
      function zoom(factor, anchor = { x: width / 2, y: height / 2 }) {
        interacted = true;
        update(zoomView(current(), factor, anchor, minScale, maxScale));
      }
      function point(event) {
        const box = viewport.getBoundingClientRect();
        return { x: event.clientX - box.left, y: event.clientY - box.top };
      }
      function interactive(target) {
        return target instanceof Element && target.closest("button,a,input,textarea,select,[contenteditable=true],[role=button],[role=link]");
      }
      function down(event) {
        if (event.button !== 0 || interactive(event.target)) return;
        interacted = true;
        event.preventDefault();
        viewport?.focus({ preventScroll: true });
        pointers.set(event.pointerId, point(event));
        viewport?.setPointerCapture(event.pointerId);
      }
      function move(event) {
        const previous = pointers.get(event.pointerId);
        if (!previous) return;
        const next = point(event), other = [...pointers.entries()].find(([id2]) => id2 !== event.pointerId)?.[1];
        if (other) {
          const before = Math.hypot(previous.x - other.x, previous.y - other.y), after = Math.hypot(next.x - other.x, next.y - other.y);
          const oldCenter = { x: (previous.x + other.x) / 2, y: (previous.y + other.y) / 2 };
          const newCenter = { x: (next.x + other.x) / 2, y: (next.y + other.y) / 2 };
          const scaled = zoomView(current(), before > 0 ? Math.max(0.01, after / before) : 1, oldCenter, minScale, maxScale);
          update({
            ...scaled,
            x: scaled.x + newCenter.x - oldCenter.x,
            y: scaled.y + newCenter.y - oldCenter.y
          });
        } else update({
          ...current(),
          x: current().x + next.x - previous.x,
          y: current().y + next.y - previous.y
        });
        pointers.set(event.pointerId, next);
      }
      function release(event) {
        pointers.delete(event.pointerId);
      }
      function revealFocus(event) {
        if (!viewport || event.target === viewport || !(event.target instanceof Element)) return;
        const box = viewport.getBoundingClientRect(), target = event.target.getBoundingClientRect();
        const dx = target.left < box.left ? box.left - target.left : target.right > box.right ? box.right - target.right : 0;
        const dy = target.top < box.top ? box.top - target.top : target.bottom > box.bottom ? box.bottom - target.bottom : 0;
        if (dx || dy) {
          interacted = true;
          update({ ...current(), x: current().x + dx, y: current().y + dy });
        }
        viewport.scrollLeft = 0;
        viewport.scrollTop = 0;
      }
      onMount(() => {
        const root = viewport;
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
          const distance = Math.min(width, height) / 10;
          update({
            ...current(),
            x: current().x + (event.key === "ArrowLeft" ? distance : event.key === "ArrowRight" ? -distance : 0),
            y: current().y + (event.key === "ArrowUp" ? distance : event.key === "ArrowDown" ? -distance : 0)
          });
        } else return;
        event.preventDefault();
      }
      $$renderer2.push(`<div data-pan-zoom=""${$.attr_class($.clsx(styles.root({ class: className })))}>`);
      $.push_element($$renderer2, "div", 247, 0);
      $$renderer2.push(`<p${$.attr("id", `${id}-instructions`)} class="sr-only">`);
      $.push_element($$renderer2, "p", 248, 2);
      $$renderer2.push(`${$.escape(instructions)}</p>`);
      $.pop_element();
      $$renderer2.push(` <div${$.attr_class($.clsx(styles.viewport()))} role="region"${$.attr("aria-label", label)}${$.attr("aria-describedby", `${id}-instructions`)} tabindex="0"${$.attr_style("", {
        height: aspectRatio === void 0 ? `calc(var(--reddb-spatial-control-height-md) * ${rows[size]})` : void 0,
        "aspect-ratio": aspectRatio,
        "max-height": `calc(var(--reddb-spatial-control-height-md) * ${rows[size]})`
      })}>`);
      $.push_element($$renderer2, "div", 250, 2);
      $$renderer2.push(`<div data-pan-zoom-content=""${$.attr_class($.clsx(styles.content()))}${$.attr_style("", {
        width: `${contentWidth}px`,
        height: `${contentHeight}px`,
        transform: `translate(${current().x}px, ${current().y}px) scale(${current().scale})`
      })}>`);
      $.push_element($$renderer2, "div", 272, 4);
      children($$renderer2);
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      overlay?.($$renderer2, current());
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (showControls) {
        $$renderer2.push("<!--[0-->");
        if (controls) {
          $$renderer2.push("<!--[0-->");
          controls($$renderer2, {
            zoomIn: () => zoom(1.2),
            zoomOut: () => zoom(1 / 1.2),
            reset: () => reset(true),
            view: current()
          });
          $$renderer2.push(`<!---->`);
        } else {
          $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(styles.controls()))} role="group"${$.attr("aria-label", `${label} controls`)}>`);
          $.push_element($$renderer2, "div", 291, 6);
          Button($$renderer2, {
            size: "sm",
            variant: "secondary",
            disabled: current().scale >= maxScale,
            onclick: () => zoom(1.2),
            children: $.prevent_snippet_stringification(($$renderer3) => {
              $$renderer3.push(`<!---->${$.escape(zoomInLabel)}`);
            }),
            $$slots: { default: true }
          });
          $$renderer2.push(`<!----> `);
          Button($$renderer2, {
            size: "sm",
            variant: "secondary",
            disabled: current().scale <= minScale,
            onclick: () => zoom(1 / 1.2),
            children: $.prevent_snippet_stringification(($$renderer3) => {
              $$renderer3.push(`<!---->${$.escape(zoomOutLabel)}`);
            }),
            $$slots: { default: true }
          });
          $$renderer2.push(`<!----> <span${$.attr_class($.clsx(styles.status()))} aria-live="off">`);
          $.push_element($$renderer2, "span", 308, 8);
          $$renderer2.push(`${$.escape(Math.round(current().scale * 100))}%</span>`);
          $.pop_element();
          $$renderer2.push(` `);
          Button($$renderer2, {
            size: "sm",
            variant: "ghost",
            onclick: () => {
              interacted = false;
              reset(true);
            },
            children: $.prevent_snippet_stringification(($$renderer3) => {
              $$renderer3.push(`<!---->${$.escape(fitLabel)}`);
            }),
            $$slots: { default: true }
          });
          $$renderer2.push(`<!----></div>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]-->`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $.bind_props($$props, { view });
    },
    PanZoomViewport
  );
}
PanZoomViewport.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var PanZoomViewport_default = PanZoomViewport;
export {
  PanZoomViewport_default as default
};
