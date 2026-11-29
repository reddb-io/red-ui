import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { kbd, kbdChord } from "./kbd.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "keys",
  "separator",
  "size",
  "class",
  "children"
]);
var root = $.from_html(`<kbd><!></kbd>`);
var root_1 = $.from_html(`<span aria-hidden="true"> </span>`);
var root_2 = $.from_html(`<!> <kbd> </kbd>`, 1);
var root_3 = $.from_html(`<kbd></kbd>`);
function Kbd($$anchor, $$props) {
  $.push($$props, true);
  const keys = $.prop($$props, "keys", 19, () => []), separator = $.prop($$props, "separator", 3, "+"), size = $.prop($$props, "size", 3, "md"), rest = $.rest_props($$props, rest_excludes);
  const chord = kbdChord();
  var fragment = $.comment();
  var node = $.first_child(fragment);
  {
    var consequent = ($$anchor2) => {
      var kbd_1 = root();
      $.attribute_effect(kbd_1, ($0) => ({ ...rest, "data-kbd": true, class: $0 }), [() => kbd({ size: size(), class: $$props.class })]);
      var node_1 = $.child(kbd_1);
      $.snippet(node_1, () => $$props.children);
      $.reset(kbd_1);
      $.append($$anchor2, kbd_1);
    };
    var alternate = ($$anchor2) => {
      var kbd_2 = root_3();
      $.attribute_effect(kbd_2, ($0) => ({ ...rest, "data-kbd": true, class: $0 }), [() => chord.root()]);
      $.each(kbd_2, 21, keys, $.index, ($$anchor3, key, index) => {
        var fragment_1 = root_2();
        var node_2 = $.first_child(fragment_1);
        {
          var consequent_1 = ($$anchor4) => {
            var span = root_1();
            var text = $.only_child(span, true);
            $.template_effect(
              ($0) => {
                $.set_class(span, 1, $0);
                $.set_text(text, separator());
              },
              [() => $.clsx(chord.separator())]
            );
            $.append($$anchor4, span);
          };
          $.if(node_2, ($$render) => {
            if (index > 0) $$render(consequent_1);
          });
        }
        var kbd_3 = $.sibling(node_2, 2);
        var text_1 = $.only_child(kbd_3, true);
        $.template_effect(
          ($0) => {
            $.set_class(kbd_3, 1, $0);
            $.set_text(text_1, $.get(key));
          },
          [() => $.clsx(kbd({ size: size(), class: $$props.class }))]
        );
        $.append($$anchor3, fragment_1);
      });
      $.reset(kbd_2);
      $.append($$anchor2, kbd_2);
    };
    $.if(node, ($$render) => {
      if ($$props.children) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  $.append($$anchor, fragment);
  $.pop();
}
export {
  Kbd as default
};
