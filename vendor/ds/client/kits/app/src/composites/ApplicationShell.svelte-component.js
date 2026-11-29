import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import { Container, SkipLink, Stack } from "@reddb-io/design-system/base";
import { applicationShell } from "./application-shell.variants.js";
import { claimMainLandmark, mainLandmarkOwned } from "./main-landmark.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "mainId",
  "header",
  "children",
  "footer",
  "fullWidth",
  "embedded",
  "class"
]);
var root = $.from_html(`<header data-application-shell-region="header"><!></header>`);
var root_1 = $.from_html(`<div tabindex="-1" data-application-shell-region="main"><!></div>`);
var root_2 = $.from_html(`<main tabindex="-1" data-application-shell-region="main"><!></main>`);
var root_3 = $.from_html(`<footer data-application-shell-region="footer"><!></footer>`);
var root_4 = $.from_html(`<div><!> <!>  <!> <!></div>`);
function ApplicationShell($$anchor, $$props) {
  $.push($$props, true);
  let mainId = $.prop($$props, "mainId", 3, "main-content"), fullWidth = $.prop($$props, "fullWidth", 3, false), rest = $.rest_props($$props, rest_excludes);
  const nested = mainLandmarkOwned();
  const rendersMain = $.derived(() => !($$props.embedded ?? nested));
  if (!(untrack(() => $$props.embedded) ?? nested)) claimMainLandmark();
  const slots = $.derived(() => applicationShell({ fullWidth: fullWidth() }));
  const containerSize = $.derived(() => fullWidth() ? "full" : "wide");
  const containerClass = $.derived(() => fullWidth() ? "px-0" : void 0);
  var div = root_4();
  $.attribute_effect(div, ($0) => ({ ...rest, "data-application-shell": true, class: $0 }), [() => $.get(slots).root({ class: $$props.class })]);
  {
    const region = ($$anchor2) => {
      {
        let $0 = $.derived(() => $.get(slots).mainContainer({ class: fullWidth() ? "h-full min-h-0 px-0 py-0" : void 0 }));
        Container($$anchor2, {
          get size() {
            return $.get(containerSize);
          },
          get class() {
            return $.get($0);
          },
          children: ($$anchor3, $$slotProps) => {
            {
              let $02 = $.derived(() => fullWidth() ? "h-full min-h-0" : void 0);
              Stack($$anchor3, {
                get class() {
                  return $.get($02);
                },
                children: ($$anchor4, $$slotProps2) => {
                  var fragment_2 = $.comment();
                  var node = $.first_child(fragment_2);
                  $.snippet(node, () => $$props.children ?? $.noop);
                  $.append($$anchor4, fragment_2);
                },
                $$slots: { default: true }
              });
            }
          },
          $$slots: { default: true }
        });
      }
    };
    var node_1 = $.child(div);
    {
      let $0 = $.derived(() => `#${mainId()}`);
      SkipLink(node_1, {
        get href() {
          return $.get($0);
        }
      });
    }
    var node_2 = $.sibling(node_1, 2);
    {
      var consequent = ($$anchor2) => {
        var header_1 = root();
        var node_3 = $.child(header_1);
        {
          let $0 = $.derived(() => $.get(slots).headerContainer({ class: $.get(containerClass) }));
          Container(node_3, {
            get size() {
              return $.get(containerSize);
            },
            get class() {
              return $.get($0);
            },
            children: ($$anchor3, $$slotProps) => {
              var fragment_3 = $.comment();
              var node_4 = $.first_child(fragment_3);
              $.snippet(node_4, () => $$props.header);
              $.append($$anchor3, fragment_3);
            },
            $$slots: { default: true }
          });
        }
        $.reset(header_1);
        $.template_effect(($0) => $.set_class(header_1, 1, $0), [() => $.clsx($.get(slots).header())]);
        $.append($$anchor2, header_1);
      };
      $.if(node_2, ($$render) => {
        if ($$props.header) $$render(consequent);
      });
    }
    var node_5 = $.sibling(node_2, 2);
    {
      var consequent_1 = ($$anchor2) => {
        var div_1 = root_1();
        var node_6 = $.child(div_1);
        region(node_6);
        $.reset(div_1);
        $.template_effect(
          ($0) => {
            $.set_attribute(div_1, "id", mainId());
            $.set_class(div_1, 1, $0);
          },
          [() => $.clsx($.get(slots).main())]
        );
        $.append($$anchor2, div_1);
      };
      var alternate = ($$anchor2) => {
        var main = root_2();
        var node_7 = $.child(main);
        region(node_7);
        $.reset(main);
        $.template_effect(
          ($0) => {
            $.set_attribute(main, "id", mainId());
            $.set_class(main, 1, $0);
          },
          [() => $.clsx($.get(slots).main())]
        );
        $.append($$anchor2, main);
      };
      $.if(node_5, ($$render) => {
        if (!$.get(rendersMain)) $$render(consequent_1);
        else $$render(alternate, -1);
      });
    }
    var node_8 = $.sibling(node_5, 2);
    {
      var consequent_2 = ($$anchor2) => {
        var footer_1 = root_3();
        var node_9 = $.child(footer_1);
        {
          let $0 = $.derived(() => $.get(slots).footerContainer({ class: $.get(containerClass) }));
          Container(node_9, {
            get size() {
              return $.get(containerSize);
            },
            get class() {
              return $.get($0);
            },
            children: ($$anchor3, $$slotProps) => {
              var fragment_4 = $.comment();
              var node_10 = $.first_child(fragment_4);
              $.snippet(node_10, () => $$props.footer);
              $.append($$anchor3, fragment_4);
            },
            $$slots: { default: true }
          });
        }
        $.reset(footer_1);
        $.template_effect(($0) => $.set_class(footer_1, 1, $0), [() => $.clsx($.get(slots).footer())]);
        $.append($$anchor2, footer_1);
      };
      $.if(node_8, ($$render) => {
        if ($$props.footer) $$render(consequent_2);
      });
    }
    $.reset(div);
  }
  $.append($$anchor, div);
  $.pop();
}
export {
  ApplicationShell as default
};
