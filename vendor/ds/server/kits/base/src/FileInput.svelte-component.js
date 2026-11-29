import * as $ from "svelte/internal/server";
import { fileNames } from "./core/native-controls.js";
import Field from "./Field.svelte-component.js";
import Input from "./Input.svelte-component.js";
import { fileInput } from "./file-input.variants.js";
function FileInput($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      help,
      error,
      required = false,
      id,
      ref = void 0,
      files = void 0,
      onfileschange,
      class: className,
      fieldClass,
      multiple = false,
      onchange,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    let element = void 0;
    let selectedNames = [];
    const styles = fileInput();
    function handleChange(event) {
      const input = event.currentTarget;
      files = input.files;
      selectedNames = fileNames(input.files);
      onfileschange?.(input.files);
      onchange?.(event);
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<div${$.attr_class($.clsx(styles.root()))} data-file-input="">`);
      {
        let children = function($$renderer4, control) {
          Input($$renderer4, $.spread_props([
            rest,
            control,
            {
              type: "file",
              multiple,
              onchange: handleChange,
              class: styles.control({ class: className }),
              get ref() {
                return element;
              },
              set ref($$value) {
                element = $$value;
                $$settled = false;
              }
            }
          ]));
        };
        Field($$renderer3, {
          label,
          help,
          error,
          required,
          id,
          class: styles.field({ class: fieldClass }),
          children,
          $$slots: { default: true }
        });
      }
      $$renderer3.push(`<!----> <p${$.attr_class($.clsx(styles.filename()))} aria-live="polite" data-file-name="">`);
      if (selectedNames.length > 0) {
        $$renderer3.push(`<!--[0-->${$.escape(selectedNames.join(", "))}`);
      } else if (multiple) {
        $$renderer3.push(`<!--[1-->No files selected`);
      } else {
        $$renderer3.push(`<!--[-1-->No file selected`);
      }
      $$renderer3.push(`<!--]--></p></div>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
    $.bind_props($$props, { ref, files });
  });
}
export {
  FileInput as default
};
