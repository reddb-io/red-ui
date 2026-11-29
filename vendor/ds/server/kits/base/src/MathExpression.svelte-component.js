import * as $ from "svelte/internal/server";
import { mathExpression } from "./math-expression.variants.js";
function MathExpression($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      display = "inline",
      children,
      label = "Mathematical expression",
      class: className
    } = $$props;
    $.element(
      $$renderer2,
      display === "block" ? "div" : "span",
      () => {
        $$renderer2.push(` data-math-expression=""${$.attr("role", display === "block" ? "region" : void 0)}${$.attr("aria-label", display === "block" ? label : void 0)}${$.attr("tabindex", display === "block" ? 0 : void 0)}${$.attr_class($.clsx(mathExpression({ display, class: className })))}`);
      },
      () => {
        children?.($$renderer2);
        $$renderer2.push(`<!---->`);
      }
    );
  });
}
export {
  MathExpression as default
};
