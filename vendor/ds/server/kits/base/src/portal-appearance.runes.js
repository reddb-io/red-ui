import { createAttachmentKey } from "svelte/attachments";
import { modalPortalContainer } from "./core/portal-appearance.js";
function portalAppearance(open) {
  let source = void 0, attributes = {}, container = void 0;
  const anchor = {
    [createAttachmentKey()]: (element) => {
      source = element;
      return () => {
        source = void 0;
      };
    }
  };
  return {
    anchor,
    get attributes() {
      return attributes;
    },
    get container() {
      return open() && source ? modalPortalContainer(source) : container;
    }
  };
}
export {
  portalAppearance
};
