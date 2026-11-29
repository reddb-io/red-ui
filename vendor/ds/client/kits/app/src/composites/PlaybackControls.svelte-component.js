import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button, Select, Slider } from "@reddb-io/design-system/base";
import { PLAYBACK_SPEEDS } from "../core/operational.js";
import { operational } from "../operational.variants.js";
var root = $.from_html(`<div data-playback-controls="" role="group"><div><!><!> <div><!></div></div> <!></div>`);
function PlaybackControls($$anchor, $$props) {
  $.push($$props, true);
  let speed = $.prop($$props, "speed", 3, 1);
  const s = operational();
  const speeds = PLAYBACK_SPEEDS;
  const end = $.derived(() => Number.isFinite($$props.duration) ? Math.max(0, $$props.duration) : 0);
  var div = root();
  var div_1 = $.child(div);
  var node = $.child(div_1);
  {
    let $0 = $.derived(() => !$$props.onplayingchange || !$.get(end));
    Button(node, {
      get disabled() {
        return $.get($0);
      },
      onclick: () => $$props.onplayingchange?.(!$$props.playing),
      children: ($$anchor2, $$slotProps) => {
        $.next();
        var text = $.text();
        $.template_effect(() => $.set_text(text, $$props.playing ? "Pause" : "Play"));
        $.append($$anchor2, text);
      },
      $$slots: { default: true }
    });
  }
  var node_1 = $.sibling(node);
  {
    let $0 = $.derived(() => !$$props.onstep || $$props.playing || $$props.position >= $.get(end));
    Button(node_1, {
      get disabled() {
        return $.get($0);
      },
      onclick: () => $$props.onstep?.(),
      children: ($$anchor2, $$slotProps) => {
        $.next();
        var text_1 = $.text("Next step");
        $.append($$anchor2, text_1);
      },
      $$slots: { default: true }
    });
  }
  var div_2 = $.sibling(node_1, 2);
  var node_2 = $.child(div_2);
  {
    let $0 = $.derived(() => String(speed()));
    let $1 = $.derived(() => !$$props.onspeedchange);
    Select(node_2, {
      "aria-label": "Playback speed",
      get value() {
        return $.get($0);
      },
      get options() {
        return speeds;
      },
      get disabled() {
        return $.get($1);
      },
      onvaluechange: (value) => $$props.onspeedchange?.(Number(value))
    });
  }
  $.reset(div_2);
  $.reset(div_1);
  var node_3 = $.sibling(div_1, 2);
  {
    let $0 = $.derived(() => s.seek());
    let $1 = $.derived(() => Math.max(1, $.get(end)));
    let $2 = $.derived(() => !$$props.onpositionchange || !$.get(end));
    Slider(node_3, {
      get fieldClass() {
        return $.get($0);
      },
      label: "Replay position",
      get value() {
        return $$props.position;
      },
      min: 0,
      get max() {
        return $.get($1);
      },
      get disabled() {
        return $.get($2);
      },
      onvaluechange: (value) => $$props.onpositionchange?.(value),
      formatValue: (value) => `${value} / ${$.get(end)}`
    });
  }
  $.reset(div);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_attribute(div, "aria-label", $$props.label);
      $.set_class(div, 1, $0);
      $.set_class(div_1, 1, $1);
      $.set_class(div_2, 1, $2);
    },
    [
      () => $.clsx(s.body({ class: $$props.class })),
      () => $.clsx(s.actions()),
      () => $.clsx(s.speed())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  PlaybackControls as default
};
