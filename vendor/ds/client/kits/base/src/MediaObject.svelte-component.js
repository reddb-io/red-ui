import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { mediaObject } from "./media-object.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "media",
  "children",
  "align",
  "gap",
  "class",
  "mediaClass",
  "contentClass"
]);
var root = $.from_html(`<div><div data-media-object-media=""><!></div> <div data-media-object-content=""><!></div></div>`);
function MediaObject($$anchor, $$props) {
  $.push($$props, true);
  const align = $.prop($$props, "align", 3, "start"), gap = $.prop($$props, "gap", 3, "md"), rest = $.rest_props($$props, rest_excludes);
  const styles = $.derived(() => mediaObject({ align: align(), gap: gap() }));
  var div = root();
  $.attribute_effect(div, ($0) => ({ ...rest, "data-media-object": true, class: $0 }), [() => $.get(styles).root({ class: $$props.class })]);
  var div_1 = $.child(div);
  var node = $.child(div_1);
  $.snippet(node, () => $$props.media);
  $.reset(div_1);
  var div_2 = $.sibling(div_1, 2);
  var node_1 = $.child(div_2);
  $.snippet(node_1, () => $$props.children);
  $.reset(div_2);
  $.reset(div);
  $.template_effect(
    ($0, $1) => {
      $.set_class(div_1, 1, $0);
      $.set_class(div_2, 1, $1);
    },
    [
      () => $.clsx($.get(styles).media({ class: $$props.mediaClass })),
      () => $.clsx($.get(styles).content({ class: $$props.contentClass }))
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  MediaObject as default
};
