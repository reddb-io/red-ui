import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { alert } from "./alert.variants.js";
import { warnDeprecated } from "./deprecation.js";
import { feedbackTone, feedbackAnnouncement } from "./core/feedback.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "tone",
  "feedback",
  "title",
  "class",
  "children"
]);
var root = $.from_html(`<p class="font-medium"> </p>`);
var root_1 = $.from_html(`<div><!></div>`);
var root_2 = $.from_html(`<div><!> <!></div>`);
function Alert($$anchor, $$props) {
  $.push($$props, true);
  const rest = $.rest_props($$props, rest_excludes);
  const resolvedTone = $.derived(() => feedbackTone($$props.tone, $$props.feedback));
  const announcementRole = $.derived(() => feedbackAnnouncement($.get(resolvedTone)));
  $.user_effect(() => {
    if ($$props.feedback !== void 0) warnDeprecated("Alert", `feedback="${$$props.feedback}"`, `tone="${$$props.feedback}"`);
  });
  var div = root_2();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      role: $.get(announcementRole),
      "data-tone": $.get(resolvedTone),
      class: $0
    }),
    [
      () => alert({ tone: $.get(resolvedTone), class: $$props.class })
    ]
  );
  var node = $.child(div);
  {
    var consequent = ($$anchor2) => {
      var p = root();
      var text = $.only_child(p, true);
      $.template_effect(() => $.set_text(text, $$props.title));
      $.append($$anchor2, p);
    };
    $.if(node, ($$render) => {
      if ($$props.title) $$render(consequent);
    });
  }
  var node_1 = $.sibling(node, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var div_1 = root_1();
      var node_2 = $.child(div_1);
      $.snippet(node_2, () => $$props.children);
      $.reset(div_1);
      $.template_effect(() => $.set_class(div_1, 1, $.clsx($$props.title ? "mt-[var(--reddb-spatial-gap-sm)]" : void 0)));
      $.append($$anchor2, div_1);
    };
    $.if(node_1, ($$render) => {
      if ($$props.children) $$render(consequent_1);
    });
  }
  $.reset(div);
  $.append($$anchor, div);
  $.pop();
}
export {
  Alert as default
};
