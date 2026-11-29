import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import Icon from "./Icon.svelte-component.js";
import { avatar } from "./avatar.variants.js";
import { avatarImageFailed, avatarImageVisible } from "./core/avatar.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "src",
  "name",
  "icon",
  "fallback",
  "size",
  "class",
  "imageClass",
  "fallbackClass"
]);
var root = $.from_html(`<img data-avatar-image="" alt="" aria-hidden="true" style="aspect-ratio: 1 / 1;"/>`);
var root_1 = $.from_html(`<span><span data-avatar-fallback="" aria-hidden="true"><!></span> <!></span>`);
function Avatar($$anchor, $$props) {
  $.push($$props, true);
  let size = $.prop($$props, "size", 3, "md"), rest = $.rest_props($$props, rest_excludes);
  let failedSrc = $.state(void 0);
  let image = $.state(void 0);
  let requestedSrc = untrack(() => $$props.src);
  $.user_effect(() => {
    if ($$props.src !== requestedSrc) {
      requestedSrc = $$props.src;
      $.set(failedSrc, void 0);
    }
  });
  $.user_effect(() => {
    if (avatarImageFailed($.get(image))) $.set(failedSrc, $$props.src, true);
  });
  const styles = $.derived(() => avatar({ size: size() }));
  var span = root_1();
  $.attribute_effect(
    span,
    ($0) => ({
      ...rest,
      "data-avatar": true,
      role: "img",
      "aria-label": $$props.name,
      class: $0
    }),
    [() => $.get(styles).root({ class: $$props.class })]
  );
  var span_1 = $.child(span);
  var node = $.child(span_1);
  {
    var consequent = ($$anchor2) => {
      Icon($$anchor2, {
        get icon() {
          return $$props.icon;
        },
        get size() {
          return size();
        },
        "aria-hidden": "true",
        "data-avatar-icon": true
      });
    };
    var alternate = ($$anchor2) => {
      var text = $.text();
      $.template_effect(() => $.set_text(text, $$props.fallback));
      $.append($$anchor2, text);
    };
    $.if(node, ($$render) => {
      if ($$props.icon !== void 0) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  $.reset(span_1);
  var node_1 = $.sibling(span_1, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var fragment_2 = $.comment();
      var node_2 = $.first_child(fragment_2);
      $.key(node_2, () => $$props.src, ($$anchor3) => {
        var img = root();
        $.bind_this(img, ($$value) => $.set(image, $$value), () => $.get(image));
        $.template_effect(
          ($0) => {
            $.set_attribute(img, "src", $$props.src);
            $.set_class(img, 1, $0);
          },
          [
            () => $.clsx($.get(styles).image({ class: $$props.imageClass }))
          ]
        );
        $.event("error", img, () => $.set(failedSrc, $$props.src, true));
        $.replay_events(img);
        $.append($$anchor3, img);
      });
      $.append($$anchor2, fragment_2);
    };
    var d = $.derived(() => avatarImageVisible($$props.src, $.get(failedSrc)));
    $.if(node_1, ($$render) => {
      if ($.get(d)) $$render(consequent_1);
    });
  }
  $.reset(span);
  $.template_effect(($0) => $.set_class(span_1, 1, $0), [
    () => $.clsx($.get(styles).fallback({ class: $$props.fallbackClass }))
  ]);
  $.append($$anchor, span);
  $.pop();
}
export {
  Avatar as default
};
