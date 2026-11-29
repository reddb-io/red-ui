ChatMessage[$.FILENAME] = "kits/app/src/composites/ChatMessage.svelte";
import * as $ from "svelte/internal/server";
import { Avatar, MediaObject } from "@reddb-io/design-system/base";
import { chatMessage } from "./chat-message.variants.js";
function ChatMessage($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $.push_element($$renderer2, "article", 33, 0);
      {
        let media = function($$renderer3) {
          $.validate_snippet_args($$renderer3);
          Avatar($$renderer3, { src: avatarSrc, name: author, fallback: avatarFallback });
        };
        $.prevent_snippet_stringification(media);
        MediaObject($$renderer2, {
          contentClass: styles().content(),
          media,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<header data-chat-message-header=""${$.attr_class($.clsx(styles().header()))}>`);
            $.push_element($$renderer3, "header", 44, 4);
            $$renderer3.push(`<span data-chat-message-author=""${$.attr_class($.clsx(styles().author()))}>`);
            $.push_element($$renderer3, "span", 45, 6);
            $$renderer3.push(`${$.escape(author)}</span>`);
            $.pop_element();
            $$renderer3.push(` <time${$.attr("datetime", datetime)}${$.attr_class($.clsx(styles().time()))}>`);
            $.push_element($$renderer3, "time", 46, 6);
            $$renderer3.push(`${$.escape(time)}</time>`);
            $.pop_element();
            $$renderer3.push(`</header>`);
            $.pop_element();
            $$renderer3.push(` <div data-chat-message-body=""${$.attr_class($.clsx(styles().body()))}>`);
            $.push_element($$renderer3, "div", 48, 4);
            children($$renderer3);
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
            $$renderer3.push(` `);
            if (actions) {
              $$renderer3.push(`<!--[0--><footer data-chat-message-actions=""${$.attr_class($.clsx(styles().actions()))}>`);
              $.push_element($$renderer3, "footer", 50, 6);
              actions($$renderer3);
              $$renderer3.push(`<!----></footer>`);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { media: true, default: true }
        });
      }
      $$renderer2.push(`<!----></article>`);
      $.pop_element();
    },
    ChatMessage
  );
}
ChatMessage.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ChatMessage_default = ChatMessage;
export {
  ChatMessage_default as default
};
