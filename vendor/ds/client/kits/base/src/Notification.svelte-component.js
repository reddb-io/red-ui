import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Alert from "./Alert.svelte-component.js";
import Button from "./Button.svelte-component.js";
import { warnDeprecated } from "./deprecation.js";
import { notification } from "./notification.variants.js";
import { feedbackTone } from "./core/feedback.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "tone",
  "feedback",
  "title",
  "children",
  "dismissLabel",
  "ondismiss",
  "class"
]);
var root = $.from_html(`<div><!> <!></div>`);
function Notification($$anchor, $$props) {
  $.push($$props, true);
  const dismissLabel = $.prop($$props, "dismissLabel", 3, "Dismiss"), rest = $.rest_props($$props, rest_excludes);
  let visible = $.state(true);
  const slots = $.derived(notification);
  const resolvedTone = $.derived(() => feedbackTone($$props.tone, $$props.feedback));
  $.user_effect(() => {
    if ($$props.feedback !== void 0) warnDeprecated("Notification", `feedback="${$$props.feedback}"`, `tone="${$$props.feedback}"`);
  });
  function dismiss() {
    $.set(visible, false);
    $$props.ondismiss?.();
  }
  var fragment = $.comment();
  var node = $.first_child(fragment);
  {
    var consequent = ($$anchor2) => {
      var div = root();
      $.attribute_effect(div, ($0) => ({ ...rest, "data-notification": true, class: $0 }), [() => $.get(slots).root({ class: $$props.class })]);
      var node_1 = $.child(div);
      {
        let $0 = $.derived(() => $.get(slots).announcement());
        Alert(node_1, {
          get tone() {
            return $.get(resolvedTone);
          },
          get title() {
            return $$props.title;
          },
          get children() {
            return $$props.children;
          },
          get class() {
            return $.get($0);
          }
        });
      }
      var node_2 = $.sibling(node_1, 2);
      {
        let $0 = $.derived(() => $.get(slots).dismiss());
        Button(node_2, {
          variant: "ghost",
          size: "sm",
          get class() {
            return $.get($0);
          },
          get "aria-label"() {
            return dismissLabel();
          },
          onclick: dismiss,
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text = $.text();
            $.template_effect(() => $.set_text(text, dismissLabel()));
            $.append($$anchor3, text);
          },
          $$slots: { default: true }
        });
      }
      $.reset(div);
      $.append($$anchor2, div);
    };
    $.if(node, ($$render) => {
      if ($.get(visible)) $$render(consequent);
    });
  }
  $.append($$anchor, fragment);
  $.pop();
}
export {
  Notification as default
};
