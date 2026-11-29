SchemaDiagram[$.FILENAME] = "kits/data/src/SchemaDiagram.svelte";
import * as $ from "svelte/internal/server";
import Plot from "./internal/SchemaPlot.svelte-component.js";
function SchemaDiagram($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        data,
        fieldLimit = 8,
        label = "Database schema",
        description,
        width,
        height,
        size,
        selected = "",
        onselectedchange,
        interactive = true,
        detailHref,
        class: className = ""
      } = $$props;
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        Plot($$renderer3, {
          kind: "SchemaDiagram",
          data,
          fieldLimit,
          label,
          description,
          width,
          height,
          size,
          onselectedchange,
          interactive,
          detailHref,
          class: className,
          get selected() {
            return selected;
          },
          set selected($$value) {
            selected = $$value;
            $$settled = false;
          }
        });
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { selected });
    },
    SchemaDiagram
  );
}
SchemaDiagram.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SchemaDiagram_default = SchemaDiagram;
export {
  SchemaDiagram_default as default
};
