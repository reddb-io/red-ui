EmptyState[$.FILENAME] = "kits/base/src/EmptyState.svelte";
import * as $ from "svelte/internal/server";
import { emptyState } from "./empty-state.variants.js";
function EmptyState($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        title,
        description,
        hint,
        size = "md",
        bordered = true,
        media,
        actions,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const slots = $.derived(() => emptyState({ size, bordered }));
      $$renderer2.push(`<div${$.attributes({ ...rest, class: $.clsx(slots().root({ class: className })) })}>`);
      $.push_element($$renderer2, "div", 45, 0);
      if (media) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(slots().media()))} aria-hidden="true">`);
        $.push_element($$renderer2, "div", 47, 4);
        media($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <p${$.attr_class($.clsx(slots().title()))}>`);
      $.push_element($$renderer2, "p", 50, 2);
      $$renderer2.push(`${$.escape(title)}</p>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (description) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(slots().description()))}>`);
        $.push_element($$renderer2, "p", 51, 19);
        $$renderer2.push(`${$.escape(description)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (hint) {
        $$renderer2.push(`<!--[0--><code${$.attr_class($.clsx(slots().hint()))}>`);
        $.push_element($$renderer2, "code", 52, 12);
        $$renderer2.push(`${$.escape(hint)}</code>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (actions) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(slots().actions()))}>`);
        $.push_element($$renderer2, "div", 53, 15);
        actions($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    EmptyState
  );
}
EmptyState.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var EmptyState_default = EmptyState;
export {
  EmptyState_default as default
};
