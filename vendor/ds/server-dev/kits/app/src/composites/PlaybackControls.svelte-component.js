PlaybackControls[$.FILENAME] = "kits/app/src/composites/PlaybackControls.svelte";
import * as $ from "svelte/internal/server";
import { Button, Select, Slider } from "@reddb-io/design-system/base";
import { PLAYBACK_SPEEDS } from "../core/operational.js";
import { operational } from "../operational.variants.js";
function PlaybackControls($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        playing,
        position,
        duration,
        speed = 1,
        onplayingchange,
        onpositionchange,
        onspeedchange,
        onstep,
        class: className
      } = $$props;
      const s = operational();
      const speeds = PLAYBACK_SPEEDS;
      const end = $.derived(() => Number.isFinite(duration) ? Math.max(0, duration) : 0);
      $$renderer2.push(`<div data-playback-controls="" role="group"${$.attr("aria-label", label)}${$.attr_class($.clsx(s.body({ class: className })))}>`);
      $.push_element($$renderer2, "div", 27, 0);
      $$renderer2.push(`<div${$.attr_class($.clsx(s.actions()))}>`);
      $.push_element($$renderer2, "div", 33, 2);
      Button($$renderer2, {
        disabled: !onplayingchange || !end(),
        onclick: () => onplayingchange?.(!playing),
        children: $.prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<!---->${$.escape(playing ? "Pause" : "Play")}`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!---->`);
      Button($$renderer2, {
        disabled: !onstep || playing || position >= end(),
        onclick: () => onstep?.(),
        children: $.prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<!---->Next step`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> <div${$.attr_class($.clsx(s.speed()))}>`);
      $.push_element($$renderer2, "div", 42, 4);
      Select($$renderer2, {
        "aria-label": "Playback speed",
        value: String(speed),
        options: speeds,
        disabled: !onspeedchange,
        onvaluechange: (value) => onspeedchange?.(Number(value))
      });
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
      $$renderer2.push(` `);
      Slider($$renderer2, {
        fieldClass: s.seek(),
        label: "Replay position",
        value: position,
        min: 0,
        max: Math.max(1, end()),
        disabled: !onpositionchange || !end(),
        onvaluechange: (value) => onpositionchange?.(value),
        formatValue: (value) => `${value} / ${end()}`
      });
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
    },
    PlaybackControls
  );
}
PlaybackControls.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var PlaybackControls_default = PlaybackControls;
export {
  PlaybackControls_default as default
};
