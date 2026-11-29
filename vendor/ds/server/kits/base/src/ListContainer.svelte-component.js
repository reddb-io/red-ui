import * as $ from "svelte/internal/server";
import Card from "./Card.svelte-component.js";
function ListContainer($$renderer, $$props) {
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
  Card($$renderer, $.spread_props([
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
      children: ($$renderer2) => {
        children?.($$renderer2);
        $$renderer2.push(`<!---->`);
      },
      $$slots: { default: true }
    }
  ]));
}
export {
  ListContainer as default
};
