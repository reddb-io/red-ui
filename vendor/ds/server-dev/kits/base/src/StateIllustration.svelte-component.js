StateIllustration[$.FILENAME] = "kits/base/src/StateIllustration.svelte";
import * as $ from "svelte/internal/server";
import { illustrationNodes, illustrationAttributes } from "./core/state-illustration.js";
import { stateIllustration } from "./state-illustration.variants.js";
function StateIllustration($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        art,
        size = "md",
        accent,
        decorative = true,
        label,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const nodes = $.derived(() => illustrationNodes(art));
      const name = $.derived(() => {
        if (!decorative && !label?.trim()) throw new Error("StateIllustration requires label when decorative is false");
        return decorative ? void 0 : label;
      });
      $.prevent_snippet_stringification(geometry);
      function geometry($$renderer3, children) {
        $.validate_snippet_args($$renderer3);
        $$renderer3.push(`<!--[-->`);
        const each_array = $.ensure_array_like(children);
        for (let index = 0, $$length = each_array.length; index < $$length; index++) {
          let node = each_array[index];
          const $$tag = node.tag;
          $.validate_dynamic_element_tag(() => $$tag);
          $.validate_void_dynamic_element(() => $$tag);
          $.push_element($$renderer3, $$tag, 17, 4);
          $.element(
            $$renderer3,
            $$tag,
            () => {
              $$renderer3.push(`${$.attributes({ ...illustrationAttributes(node, accent) }, void 0, void 0, void 0, 3)}`);
            },
            () => {
              if (node.children) {
                $$renderer3.push("<!--[0-->");
                geometry($$renderer3, node.children);
              } else {
                $$renderer3.push("<!--[-1-->");
              }
              $$renderer3.push(`<!--]-->`);
            }
          );
          $.pop_element();
        }
        $$renderer3.push(`<!--]-->`);
      }
      $$renderer2.push(`<svg${$.attributes(
        {
          ...rest,
          xmlns: "http://www.w3.org/2000/svg",
          width: "480",
          height: "300",
          viewBox: "0 0 480 300",
          role: decorative ? void 0 : "img",
          "aria-label": name(),
          "aria-hidden": decorative ? true : void 0,
          focusable: "false",
          "data-state-illustration": art.name,
          class: $.clsx(stateIllustration({ size, class: className }))
        },
        void 0,
        void 0,
        void 0,
        3
      )}>`);
      $.push_element($$renderer2, "svg", 22, 0);
      geometry($$renderer2, nodes());
      $$renderer2.push(`<!----></svg>`);
      $.pop_element();
    },
    StateIllustration
  );
}
StateIllustration.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var StateIllustration_default = StateIllustration;
export {
  StateIllustration_default as default
};
