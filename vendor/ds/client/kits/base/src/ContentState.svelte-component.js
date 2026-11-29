import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Skeleton from "./Skeleton.svelte-component.js";
import EmptyState from "./EmptyState.svelte-component.js";
import Alert from "./Alert.svelte-component.js";
import ScrollArea from "./ScrollArea.svelte-component.js";
import { contentStateSemantics, contentStateHeight } from "./core/content-state.js";
import { contentState } from "./content-state.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "state",
  "label",
  "height",
  "shape",
  "rows",
  "columns",
  "animated",
  "emptyTitle",
  "emptyDescription",
  "errorMessage",
  "announcement",
  "children",
  "loading",
  "empty",
  "failure",
  "class",
  "style"
]);
var root = $.from_html(`<div role="region" data-content-state-region=""><!></div>`);
var root_1 = $.from_html(`<div><p role="status" aria-live="polite" aria-atomic="true"> </p> <!></div>`);
function ContentState($$anchor, $$props) {
  $.push($$props, true);
  const content = ($$anchor2) => {
    var fragment = $.comment();
    var node = $.first_child(fragment);
    {
      var consequent_1 = ($$anchor3) => {
        var fragment_1 = $.comment();
        var node_1 = $.first_child(fragment_1);
        {
          var consequent = ($$anchor4) => {
            var fragment_2 = $.comment();
            var node_2 = $.first_child(fragment_2);
            $.snippet(node_2, () => $$props.loading);
            $.append($$anchor4, fragment_2);
          };
          var alternate = ($$anchor4) => {
            {
              let $0 = $.derived(() => $.get(reserved) === void 0 ? void 0 : "grid-template-rows:none");
              Skeleton($$anchor4, {
                get shape() {
                  return shape();
                },
                get rows() {
                  return rows();
                },
                get columns() {
                  return columns();
                },
                get animated() {
                  return animated();
                },
                class: "h-full max-w-none",
                get style() {
                  return $.get($0);
                }
              });
            }
          };
          $.if(node_1, ($$render) => {
            if ($$props.loading) $$render(consequent);
            else $$render(alternate, -1);
          });
        }
        $.append($$anchor3, fragment_1);
      };
      var consequent_3 = ($$anchor3) => {
        var fragment_4 = $.comment();
        var node_3 = $.first_child(fragment_4);
        {
          var consequent_2 = ($$anchor4) => {
            var fragment_5 = $.comment();
            var node_4 = $.first_child(fragment_5);
            $.snippet(node_4, () => $$props.empty);
            $.append($$anchor4, fragment_5);
          };
          var alternate_1 = ($$anchor4) => {
            EmptyState($$anchor4, {
              get title() {
                return emptyTitle();
              },
              get description() {
                return $$props.emptyDescription;
              },
              bordered: false
            });
          };
          $.if(node_3, ($$render) => {
            if ($$props.empty) $$render(consequent_2);
            else $$render(alternate_1, -1);
          });
        }
        $.append($$anchor3, fragment_4);
      };
      var consequent_5 = ($$anchor3) => {
        var fragment_7 = $.comment();
        var node_5 = $.first_child(fragment_7);
        {
          var consequent_4 = ($$anchor4) => {
            var fragment_8 = $.comment();
            var node_6 = $.first_child(fragment_8);
            $.snippet(node_6, () => $$props.failure, errorMessage);
            $.append($$anchor4, fragment_8);
          };
          var alternate_2 = ($$anchor4) => {
            Alert($$anchor4, {
              tone: "danger",
              children: ($$anchor5, $$slotProps) => {
                $.next();
                var text = $.text();
                $.template_effect(() => $.set_text(text, errorMessage()));
                $.append($$anchor5, text);
              },
              $$slots: { default: true }
            });
          };
          $.if(node_5, ($$render) => {
            if ($$props.failure) $$render(consequent_4);
            else $$render(alternate_2, -1);
          });
        }
        $.append($$anchor3, fragment_7);
      };
      var alternate_3 = ($$anchor3) => {
        var fragment_11 = $.comment();
        var node_7 = $.first_child(fragment_11);
        $.snippet(node_7, () => $$props.children);
        $.append($$anchor3, fragment_11);
      };
      $.if(node, ($$render) => {
        if ($$props.state === "loading") $$render(consequent_1);
        else if ($$props.state === "empty") $$render(consequent_3, 1);
        else if ($$props.state === "error") $$render(consequent_5, 2);
        else $$render(alternate_3, -1);
      });
    }
    $.append($$anchor2, fragment);
  };
  let shape = $.prop($$props, "shape", 3, "rectangle"), rows = $.prop($$props, "rows", 3, 5), columns = $.prop($$props, "columns", 3, 4), animated = $.prop($$props, "animated", 3, true), emptyTitle = $.prop($$props, "emptyTitle", 3, "No results"), errorMessage = $.prop($$props, "errorMessage", 3, "Could not load content."), rest = $.rest_props($$props, rest_excludes);
  const semantics = $.derived(() => contentStateSemantics($$props.state, $$props.label, emptyTitle(), $$props.announcement));
  const reserved = $.derived(() => contentStateHeight($$props.height));
  const styles = $.derived(() => contentState({ bounded: $.get(reserved) !== void 0 }));
  var div = root_1();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-content-state": $$props.state,
      class: $0,
      style: $.get(reserved) === void 0 ? $$props.style : `${$$props.style ?? ""};height:${$.get(reserved)}`
    }),
    [() => $.get(styles).root({ class: $$props.class })]
  );
  var p = $.child(div);
  var text_1 = $.only_child(p, true);
  var node_8 = $.sibling(p, 2);
  {
    var consequent_6 = ($$anchor2) => {
      {
        let $0 = $.derived(() => $.get(styles).region());
        ScrollArea($$anchor2, {
          get label() {
            return $$props.label;
          },
          variant: "plain",
          orientation: "both",
          get "aria-busy"() {
            return $.get(semantics).busy;
          },
          get class() {
            return $.get($0);
          },
          "data-content-state-region": true,
          children: ($$anchor3, $$slotProps) => {
            content($$anchor3);
          },
          $$slots: { default: true }
        });
      }
    };
    var alternate_4 = ($$anchor2) => {
      var div_1 = root();
      var node_9 = $.child(div_1);
      content(node_9);
      $.reset(div_1);
      $.template_effect(
        ($0) => {
          $.set_attribute(div_1, "aria-label", $$props.label);
          $.set_attribute(div_1, "aria-busy", $.get(semantics).busy);
          $.set_class(div_1, 1, $0);
        },
        [() => $.clsx($.get(styles).region())]
      );
      $.append($$anchor2, div_1);
    };
    $.if(node_8, ($$render) => {
      if ($.get(reserved) !== void 0) $$render(consequent_6);
      else $$render(alternate_4, -1);
    });
  }
  $.reset(div);
  $.template_effect(
    ($0) => {
      $.set_class(p, 1, $0);
      $.set_text(text_1, $.get(semantics).message);
    },
    [() => $.clsx($.get(styles).announcement())]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  ContentState as default
};
