import * as $ from "svelte/internal/client";
import { createAttachmentKey } from "svelte/attachments";
import { observePortalAppearance, modalPortalContainer } from "./core/portal-appearance.js";
function portalAppearance(open) {
  let source = $.state(void 0), attributes = $.state($.proxy({})), container = $.state(void 0);
  const anchor = {
    [createAttachmentKey()]: (element) => {
      $.set(source, element, true);
      return () => {
        $.set(source, void 0);
      };
    }
  };
  $.user_effect(() => {
    if (!open() || !$.get(source)) return;
    return observePortalAppearance($.get(source), (next) => {
      $.set(attributes, next.attributes, true);
      $.set(container, next.container, true);
    });
  });
  return {
    anchor,
    get attributes() {
      return $.get(attributes);
    },
    get container() {
      return open() && $.get(source) ? modalPortalContainer($.get(source)) : $.get(container);
    }
  };
}
export {
  portalAppearance
};
