import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Card, SectionHeading } from "@reddb-io/design-system/base";
import { actionPanel } from "./action-panel.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "description",
  "level",
  "variant",
  "padding",
  "actions",
  "children",
  "class"
]);
var root = $.from_html(`<div data-action-panel-actions=""><!></div>`);
var root_1 = $.from_html(`<div data-action-panel-content=""><!></div>`);
function ActionPanel($$anchor, $$props) {
  $.push($$props, true);
  const level = $.prop($$props, "level", 3, 2), variant = $.prop($$props, "variant", 3, "outline"), padding = $.prop($$props, "padding", 3, "md"), rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(actionPanel);
  const label = $.derived(() => rest["aria-label"] ?? $$props.title);
  {
    const header = ($$anchor2) => {
      {
        let $02 = $.derived(() => $.get(slots).heading());
        SectionHeading($$anchor2, {
          get title() {
            return $$props.title;
          },
          get description() {
            return $$props.description;
          },
          get level() {
            return level();
          },
          size: "sm",
          rule: false,
          get class() {
            return $.get($02);
          }
        });
      }
    };
    const footer = ($$anchor2) => {
      var div = root();
      var node = $.child(div);
      $.snippet(node, () => $$props.actions);
      $.reset(div);
      $.template_effect(($02) => $.set_class(div, 1, $02), [() => $.clsx($.get(slots).actions())]);
      $.append($$anchor2, div);
    };
    let $0 = $.derived(() => $.get(slots).root({ class: $$props.class }));
    Card($$anchor, $.spread_props(() => rest, {
      "data-action-panel": true,
      role: "region",
      get "aria-label"() {
        return $.get(label);
      },
      raised: true,
      get variant() {
        return variant();
      },
      get padding() {
        return padding();
      },
      get class() {
        return $.get($0);
      },
      header,
      footer,
      children: ($$anchor2, $$slotProps) => {
        var div_1 = root_1();
        var node_1 = $.child(div_1);
        $.snippet(node_1, () => $$props.children ?? $.noop);
        $.reset(div_1);
        $.template_effect(($02) => $.set_class(div_1, 1, $02), [() => $.clsx($.get(slots).content())]);
        $.append($$anchor2, div_1);
      },
      $$slots: { header: true, footer: true, default: true }
    }));
  }
  $.pop();
}
export {
  ActionPanel as default
};
