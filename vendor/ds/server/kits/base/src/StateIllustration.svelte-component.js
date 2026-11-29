import * as $ from "svelte/internal/server";
import { illustrationNodes, illustrationAttributes } from "./core/state-illustration.js";
import { stateIllustration } from "./state-illustration.variants.js";
function StateIllustration($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    function geometry($$renderer3, children) {
      $$renderer3.push(`<!--[-->`);
      const each_array = $.ensure_array_like(children);
      for (let index = 0, $$length = each_array.length; index < $$length; index++) {
        let node = each_array[index];
        $.element(
          $$renderer3,
          node.tag,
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
    geometry($$renderer2, nodes());
    $$renderer2.push(`<!----></svg>`);
  });
}
export {
  StateIllustration as default
};
