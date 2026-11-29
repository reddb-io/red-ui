import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Plot from "./internal/SchemaPlot.svelte-component.js";
function EntityRelationship($$anchor, $$props) {
  $.push($$props, true);
  let fieldLimit = $.prop($$props, "fieldLimit", 3, 8), label = $.prop($$props, "label", 3, "Entity relationships"), selected = $.prop($$props, "selected", 15, ""), interactive = $.prop($$props, "interactive", 3, true), className = $.prop($$props, "class", 3, "");
  Plot($$anchor, {
    kind: "EntityRelationship",
    get data() {
      return $$props.data;
    },
    get fieldLimit() {
      return fieldLimit();
    },
    get label() {
      return label();
    },
    get description() {
      return $$props.description;
    },
    get width() {
      return $$props.width;
    },
    get height() {
      return $$props.height;
    },
    get size() {
      return $$props.size;
    },
    get onselectedchange() {
      return $$props.onselectedchange;
    },
    get interactive() {
      return interactive();
    },
    get detailHref() {
      return $$props.detailHref;
    },
    get class() {
      return className();
    },
    get selected() {
      return selected();
    },
    set selected($$value) {
      selected($$value);
    }
  });
  $.pop();
}
export {
  EntityRelationship as default
};
