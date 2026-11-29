VisualizationMark[$.FILENAME] = "kits/data/src/internal/VisualizationMark.svelte";
import * as $ from "svelte/internal/server";
function VisualizationMark($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let { id, label, selected, onselect, children } = $$props;
      $$renderer2.push(`<g${$.attr("data-mark-id", id)}${$.attr("data-selected", selected === id ? "" : void 0)}${$.attr("role", onselect ? "button" : "group")}${$.attr("tabindex", onselect ? 0 : void 0)}${$.attr("aria-pressed", onselect ? selected === id : void 0)} class="outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus"${$.attr_style("", { cursor: onselect ? "pointer" : void 0 })}>`);
      $.push_element($$renderer2, "g", 6, 0);
      $$renderer2.push(`<title>`);
      $.push_element($$renderer2, "title", 13, 2);
      $$renderer2.push(`${$.escape(label)}</title>`);
      $.pop_element();
      children($$renderer2);
      $$renderer2.push(`<!----></g>`);
      $.pop_element();
    },
    VisualizationMark
  );
}
VisualizationMark.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var VisualizationMark_default = VisualizationMark;
export {
  VisualizationMark_default as default
};
