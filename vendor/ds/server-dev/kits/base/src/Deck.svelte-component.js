Deck[$.FILENAME] = "kits/base/src/Deck.svelte";
import * as $ from "svelte/internal/server";
import { deck } from "./deck.variants.js";
function Deck($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        label,
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      $$renderer2.push(`<section${$.attributes({
        ...rest,
        "aria-label": label,
        "data-deck": true,
        class: $.clsx(deck({ class: className }))
      })}>`);
      $.push_element($$renderer2, "section", 22, 0);
      children?.($$renderer2);
      $$renderer2.push(`<!----></section>`);
      $.pop_element();
    },
    Deck
  );
}
Deck.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Deck_default = Deck;
export {
  Deck_default as default
};
