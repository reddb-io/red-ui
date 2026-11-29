import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { MediaObject, SectionHeading } from "@reddb-io/design-system/base";
import { incentive } from "./incentive.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "description",
  "level",
  "icon",
  "actions",
  "class"
]);
var root = $.from_html(`<div data-incentive-icon="" aria-hidden="true"><!></div>`);
function Incentive($$anchor, $$props) {
  const instanceId = $.props_id();
  $.push($$props, true);
  const incentiveIcon = ($$anchor2) => {
    var div = root();
    var node = $.child(div);
    $.snippet(node, () => $$props.icon);
    $.reset(div);
    $.template_effect(($0) => $.set_class(div, 1, $0), [() => $.clsx(slots.icon())]);
    $.append($$anchor2, div);
  };
  const headingId = `${instanceId}-title`;
  const level = $.prop($$props, "level", 3, 2), rest = $.rest_props($$props, rest_excludes);
  const slots = incentive();
  {
    let $0 = $.derived(() => slots.content());
    let $1 = $.derived(() => slots.root({ class: $$props.class }));
    MediaObject($$anchor, $.spread_props(() => rest, {
      "data-incentive": true,
      role: "region",
      get "aria-labelledby"() {
        return headingId;
      },
      get media() {
        return incentiveIcon;
      },
      align: "start",
      gap: "md",
      get contentClass() {
        return $.get($0);
      },
      get class() {
        return $.get($1);
      },
      children: ($$anchor2, $$slotProps) => {
        {
          let $02 = $.derived(() => slots.heading());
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
            get actions() {
              return $$props.actions;
            },
            get titleId() {
              return headingId;
            },
            size: "sm",
            rule: false,
            get class() {
              return $.get($02);
            }
          });
        }
      },
      $$slots: { default: true }
    }));
  }
  $.pop();
}
export {
  Incentive as default
};
