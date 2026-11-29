NodeBadge[$.FILENAME] = "kits/app/src/primitives/NodeBadge.svelte";
import * as $ from "svelte/internal/server";
import { NODE_STATUS_TONES, nodeBadge } from "./node-badge.variants.js";
function NodeBadge($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        name,
        status = "unknown",
        showStatus = true,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const slots = $.derived(() => nodeBadge({ status, labelled: showStatus }));
      const tone = $.derived(() => NODE_STATUS_TONES[status]);
      $$renderer2.push(`<span${$.attributes({
        ...rest,
        class: $.clsx(slots().root({ class: className })),
        "data-node-status": status,
        "data-tone": tone()
      })}>`);
      $.push_element($$renderer2, "span", 43, 0);
      $$renderer2.push(`<span${$.attr_class($.clsx(slots().dot()))} aria-hidden="true">`);
      $.push_element($$renderer2, "span", 44, 2);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(` <span${$.attr_class($.clsx(slots().name()))}>`);
      $.push_element($$renderer2, "span", 45, 2);
      $$renderer2.push(`${$.escape(name)}</span>`);
      $.pop_element();
      $$renderer2.push(` <span${$.attr_class($.clsx(slots().status()))}>`);
      $.push_element($$renderer2, "span", 46, 2);
      $$renderer2.push(`${$.escape(status)}</span>`);
      $.pop_element();
      $$renderer2.push(`</span>`);
      $.pop_element();
    },
    NodeBadge
  );
}
NodeBadge.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var NodeBadge_default = NodeBadge;
export {
  NodeBadge_default as default
};
