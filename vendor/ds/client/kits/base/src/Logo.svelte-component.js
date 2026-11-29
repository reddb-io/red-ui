import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { DEFAULT_SYMBOL_PX, logoBox, px } from "./logo.box.js";
import { selectMark } from "./logo.marks.js";
import { activeSurface, observeActiveSurface } from "./logo.surface.js";
import { logo, logoMark } from "./logo.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "layout",
  "on",
  "size",
  "loading",
  "fetchpriority",
  "href",
  "label",
  "class"
]);
var root = $.from_html(`<img decoding="async"/>`);
function Logo($$anchor, $$props) {
  $.push($$props, true);
  const layout = $.prop($$props, "layout", 3, "horizontal"), size = $.prop($$props, "size", 3, DEFAULT_SYMBOL_PX), loading = $.prop($$props, "loading", 3, "eager"), label = $.prop($$props, "label", 3, "reddb.io home"), rest = $.rest_props($$props, rest_excludes);
  let observedSurface = $.state($.proxy(activeSurface()));
  let markImageElement = $.state(void 0);
  $.user_effect(() => {
    if ($$props.on !== void 0) return;
    return observeActiveSurface((next) => {
      $.set(observedSurface, next, true);
    });
  });
  const surface = $.derived(() => $$props.on ?? $.get(observedSurface));
  const mark = $.derived(() => selectMark(layout(), $.get(surface)));
  const box = $.derived(() => logoBox($.get(mark), size()));
  $.user_effect(() => {
    if ($.get(markImageElement) && $.get(markImageElement).src !== $.get(mark).src) {
      $.get(markImageElement).src = $.get(mark).src;
    }
  });
  const tag = $.derived(() => $$props.href !== void 0 ? "a" : "span");
  var fragment = $.comment();
  var node = $.first_child(fragment);
  $.element(node, () => $.get(tag), false, ($$element, $$anchor2) => {
    $.attribute_effect(
      $$element,
      ($0, $1) => ({
        ...rest,
        href: $$props.href,
        class: $0,
        style: `padding:${$1 ?? ""}`,
        "aria-label": $$props.href !== void 0 ? label() : void 0,
        "data-logo-layout": layout(),
        "data-logo-on": $.get(surface),
        "data-logo-mark": $.get(mark).file
      }),
      [
        () => logo({
          interactive: $$props.href !== void 0,
          class: $$props.class
        }),
        () => px($.get(box).clearspace)
      ]
    );
    var fragment_1 = $.comment();
    var node_1 = $.first_child(fragment_1);
    $.key(node_1, () => $.get(mark).file, ($$anchor3) => {
      var img = root();
      $.bind_this(img, ($$value) => $.set(markImageElement, $$value), () => $.get(markImageElement));
      $.template_effect(
        ($0, $1, $2, $3, $4) => {
          $.set_attribute(img, "src", $.get(mark).src);
          $.set_attribute(img, "alt", $$props.href !== void 0 ? "" : "RedDB");
          $.set_attribute(img, "width", $0);
          $.set_attribute(img, "height", $1);
          $.set_style(img, `width:${$2 ?? ""};height:${$3 ?? ""}`);
          $.set_class(img, 1, $4);
          $.set_attribute(img, "loading", loading());
          $.set_attribute(img, "fetchpriority", $$props.fetchpriority);
          $.set_attribute(img, "aria-hidden", $$props.href !== void 0 ? "true" : void 0);
        },
        [
          () => Math.round($.get(box).markWidth),
          () => Math.round($.get(box).markHeight),
          () => px($.get(box).markWidth),
          () => px($.get(box).markHeight),
          () => $.clsx(logoMark())
        ]
      );
      $.append($$anchor3, img);
    });
    $.append($$anchor2, fragment_1);
  });
  $.append($$anchor, fragment);
  $.pop();
}
export {
  Logo as default
};
