import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { applicationWorkspace } from "../application-workspace.variants.js";
import WorkspaceTabs from "./WorkspaceTabs.svelte-component.js";
var root = $.from_html(`<div data-application-workspace-toolbar=""><!></div>`);
var root_1 = $.from_html(`<!> <div data-application-workspace-content=""><!> <!></div>`, 1);
function ApplicationWorkspace($$anchor, $$props) {
  $.push($$props, true);
  let landmarks = $.prop($$props, "landmarks", 3, true), navigationLabel = $.prop($$props, "navigationLabel", 3, "Navigation"), documentLabel = $.prop($$props, "documentLabel", 3, "Documents");
  const styles = applicationWorkspace();
  var fragment = $.comment();
  var node = $.first_child(fragment);
  $.element(node, () => landmarks() ? "section" : "div", false, ($$element, $$anchor2) => {
    $.attribute_effect(
      $$element,
      ($0) => ({
        role: landmarks() ? void 0 : "group",
        "aria-label": $$props.label,
        "data-application-workspace": true,
        class: $0
      }),
      [() => styles.root({ class: $$props.class })]
    );
    var fragment_1 = root_1();
    var node_1 = $.first_child(fragment_1);
    {
      var consequent = ($$anchor3) => {
        var fragment_2 = $.comment();
        var node_2 = $.first_child(fragment_2);
        $.element(node_2, () => landmarks() ? "aside" : "div", false, ($$element_1, $$anchor4) => {
          $.attribute_effect(
            $$element_1,
            ($0) => ({
              role: landmarks() ? void 0 : "group",
              "aria-label": navigationLabel(),
              "data-application-workspace-navigation": true,
              class: $0
            }),
            [() => styles.navigation({ class: $$props.navigationClass })]
          );
          var fragment_3 = $.comment();
          var node_3 = $.first_child(fragment_3);
          $.snippet(node_3, () => $$props.navigation);
          $.append($$anchor4, fragment_3);
        });
        $.append($$anchor3, fragment_2);
      };
      $.if(node_1, ($$render) => {
        if ($$props.navigation) $$render(consequent);
      });
    }
    var div = $.sibling(node_1, 2);
    var node_4 = $.child(div);
    {
      var consequent_1 = ($$anchor3) => {
        var div_1 = root();
        var node_5 = $.child(div_1);
        $.snippet(node_5, () => $$props.toolbar);
        $.reset(div_1);
        $.template_effect(($0) => $.set_class(div_1, 1, $0), [() => $.clsx(styles.toolbar())]);
        $.append($$anchor3, div_1);
      };
      $.if(node_4, ($$render) => {
        if ($$props.toolbar) $$render(consequent_1);
      });
    }
    var node_6 = $.sibling(node_4, 2);
    {
      var consequent_2 = ($$anchor3) => {
        {
          const children = ($$anchor4, item = $.noop) => {
            var fragment_5 = $.comment();
            var node_7 = $.first_child(fragment_5);
            $.snippet(node_7, () => $$props.children ?? $.noop, item);
            $.append($$anchor4, fragment_5);
          };
          WorkspaceTabs($$anchor3, {
            get label() {
              return documentLabel();
            },
            get items() {
              return $$props.items;
            },
            get selected() {
              return $$props.selected;
            },
            get onselectedchange() {
              return $$props.onselectedchange;
            },
            get oncloserequest() {
              return $$props.oncloserequest;
            },
            get emptyLabel() {
              return $$props.emptyLabel;
            },
            get panelClass() {
              return $$props.panelClass;
            },
            class: "min-h-0 flex-1",
            children,
            $$slots: { default: true }
          });
        }
      };
      var alternate = ($$anchor3) => {
        var fragment_6 = $.comment();
        var node_8 = $.first_child(fragment_6);
        $.snippet(node_8, () => $$props.content ?? $.noop);
        $.append($$anchor3, fragment_6);
      };
      $.if(node_6, ($$render) => {
        if ($$props.items) $$render(consequent_2);
        else $$render(alternate, -1);
      });
    }
    $.reset(div);
    $.template_effect(($0) => $.set_class(div, 1, $0), [
      () => $.clsx(styles.content({ class: $$props.contentClass }))
    ]);
    $.append($$anchor2, fragment_1);
  });
  $.append($$anchor, fragment);
  $.pop();
}
export {
  ApplicationWorkspace as default
};
