import Button from "./Button.svelte-component.js";
import Icon from "./Icon.svelte-component.js";
import AudioMeter from "./AudioMeter.svelte-component.js";
function VoiceInput($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
      children: ($$renderer3) => {
        Icon($$renderer3, {
          icon: "mic",
          size: "sm",
          color: "current",
          "aria-hidden": "true"
        });
        $$renderer3.push(`<!----> `);
        if (recording) {
          $$renderer3.push(`<!--[0--><span aria-hidden="true">`);
          AudioMeter($$renderer3, { value, compact: true });
          $$renderer3.push(`<!----></span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
      },
      $$slots: { default: true }
    });
  });
}
export {
  VoiceInput as default
};
