import * as $ from "svelte/internal/server";
import { mediaObject } from "./media-object.variants.js";
function MediaObject($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    })}><div data-media-object-media=""${$.attr_class($.clsx(styles().media({ class: mediaClass })))}>`);
    media($$renderer2);
    $$renderer2.push(`<!----></div> <div data-media-object-content=""${$.attr_class($.clsx(styles().content({ class: contentClass })))}>`);
    children($$renderer2);
    $$renderer2.push(`<!----></div></div>`);
  });
}
export {
  MediaObject as default
};
