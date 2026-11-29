import * as $ from "svelte/internal/server";
import {
  SPLIT_BOUNDS,
  clampFraction,
  fractionAt,
  fractionForKey,
  percentOf,
  separatorOrientation
} from "./split-view.behavior.js";
import { splitView } from "./split-view.variants.js";
function SplitView($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      orientation = "horizontal",
      fraction = 0.5,
      onfractionchange,
      min = SPLIT_BOUNDS.min,
      max = SPLIT_BOUNDS.max,
      label = "Resize panes",
      start,
      end,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    let container = void 0;
    let dragging = false;
    const bounds = $.derived(() => ({ min, max }));
    const position = $.derived(() => clampFraction(fraction, bounds()));
    const slots = $.derived(() => splitView({ orientation, dragging }));
    function grab(event) {
      dragging = true;
      try {
        event.currentTarget.setPointerCapture?.(event.pointerId);
      } catch {
      }
    }
    function move(event) {
      if (!dragging || !container) return;
      const box = container.getBoundingClientRect();
      const next = orientation === "horizontal" ? fractionAt(event.clientX - box.left, box.width, bounds()) : fractionAt(event.clientY - box.top, box.height, bounds());
      if (next === null) return;
      commit(next);
    }
    function commit(next) {
      if (next === fraction) return;
      fraction = next;
      onfractionchange?.(next);
    }
    function release() {
      dragging = false;
    }
    function key(event) {
      const next = fractionForKey(event.key, position(), orientation, bounds());
      if (next === null) return;
      event.preventDefault();
      commit(next);
    }
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      class: $.clsx(slots().root({ class: className })),
      "data-orientation": orientation
    })}><div${$.attr_class($.clsx(slots().pane()))}${$.attr_style(`flex-basis: ${$.stringify(percentOf(position()))}`)}>`);
    start?.($$renderer2);
    $$renderer2.push(`<!----></div>  <div${$.attr_class($.clsx(slots().divider()))} data-split-view-divider="" role="separator" tabindex="0"${$.attr("aria-label", label)}${$.attr("aria-orientation", separatorOrientation(orientation))}${$.attr("aria-valuenow", Math.round(position() * 100))}${$.attr("aria-valuemin", Math.round(clampFraction(min, bounds()) * 100))}${$.attr("aria-valuemax", Math.round(clampFraction(max, bounds()) * 100))}></div> <div${$.attr_class($.clsx(slots().pane()))}${$.attr_style(`flex-basis: ${$.stringify(percentOf(1 - position()))}`)}>`);
    end?.($$renderer2);
    $$renderer2.push(`<!----></div></div>`);
    $.bind_props($$props, { fraction });
  });
}
export {
  SplitView as default
};
