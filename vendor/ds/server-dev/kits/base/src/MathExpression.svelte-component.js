MathExpression[$.FILENAME] = "kits/base/src/MathExpression.svelte";
import * as $ from "svelte/internal/server";
import { mathExpression } from "./math-expression.variants.js";
function MathExpression($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        display = "inline",
        children,
        label = "Mathematical expression",
        class: className
      } = $$props;
      const $$tag = display === "block" ? "div" : "span";
      $.validate_dynamic_element_tag(() => $$tag);
      $.validate_void_dynamic_element(() => $$tag);
      $.push_element($$renderer2, $$tag, 19, 0);
      $.element(
        $$renderer2,
        $$tag,
        () => {
          $$renderer2.push(` data-math-expression=""${$.attr("role", display === "block" ? "region" : void 0)}${$.attr("aria-label", display === "block" ? label : void 0)}${$.attr("tabindex", display === "block" ? 0 : void 0)}${$.attr_class($.clsx(mathExpression({ display, class: className })))}`);
        },
        () => {
          children?.($$renderer2);
          $$renderer2.push(`<!---->`);
        }
      );
      $.pop_element();
    },
    MathExpression
  );
}
MathExpression.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var MathExpression_default = MathExpression;
export {
  MathExpression_default as default
};
