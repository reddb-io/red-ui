import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Navbar } from "@reddb-io/design-system/base";
import { navigationItems } from "./navigation.behavior.js";
import { storeNavigation } from "./store-navigation.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "items",
  "currentId",
  "collapse",
  "announcement",
  "brand",
  "actions",
  "class"
]);
var root = $.from_html(`<div data-store-announcement=""><!></div>`);
var root_1 = $.from_html(`<div><!> <!></div>`);
function StoreNavigation($$anchor, $$props) {
  $.push($$props, true);
  const collapse = $.prop($$props, "collapse", 3, "responsive"), rest = $.rest_props($$props, rest_excludes);
  const links = $.derived(() => navigationItems($$props.items, $$props.currentId).map((item) => ({
    id: item.id,
    label: item.label,
    href: item.href,
    current: item.current,
    disabled: item.disabled,
    onselect: item.onselect
  })));
  const styles = $.derived(storeNavigation);
  var div = root_1();
  $.attribute_effect(div, ($0) => ({ ...rest, "data-store-navigation": "", class: $0 }), [() => $.get(styles).root({ class: $$props.class })]);
  var node = $.child(div);
  {
    var consequent = ($$anchor2) => {
      var div_1 = root();
      var node_1 = $.child(div_1);
      $.snippet(node_1, () => $$props.announcement);
      $.reset(div_1);
      $.template_effect(($0) => $.set_class(div_1, 1, $0), [() => $.clsx($.get(styles).announcement())]);
      $.append($$anchor2, div_1);
    };
    $.if(node, ($$render) => {
      if ($$props.announcement) $$render(consequent);
    });
  }
  var node_2 = $.sibling(node, 2);
  {
    let $0 = $.derived(() => $.get(styles).navbar());
    Navbar(node_2, {
      get label() {
        return $$props.label;
      },
      get links() {
        return $.get(links);
      },
      get collapse() {
        return collapse();
      },
      get brand() {
        return $$props.brand;
      },
      get actions() {
        return $$props.actions;
      },
      get class() {
        return $.get($0);
      }
    });
  }
  $.reset(div);
  $.append($$anchor, div);
  $.pop();
}
export {
  StoreNavigation as default
};
