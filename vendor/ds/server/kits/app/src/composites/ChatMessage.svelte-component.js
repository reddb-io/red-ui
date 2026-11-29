import * as $ from "svelte/internal/server";
import { Avatar, MediaObject } from "@reddb-io/design-system/base";
import { chatMessage } from "./chat-message.variants.js";
function ChatMessage($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      author,
      avatarSrc,
      avatarFallback,
      datetime,
      time,
      children,
      actions,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const styles = $.derived(chatMessage);
    const label = $.derived(() => rest["aria-label"] ?? `Message from ${author}`);
    $$renderer2.push(`<article${$.attributes({
      ...rest,
      "data-chat-message": true,
      "aria-label": label(),
      class: $.clsx(styles().root({ class: className }))
    })}>`);
    {
      let media = function($$renderer3) {
        Avatar($$renderer3, { src: avatarSrc, name: author, fallback: avatarFallback });
      };
      MediaObject($$renderer2, {
        contentClass: styles().content(),
        media,
        children: ($$renderer3) => {
          $$renderer3.push(`<header data-chat-message-header=""${$.attr_class($.clsx(styles().header()))}><span data-chat-message-author=""${$.attr_class($.clsx(styles().author()))}>${$.escape(author)}</span> <time${$.attr("datetime", datetime)}${$.attr_class($.clsx(styles().time()))}>${$.escape(time)}</time></header> <div data-chat-message-body=""${$.attr_class($.clsx(styles().body()))}>`);
          children($$renderer3);
          $$renderer3.push(`<!----></div> `);
          if (actions) {
            $$renderer3.push(`<!--[0--><footer data-chat-message-actions=""${$.attr_class($.clsx(styles().actions()))}>`);
            actions($$renderer3);
            $$renderer3.push(`<!----></footer>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        },
        $$slots: { media: true, default: true }
      });
    }
    $$renderer2.push(`<!----></article>`);
  });
}
export {
  ChatMessage as default
};
