import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Badge, Button, ScrollArea, StatusIndicator } from "@reddb-io/design-system/base";
import { navigationBadge, navigationMarkerLabel } from "./navigation.behavior.js";
import { sidebarPanel } from "./sidebar-panel.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "badge",
  "badgeLabel",
  "badgeTone",
  "status",
  "headingLevel",
  "backHref",
  "backLabel",
  "ondismiss",
  "toolbar",
  "actions",
  "controls",
  "children",
  "footer",
  "class"
]);
var root = $.from_html(`<span></span>`);
var root_1 = $.from_html(`<!> <!>`, 1);
var root_2 = $.from_html(`<div data-sidebar-panel-toolbar=""><!></div>`);
var root_3 = $.from_html(`<div data-sidebar-panel-actions=""><!></div>`);
var root_4 = $.from_html(`<div data-sidebar-panel-controls=""><!></div>`);
var root_5 = $.from_html(`<div data-sidebar-panel-footer=""><!></div>`);
var root_6 = $.from_html(`<section><!> <div><div class="flex min-w-0 flex-wrap items-center gap-[var(--reddb-spatial-gap-sm)]"><!> <!> <!></div> <!></div> <!> <!> <!></section>`);
function SidebarPanel($$anchor, $$props) {
  $.push($$props, true);
  let badgeTone = $.prop($$props, "badgeTone", 3, "neutral"), headingLevel = $.prop($$props, "headingLevel", 3, 2), backLabel = $.prop($$props, "backLabel", 3, "Back"), rest = $.rest_props($$props, rest_excludes);
  const styles = sidebarPanel();
  var section = root_6();
  $.attribute_effect(
    section,
    ($0, $1) => ({
      ...rest,
      "data-sidebar-panel": true,
      "aria-label": $0,
      class: $1
    }),
    [
      () => navigationMarkerLabel(
        {
          badge: $$props.badge,
          badgeLabel: $$props.badgeLabel,
          status: $$props.status
        },
        $$props.title
      ),
      () => styles.root({ class: $$props.class })
    ]
  );
  var node = $.child(section);
  {
    var consequent_3 = ($$anchor2) => {
      var div = root_2();
      var node_1 = $.child(div);
      {
        var consequent = ($$anchor3) => {
          var fragment = $.comment();
          var node_2 = $.first_child(fragment);
          $.snippet(node_2, () => $$props.toolbar);
          $.append($$anchor3, fragment);
        };
        var alternate_1 = ($$anchor3) => {
          var fragment_1 = root_1();
          var node_3 = $.first_child(fragment_1);
          {
            var consequent_1 = ($$anchor4) => {
              Button($$anchor4, {
                get href() {
                  return $$props.backHref;
                },
                variant: "ghost",
                size: "sm",
                children: ($$anchor5, $$slotProps) => {
                  $.next();
                  var text = $.text();
                  $.template_effect(() => $.set_text(text, backLabel()));
                  $.append($$anchor5, text);
                },
                $$slots: { default: true }
              });
            };
            var alternate = ($$anchor4) => {
              var span = root();
              $.append($$anchor4, span);
            };
            $.if(node_3, ($$render) => {
              if ($$props.backHref) $$render(consequent_1);
              else $$render(alternate, -1);
            });
          }
          var node_4 = $.sibling(node_3, 2);
          {
            var consequent_2 = ($$anchor4) => {
              {
                let $0 = $.derived(() => `Close ${$$props.title}`);
                Button($$anchor4, {
                  variant: "ghost",
                  size: "sm",
                  get "aria-label"() {
                    return $.get($0);
                  },
                  get onclick() {
                    return $$props.ondismiss;
                  },
                  children: ($$anchor5, $$slotProps) => {
                    $.next();
                    var text_1 = $.text("Close");
                    $.append($$anchor5, text_1);
                  },
                  $$slots: { default: true }
                });
              }
            };
            $.if(node_4, ($$render) => {
              if ($$props.ondismiss) $$render(consequent_2);
            });
          }
          $.append($$anchor3, fragment_1);
        };
        $.if(node_1, ($$render) => {
          if ($$props.toolbar) $$render(consequent);
          else $$render(alternate_1, -1);
        });
      }
      $.reset(div);
      $.template_effect(($0) => $.set_class(div, 1, $0), [() => $.clsx(styles.toolbar())]);
      $.append($$anchor2, div);
    };
    $.if(node, ($$render) => {
      if ($$props.toolbar || $$props.backHref || $$props.ondismiss) $$render(consequent_3);
    });
  }
  var div_1 = $.sibling(node, 2);
  var div_2 = $.child(div_1);
  var node_5 = $.child(div_2);
  $.element(node_5, () => `h${headingLevel()}`, false, ($$element, $$anchor2) => {
    $.set_class($$element, 0, "m-0 min-w-0 break-words text-heading");
    var text_2 = $.text();
    $.template_effect(() => $.set_text(text_2, $$props.title));
    $.append($$anchor2, text_2);
  });
  var node_6 = $.sibling(node_5, 2);
  {
    var consequent_4 = ($$anchor2) => {
      {
        let $0 = $.derived(() => $$props.badgeLabel ?? `${$$props.badge} notifications`);
        Badge($$anchor2, {
          get tone() {
            return badgeTone();
          },
          variant: "filled",
          role: "img",
          get "aria-label"() {
            return $.get($0);
          },
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text_3 = $.text();
            $.template_effect(($02) => $.set_text(text_3, $02), [() => navigationBadge($$props.badge)]);
            $.append($$anchor3, text_3);
          },
          $$slots: { default: true }
        });
      }
    };
    $.if(node_6, ($$render) => {
      if ($$props.badge !== void 0) $$render(consequent_4);
    });
  }
  var node_7 = $.sibling(node_6, 2);
  {
    var consequent_5 = ($$anchor2) => {
      StatusIndicator($$anchor2, {
        get label() {
          return $$props.status.label;
        },
        get tone() {
          return $$props.status.tone;
        },
        showLabel: false
      });
    };
    $.if(node_7, ($$render) => {
      if ($$props.status) $$render(consequent_5);
    });
  }
  $.reset(div_2);
  var node_8 = $.sibling(div_2, 2);
  {
    var consequent_6 = ($$anchor2) => {
      var div_3 = root_3();
      var node_9 = $.child(div_3);
      $.snippet(node_9, () => $$props.actions);
      $.reset(div_3);
      $.template_effect(($0) => $.set_class(div_3, 1, $0), [() => $.clsx(styles.actions())]);
      $.append($$anchor2, div_3);
    };
    $.if(node_8, ($$render) => {
      if ($$props.actions) $$render(consequent_6);
    });
  }
  $.reset(div_1);
  var node_10 = $.sibling(div_1, 2);
  {
    var consequent_7 = ($$anchor2) => {
      var div_4 = root_4();
      var node_11 = $.child(div_4);
      $.snippet(node_11, () => $$props.controls);
      $.reset(div_4);
      $.template_effect(($0) => $.set_class(div_4, 1, $0), [() => $.clsx(styles.controls())]);
      $.append($$anchor2, div_4);
    };
    $.if(node_10, ($$render) => {
      if ($$props.controls) $$render(consequent_7);
    });
  }
  var node_12 = $.sibling(node_10, 2);
  {
    let $0 = $.derived(() => `${$$props.title} items`);
    let $1 = $.derived(() => styles.body());
    ScrollArea(node_12, {
      get label() {
        return $.get($0);
      },
      variant: "plain",
      get class() {
        return $.get($1);
      },
      children: ($$anchor2, $$slotProps) => {
        var fragment_9 = $.comment();
        var node_13 = $.first_child(fragment_9);
        $.snippet(node_13, () => $$props.children ?? $.noop);
        $.append($$anchor2, fragment_9);
      },
      $$slots: { default: true }
    });
  }
  var node_14 = $.sibling(node_12, 2);
  {
    var consequent_8 = ($$anchor2) => {
      var div_5 = root_5();
      var node_15 = $.child(div_5);
      $.snippet(node_15, () => $$props.footer);
      $.reset(div_5);
      $.template_effect(($0) => $.set_class(div_5, 1, $0), [() => $.clsx(styles.footer())]);
      $.append($$anchor2, div_5);
    };
    $.if(node_14, ($$render) => {
      if ($$props.footer) $$render(consequent_8);
    });
  }
  $.reset(section);
  $.template_effect(($0) => $.set_class(div_1, 1, $0), [() => $.clsx(styles.header())]);
  $.append($$anchor, section);
  $.pop();
}
export {
  SidebarPanel as default
};
