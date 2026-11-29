import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Avatar, MediaObject } from "@reddb-io/design-system/base";
import { chatMessage } from "./chat-message.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "author",
  "avatarSrc",
  "avatarFallback",
  "datetime",
  "time",
  "children",
  "actions",
  "class"
]);
var root = $.from_html(`<footer data-chat-message-actions=""><!></footer>`);
var root_1 = $.from_html(`<header data-chat-message-header=""><span data-chat-message-author=""> </span> <time> </time></header> <div data-chat-message-body=""><!></div> <!>`, 1);
var root_2 = $.from_html(`<article><!></article>`);
function ChatMessage($$anchor, $$props) {
  $.push($$props, true);
  const rest = $.rest_props($$props, rest_excludes);
  const styles = $.derived(chatMessage);
  const label = $.derived(() => rest["aria-label"] ?? `Message from ${$$props.author}`);
  var article = root_2();
  $.attribute_effect(
    article,
    ($0) => ({
      ...rest,
      "data-chat-message": true,
      "aria-label": $.get(label),
      class: $0
    }),
    [() => $.get(styles).root({ class: $$props.class })]
  );
  var node = $.child(article);
  {
    const media = ($$anchor2) => {
      Avatar($$anchor2, {
        get src() {
          return $$props.avatarSrc;
        },
        get name() {
          return $$props.author;
        },
        get fallback() {
          return $$props.avatarFallback;
        }
      });
    };
    let $0 = $.derived(() => $.get(styles).content());
    MediaObject(node, {
      get contentClass() {
        return $.get($0);
      },
      media,
      children: ($$anchor2, $$slotProps) => {
        var fragment_1 = root_1();
        var header = $.first_child(fragment_1);
        var span = $.child(header);
        var text = $.only_child(span, true);
        var time_1 = $.sibling(span, 2);
        var text_1 = $.only_child(time_1, true);
        $.reset(header);
        var div = $.sibling(header, 2);
        var node_1 = $.child(div);
        $.snippet(node_1, () => $$props.children);
        $.reset(div);
        var node_2 = $.sibling(div, 2);
        {
          var consequent = ($$anchor3) => {
            var footer = root();
            var node_3 = $.child(footer);
            $.snippet(node_3, () => $$props.actions);
            $.reset(footer);
            $.template_effect(($02) => $.set_class(footer, 1, $02), [() => $.clsx($.get(styles).actions())]);
            $.append($$anchor3, footer);
          };
          $.if(node_2, ($$render) => {
            if ($$props.actions) $$render(consequent);
          });
        }
        $.template_effect(
          ($02, $1, $2, $3) => {
            $.set_class(header, 1, $02);
            $.set_class(span, 1, $1);
            $.set_text(text, $$props.author);
            $.set_attribute(time_1, "datetime", $$props.datetime);
            $.set_class(time_1, 1, $2);
            $.set_text(text_1, $$props.time);
            $.set_class(div, 1, $3);
          },
          [
            () => $.clsx($.get(styles).header()),
            () => $.clsx($.get(styles).author()),
            () => $.clsx($.get(styles).time()),
            () => $.clsx($.get(styles).body())
          ]
        );
        $.append($$anchor2, fragment_1);
      },
      $$slots: { media: true, default: true }
    });
  }
  $.reset(article);
  $.append($$anchor, article);
  $.pop();
}
export {
  ChatMessage as default
};
