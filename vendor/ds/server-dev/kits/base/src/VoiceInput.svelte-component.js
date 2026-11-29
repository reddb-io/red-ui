VoiceInput[$.FILENAME] = "kits/base/src/VoiceInput.svelte";
import * as $ from "svelte/internal/server";
import Button from "./Button.svelte-component.js";
import Icon from "./Icon.svelte-component.js";
import AudioMeter from "./AudioMeter.svelte-component.js";
function VoiceInput($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        recording,
        value = 0,
        label = "Voice input",
        onrecordingchange,
        disabled = false,
        class: className
      } = $$props;
      Button($$renderer2, {
        disabled,
        size: "sm",
        variant: "secondary",
        class: className,
        "aria-label": label,
        "aria-pressed": recording,
        "data-voice-input": true,
        onclick: () => onrecordingchange?.(!recording),
        children: $.prevent_snippet_stringification(($$renderer3) => {
          Icon($$renderer3, {
            icon: "mic",
            size: "sm",
            color: "current",
            "aria-hidden": "true"
          });
          $$renderer3.push(`<!----> `);
          if (recording) {
            $$renderer3.push(`<!--[0--><span aria-hidden="true">`);
            $.push_element($$renderer3, "span", 23, 17);
            AudioMeter($$renderer3, { value, compact: true });
            $$renderer3.push(`<!----></span>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        }),
        $$slots: { default: true }
      });
    },
    VoiceInput
  );
}
VoiceInput.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var VoiceInput_default = VoiceInput;
export {
  VoiceInput_default as default
};
