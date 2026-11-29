import * as $ from "svelte/internal/server";
import { NODE_STATUS_TONES, nodeBadge } from "./node-badge.variants.js";
function NodeBadge($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    })}><span${$.attr_class($.clsx(slots().dot()))} aria-hidden="true"></span> <span${$.attr_class($.clsx(slots().name()))}>${$.escape(name)}</span> <span${$.attr_class($.clsx(slots().status()))}>${$.escape(status)}</span></span>`);
  });
}
export {
  NodeBadge as default
};
