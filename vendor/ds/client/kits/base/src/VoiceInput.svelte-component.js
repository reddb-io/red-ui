import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Button from "./Button.svelte-component.js";
import Icon from "./Icon.svelte-component.js";
import AudioMeter from "./AudioMeter.svelte-component.js";
var root = $.from_html(`<span aria-hidden="true"><!></span>`);
var root_1 = $.from_html(`<!> <!>`, 1);
function VoiceInput($$anchor, $$props) {
  $.push($$props, true);
  const value = $.prop($$props, "value", 3, 0), label = $.prop($$props, "label", 3, "Voice input"), disabled = $.prop($$props, "disabled", 3, false);
  Button($$anchor, {
    get disabled() {
      return disabled();
    },
    size: "sm",
    variant: "secondary",
    get class() {
      return $$props.class;
    },
    get "aria-label"() {
      return label();
    },
    get "aria-pressed"() {
      return $$props.recording;
    },
    "data-voice-input": true,
    onclick: () => $$props.onrecordingchange?.(!$$props.recording),
    children: ($$anchor2, $$slotProps) => {
      var fragment_1 = root_1();
      var node = $.first_child(fragment_1);
      Icon(node, {
        icon: "mic",
        size: "sm",
        color: "current",
        "aria-hidden": "true"
      });
      var node_1 = $.sibling(node, 2);
      {
        var consequent = ($$anchor3) => {
          var span = root();
          var node_2 = $.child(span);
          AudioMeter(node_2, {
            get value() {
              return value();
            },
            compact: true
          });
          $.reset(span);
          $.append($$anchor3, span);
        };
        $.if(node_1, ($$render) => {
          if ($$props.recording) $$render(consequent);
        });
      }
      $.append($$anchor2, fragment_1);
    },
    $$slots: { default: true }
  });
  $.pop();
}
export {
  VoiceInput as default
};
