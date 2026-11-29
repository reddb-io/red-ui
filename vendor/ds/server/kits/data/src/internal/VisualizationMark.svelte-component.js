import * as $ from "svelte/internal/server";
function VisualizationMark($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { id, label, selected, onselect, children } = $$props;
    $$renderer2.push(`<g${$.attr("data-mark-id", id)}${$.attr("data-selected", selected === id ? "" : void 0)}${$.attr("role", onselect ? "button" : "group")}${$.attr("tabindex", onselect ? 0 : void 0)}${$.attr("aria-pressed", onselect ? selected === id : void 0)} class="outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus"${$.attr_style("", { cursor: onselect ? "pointer" : void 0 })}><title>${$.escape(label)}</title>`);
    children($$renderer2);
    $$renderer2.push(`<!----></g>`);
  });
}
export {
  VisualizationMark as default
};
