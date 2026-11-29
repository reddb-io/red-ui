import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
var root = $.from_svg(`<g class="outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus"><title> </title><!></g>`);
function VisualizationMark($$anchor, $$props) {
  $.push($$props, true);
  var g = root();
  let styles;
  var title = $.child(g);
  var text = $.only_child(title, true);
  var node = $.sibling(title);
  $.snippet(node, () => $$props.children);
  $.reset(g);
  $.template_effect(() => {
    $.set_attribute(g, "data-mark-id", $$props.id);
    $.set_attribute(g, "data-selected", $$props.selected === $$props.id ? "" : void 0);
    $.set_attribute(g, "role", $$props.onselect ? "button" : "group");
    $.set_attribute(g, "tabindex", $$props.onselect ? 0 : void 0);
    $.set_attribute(g, "aria-pressed", $$props.onselect ? $$props.selected === $$props.id : void 0);
    styles = $.set_style(g, "", styles, { cursor: $$props.onselect ? "pointer" : void 0 });
    $.set_text(text, $$props.label);
  });
  $.delegated("click", g, function(...$$args) {
    ($$props.onselect ? () => $$props.onselect?.($$props.id) : void 0)?.apply(this, $$args);
  });
  $.delegated("keydown", g, function(...$$args) {
    ($$props.onselect ? (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        $$props.onselect?.($$props.id);
      }
    } : void 0)?.apply(this, $$args);
  });
  $.append($$anchor, g);
  $.pop();
}
$.delegate(["click", "keydown"]);
export {
  VisualizationMark as default
};
