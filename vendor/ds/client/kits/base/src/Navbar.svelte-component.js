import "svelte/internal/disclose-version";
import { arrangements } from "./core/navbar.js";
import * as $ from "svelte/internal/client";
import { onDestroy, untrack } from "svelte";
import { navigationDisclosure } from "./navigation.js";
import Button from "./Button.svelte-component.js";
import Icon from "./Icon.svelte-component.js";
import Link from "./Link.svelte-component.js";
import { navbar } from "./navbar.variants.js";
import { quietControl } from "./quiet-control.variants.js";
import { arrangements as arrangements2, NAVBAR_ALIGNMENTS, NAVBAR_COLLAPSE } from "./core/navbar.js";
var root_1 = $.from_html(`<a aria-disabled="true"> </a>`);
var root_2 = $.from_html(`<li><!></li>`);
var root_3 = $.from_html(`<ul data-navbar-region="links"></ul>`);
var root_4 = $.from_html(`<div data-navbar-arrangement="rail"><div data-navbar-region="brand"><!></div> <!> <div data-navbar-region="actions"><!></div></div>`);
var root_5 = $.from_html(`<!> `, 1);
var root_6 = $.from_html(`<div data-navbar-arrangement="compact"><div data-navbar-region="brand"><!></div> <!></div> <div data-navbar-panel=""><!> <div data-navbar-region="actions"><!></div></div>`, 1);
var root_7 = $.from_html(`<nav data-navbar=""><!> <!></nav>`);
function Navbar($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  let links = $.prop($$props, "links", 19, () => []), collapse = $.prop($$props, "collapse", 3, "responsive"), align = $.prop($$props, "align", 3, "start"), open = $.prop($$props, "open", 15, false), label = $.prop($$props, "label", 3, "Main"), menuLabel = $.prop($$props, "menuLabel", 3, "Menu");
  const panelId = `${uid}-menu`;
  let root = $.state(void 0);
  const styles = $.derived(() => navbar({ collapse: collapse(), align: align(), open: open() }));
  const shown = $.derived(() => arrangements(collapse()));
  const disclosure = navigationDisclosure(() => setOpen(false));
  onDestroy(() => disclosure?.destroy());
  $.user_effect(() => {
    if (open()) untrack(() => disclosure?.open());
  });
  function currentValue(link) {
    if (link.current === true || link.active) return "page";
    return link.current || void 0;
  }
  function setOpen(next) {
    if (open() === next) return;
    open(next);
    $$props.onopenchange?.(next);
  }
  function dismiss() {
    if (!open()) return;
    setOpen(false);
    $.get(root)?.querySelector("[data-navbar-toggle]")?.focus();
  }
  $.user_effect(() => {
    const element = $.get(root);
    if (!open() || element === void 0) return;
    const onkeydown = (event) => {
      if (event.key === "Escape") dismiss();
    };
    element.addEventListener("keydown", onkeydown);
    return () => element.removeEventListener("keydown", onkeydown);
  });
  var nav = root_7();
  var node = $.child(nav);
  {
    var consequent_3 = ($$anchor2) => {
      var div = root_4();
      var div_1 = $.child(div);
      var node_1 = $.child(div_1);
      $.snippet(node_1, () => $$props.brand ?? $.noop);
      $.reset(div_1);
      var node_2 = $.sibling(div_1, 2);
      {
        var consequent_2 = ($$anchor3) => {
          var ul = root_3();
          $.each(ul, 21, links, (link) => link.id, ($$anchor4, link) => {
            var li = root_2();
            var node_3 = $.child(li);
            {
              var consequent = ($$anchor5) => {
                var a = root_1();
                var text = $.only_child(a, true);
                $.template_effect(
                  ($0) => {
                    $.set_attribute(a, "data-navbar-link", $.get(link).id);
                    $.set_class(a, 1, $0);
                    $.set_text(text, $.get(link).label);
                  },
                  [() => $.clsx(quietControl({ class: $.get(styles).link() }))]
                );
                $.append($$anchor5, a);
              };
              var consequent_1 = ($$anchor5) => {
                {
                  let $0 = $.derived(() => currentValue($.get(link)));
                  let $1 = $.derived(() => quietControl({ class: $.get(styles).link() }));
                  Link($$anchor5, {
                    get href() {
                      return $.get(link).href;
                    },
                    get "aria-current"() {
                      return $.get($0);
                    },
                    get "data-navbar-link"() {
                      return $.get(link).id;
                    },
                    get class() {
                      return $.get($1);
                    },
                    get onclick() {
                      return $.get(link).onselect;
                    },
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text_1 = $.text();
                      $.template_effect(() => $.set_text(text_1, $.get(link).label));
                      $.append($$anchor6, text_1);
                    },
                    $$slots: { default: true }
                  });
                }
              };
              var alternate = ($$anchor5) => {
                {
                  let $0 = $.derived(() => currentValue($.get(link)));
                  let $1 = $.derived(() => $.get(styles).link());
                  Button($$anchor5, {
                    variant: "ghost",
                    get disabled() {
                      return $.get(link).disabled;
                    },
                    get "aria-current"() {
                      return $.get($0);
                    },
                    get "data-navbar-link"() {
                      return $.get(link).id;
                    },
                    get class() {
                      return $.get($1);
                    },
                    get onclick() {
                      return $.get(link).onselect;
                    },
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text_2 = $.text();
                      $.template_effect(() => $.set_text(text_2, $.get(link).label));
                      $.append($$anchor6, text_2);
                    },
                    $$slots: { default: true }
                  });
                }
              };
              $.if(node_3, ($$render) => {
                if ($.get(link).disabled && $.get(link).href !== void 0) $$render(consequent);
                else if ($.get(link).href !== void 0) $$render(consequent_1, 1);
                else $$render(alternate, -1);
              });
            }
            $.reset(li);
            $.template_effect(($0) => $.set_class(li, 1, $0), [() => $.clsx($.get(styles).item())]);
            $.append($$anchor4, li);
          });
          $.reset(ul);
          $.template_effect(($0) => $.set_class(ul, 1, $0), [() => $.clsx($.get(styles).links())]);
          $.append($$anchor3, ul);
        };
        $.if(node_2, ($$render) => {
          if (links().length > 0) $$render(consequent_2);
        });
      }
      var div_2 = $.sibling(node_2, 2);
      var node_4 = $.child(div_2);
      $.snippet(node_4, () => $$props.actions ?? $.noop);
      $.reset(div_2);
      $.reset(div);
      $.template_effect(
        ($0, $1, $2) => {
          $.set_class(div, 1, $0);
          $.set_class(div_1, 1, $1);
          $.set_class(div_2, 1, $2);
        },
        [
          () => $.clsx($.get(styles).rail()),
          () => $.clsx($.get(styles).brand()),
          () => $.clsx($.get(styles).actions())
        ]
      );
      $.append($$anchor2, div);
    };
    $.if(node, ($$render) => {
      if ($.get(shown).rail) $$render(consequent_3);
    });
  }
  var node_5 = $.sibling(node, 2);
  {
    var consequent_7 = ($$anchor2) => {
      var fragment_4 = root_6();
      var div_3 = $.first_child(fragment_4);
      var div_4 = $.child(div_3);
      var node_6 = $.child(div_4);
      $.snippet(node_6, () => $$props.brand ?? $.noop);
      $.reset(div_4);
      var node_7 = $.sibling(div_4, 2);
      {
        let $0 = $.derived(() => $.get(styles).toggle());
        Button(node_7, {
          variant: "ghost",
          get class() {
            return $.get($0);
          },
          "data-navbar-toggle": true,
          get "aria-label"() {
            return menuLabel();
          },
          get "aria-expanded"() {
            return open();
          },
          get "aria-controls"() {
            return panelId;
          },
          onclick: () => setOpen(!open()),
          children: ($$anchor3, $$slotProps) => {
            var fragment_5 = root_5();
            var node_8 = $.first_child(fragment_5);
            Icon(node_8, { icon: "menu", size: "sm", "aria-hidden": "true" });
            var text_3 = $.sibling(node_8, 1, true);
            $.template_effect(() => $.set_text(text_3, menuLabel()));
            $.append($$anchor3, fragment_5);
          },
          $$slots: { default: true }
        });
      }
      $.reset(div_3);
      var div_5 = $.sibling(div_3, 2);
      var node_9 = $.child(div_5);
      {
        var consequent_6 = ($$anchor3) => {
          var ul_1 = root_3();
          $.each(ul_1, 21, links, (link) => link.id, ($$anchor4, link) => {
            var li_1 = root_2();
            var node_10 = $.child(li_1);
            {
              var consequent_4 = ($$anchor5) => {
                var a_1 = root_1();
                var text_4 = $.only_child(a_1, true);
                $.template_effect(
                  ($0) => {
                    $.set_attribute(a_1, "data-navbar-link", $.get(link).id);
                    $.set_class(a_1, 1, $0);
                    $.set_text(text_4, $.get(link).label);
                  },
                  [
                    () => $.clsx(quietControl({ class: $.get(styles).panelLink() }))
                  ]
                );
                $.append($$anchor5, a_1);
              };
              var consequent_5 = ($$anchor5) => {
                {
                  let $0 = $.derived(() => currentValue($.get(link)));
                  let $1 = $.derived(() => quietControl({ class: $.get(styles).panelLink() }));
                  Link($$anchor5, {
                    get href() {
                      return $.get(link).href;
                    },
                    get "aria-current"() {
                      return $.get($0);
                    },
                    get "data-navbar-link"() {
                      return $.get(link).id;
                    },
                    get class() {
                      return $.get($1);
                    },
                    onclick: () => {
                      $.get(link).onselect?.();
                      setOpen(false);
                    },
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text_5 = $.text();
                      $.template_effect(() => $.set_text(text_5, $.get(link).label));
                      $.append($$anchor6, text_5);
                    },
                    $$slots: { default: true }
                  });
                }
              };
              var alternate_1 = ($$anchor5) => {
                {
                  let $0 = $.derived(() => currentValue($.get(link)));
                  let $1 = $.derived(() => $.get(styles).panelLink());
                  Button($$anchor5, {
                    variant: "ghost",
                    get disabled() {
                      return $.get(link).disabled;
                    },
                    get "aria-current"() {
                      return $.get($0);
                    },
                    get "data-navbar-link"() {
                      return $.get(link).id;
                    },
                    get class() {
                      return $.get($1);
                    },
                    onclick: () => {
                      $.get(link).onselect?.();
                      setOpen(false);
                    },
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text_6 = $.text();
                      $.template_effect(() => $.set_text(text_6, $.get(link).label));
                      $.append($$anchor6, text_6);
                    },
                    $$slots: { default: true }
                  });
                }
              };
              $.if(node_10, ($$render) => {
                if ($.get(link).disabled && $.get(link).href !== void 0) $$render(consequent_4);
                else if ($.get(link).href !== void 0) $$render(consequent_5, 1);
                else $$render(alternate_1, -1);
              });
            }
            $.reset(li_1);
            $.append($$anchor4, li_1);
          });
          $.reset(ul_1);
          $.template_effect(($0) => $.set_class(ul_1, 1, $0), [() => $.clsx($.get(styles).panelLinks())]);
          $.append($$anchor3, ul_1);
        };
        $.if(node_9, ($$render) => {
          if (links().length > 0) $$render(consequent_6);
        });
      }
      var div_6 = $.sibling(node_9, 2);
      var node_11 = $.child(div_6);
      $.snippet(node_11, () => $$props.actions ?? $.noop);
      $.reset(div_6);
      $.reset(div_5);
      $.template_effect(
        ($0, $1, $2, $3) => {
          $.set_class(div_3, 1, $0);
          $.set_class(div_4, 1, $1);
          $.set_attribute(div_5, "id", panelId);
          $.set_attribute(div_5, "hidden", !open());
          $.set_class(div_5, 1, $2);
          $.set_class(div_6, 1, $3);
        },
        [
          () => $.clsx($.get(styles).compact()),
          () => $.clsx($.get(styles).brand()),
          () => $.clsx($.get(styles).panel()),
          () => $.clsx($.get(styles).actions())
        ]
      );
      $.append($$anchor2, fragment_4);
    };
    $.if(node_5, ($$render) => {
      if ($.get(shown).compact) $$render(consequent_7);
    });
  }
  $.reset(nav);
  $.bind_this(nav, ($$value) => $.set(root, $$value), () => $.get(root));
  $.template_effect(
    ($0) => {
      $.set_attribute(nav, "aria-label", label());
      $.set_attribute(nav, "data-navbar-align", align());
      $.set_attribute(nav, "data-navbar-collapse", collapse());
      $.set_class(nav, 1, $0);
    },
    [() => $.clsx($.get(styles).root({ class: $$props.class }))]
  );
  $.append($$anchor, nav);
  $.pop();
}
export {
  NAVBAR_ALIGNMENTS,
  NAVBAR_COLLAPSE,
  arrangements2 as arrangements,
  Navbar as default
};
