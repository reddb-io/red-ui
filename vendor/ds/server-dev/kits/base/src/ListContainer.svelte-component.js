ListContainer[$.FILENAME] = "kits/base/src/ListContainer.svelte";
import * as $ from "svelte/internal/server";
import Card from "./Card.svelte-component.js";
function ListContainer($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        variant = "outline",
        padding = "md",
        title,
        description,
        header,
        footer,
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      Card($$renderer2, $.spread_props([
        rest,
        {
          "data-list-container": true,
          variant,
          padding,
          title,
          description,
          header,
          footer,
          class: className,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            children?.($$renderer3);
            $$renderer3.push(`<!---->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    ListContainer
  );
}
ListContainer.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ListContainer_default = ListContainer;
export {
  ListContainer_default as default
};
