import "svelte/internal/disclose-version";
import { iconColor, iconDimension } from "./core/icon.js";
import { warnDeprecated } from "./deprecation.js";
import * as $ from "svelte/internal/client";
import { ICON_SIZES, ICON_COLORS } from "./core/icon.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "icon",
  "size",
  "color",
  "class"
]);
var root = $.from_svg(`<rect x="9" y="2" width="6" height="12" rx="3"></rect><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"></path>`, 1);
var root_1 = $.from_svg(`<path d="m6 9 6 6 6-6"></path>`);
var root_2 = $.from_svg(`<path d="M15 3h6v6"></path><path d="m21 3-7 7"></path><path d="m3 21 7-7"></path><path d="M9 21H3v-6"></path>`, 1);
var root_3 = $.from_svg(`<path d="M14 10 21 3"></path><path d="M20 10h-6V4"></path><path d="m3 21 7-7"></path><path d="M4 14h6v6"></path>`, 1);
var root_4 = $.from_svg(`<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>`, 1);
var root_5 = $.from_svg(`<path d="M4 5h16"></path><path d="M4 12h16"></path><path d="M4 19h16"></path>`, 1);
var root_6 = $.from_svg(`<svg><!></svg>`);
function Icon($$anchor, $$props) {
  $.push($$props, true);
  let size = $.prop($$props, "size", 3, "md"), color = $.prop($$props, "color", 3, "foreground"), rest = $.rest_props($$props, rest_excludes);
  const dimension = $.derived(() => iconDimension(size()));
  const resolvedColor = $.derived(() => iconColor(color()));
  const RenderGlyph = $.derived(() => $$props.icon);
  $.user_effect(() => {
    if (color() === "muted") warnDeprecated("Icon", 'color="muted"', 'color="ink-muted"');
  });
  var fragment = $.comment();
  var node = $.first_child(fragment);
  {
    var consequent_5 = ($$anchor2) => {
      var svg = root_6();
      $.attribute_effect(svg, () => ({
        ...rest,
        "data-icon": true,
        width: $.get(dimension),
        height: $.get(dimension),
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: $.get(resolvedColor),
        "stroke-width": "2",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        class: $$props.class
      }));
      var node_1 = $.child(svg);
      {
        var consequent = ($$anchor3) => {
          var fragment_1 = root();
          $.next();
          $.append($$anchor3, fragment_1);
        };
        var consequent_1 = ($$anchor3) => {
          var path = root_1();
          $.append($$anchor3, path);
        };
        var consequent_2 = ($$anchor3) => {
          var fragment_2 = root_2();
          $.next(3);
          $.append($$anchor3, fragment_2);
        };
        var consequent_3 = ($$anchor3) => {
          var fragment_3 = root_3();
          $.next(3);
          $.append($$anchor3, fragment_3);
        };
        var consequent_4 = ($$anchor3) => {
          var fragment_4 = root_4();
          $.next();
          $.append($$anchor3, fragment_4);
        };
        var alternate = ($$anchor3) => {
          var fragment_5 = root_5();
          $.next(2);
          $.append($$anchor3, fragment_5);
        };
        $.if(node_1, ($$render) => {
          if ($$props.icon === "mic") $$render(consequent);
          else if ($$props.icon === "chevron-down") $$render(consequent_1, 1);
          else if ($$props.icon === "maximize") $$render(consequent_2, 2);
          else if ($$props.icon === "restore") $$render(consequent_3, 3);
          else if ($$props.icon === "x") $$render(consequent_4, 4);
          else $$render(alternate, -1);
        });
      }
      $.reset(svg);
      $.append($$anchor2, svg);
    };
    var alternate_1 = ($$anchor2) => {
      var fragment_6 = $.comment();
      var node_2 = $.first_child(fragment_6);
      $.component(node_2, () => $.get(RenderGlyph), ($$anchor3, RenderGlyph_1) => {
        RenderGlyph_1($$anchor3, $.spread_props(() => rest, {
          "data-icon": true,
          get size() {
            return $.get(dimension);
          },
          get color() {
            return $.get(resolvedColor);
          },
          strokeWidth: 2,
          get class() {
            return $$props.class;
          }
        }));
      });
      $.append($$anchor2, fragment_6);
    };
    $.if(node, ($$render) => {
      if (typeof $$props.icon === "string") $$render(consequent_5);
      else $$render(alternate_1, -1);
    });
  }
  $.append($$anchor, fragment);
  $.pop();
}
export {
  ICON_COLORS,
  ICON_SIZES,
  Icon as default
};
