MediaObject[$.FILENAME] = "kits/base/src/MediaObject.svelte";
import * as $ from "svelte/internal/server";
import { mediaObject } from "./media-object.variants.js";
function MediaObject($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        media,
        children,
        align = "start",
        gap = "md",
        class: className,
        mediaClass,
        contentClass,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const styles = $.derived(() => mediaObject({ align, gap }));
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-media-object": true,
        class: $.clsx(styles().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 41, 0);
      $$renderer2.push(`<div data-media-object-media=""${$.attr_class($.clsx(styles().media({ class: mediaClass })))}>`);
      $.push_element($$renderer2, "div", 42, 2);
      media($$renderer2);
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
      $$renderer2.push(` <div data-media-object-content=""${$.attr_class($.clsx(styles().content({ class: contentClass })))}>`);
      $.push_element($$renderer2, "div", 43, 2);
      children($$renderer2);
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
    },
    MediaObject
  );
}
MediaObject.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var MediaObject_default = MediaObject;
export {
  MediaObject_default as default
};
