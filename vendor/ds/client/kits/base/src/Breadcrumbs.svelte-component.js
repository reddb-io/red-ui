import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Link from "./Link.svelte-component.js";
import { breadcrumbs } from "./breadcrumbs.variants.js";
import { breadcrumbList, jsonLdScript } from "./structured-data.js";
var root = $.from_html(`<span aria-current="page"> </span>`);
var root_1 = $.from_html(`<span> </span>`);
var root_2 = $.from_html(`<span aria-hidden="true">/</span>`);
var root_3 = $.from_html(`<li><!> <!></li>`);
var root_4 = $.from_html(`<nav data-breadcrumbs=""><ol></ol> <!></nav>`);
function Breadcrumbs($$anchor, $$props) {
  $.push($$props, true);
  let label = $.prop($$props, "label", 3, "Breadcrumbs"), structuredData = $.prop($$props, "structuredData", 3, false);
  const styles = breadcrumbs();
  const jsonLd = $.derived(() => structuredData() === false ? void 0 : jsonLdScript(breadcrumbList($$props.items, structuredData() === true ? {} : { origin: structuredData().origin })));
  var nav = root_4();
  var ol = $.child(nav);
  $.each(ol, 23, () => $$props.items, (item) => item.id, ($$anchor2, item, index) => {
    var li = root_3();
    var node = $.child(li);
    {
      var consequent = ($$anchor3) => {
        var span = root();
        var text = $.only_child(span, true);
        $.template_effect(
          ($0) => {
            $.set_class(span, 1, $0);
            $.set_text(text, $.get(item).label);
          },
          [() => $.clsx(styles.current())]
        );
        $.append($$anchor3, span);
      };
      var consequent_1 = ($$anchor3) => {
        {
          let $0 = $.derived(() => styles.link());
          Link($$anchor3, {
            get href() {
              return $.get(item).href;
            },
            get class() {
              return $.get($0);
            },
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_1 = $.text();
              $.template_effect(() => $.set_text(text_1, $.get(item).label));
              $.append($$anchor4, text_1);
            },
            $$slots: { default: true }
          });
        }
      };
      var alternate = ($$anchor3) => {
        var span_1 = root_1();
        var text_2 = $.only_child(span_1, true);
        $.template_effect(() => $.set_text(text_2, $.get(item).label));
        $.append($$anchor3, span_1);
      };
      $.if(node, ($$render) => {
        if ($.get(item).current) $$render(consequent);
        else if ($.get(item).href !== void 0) $$render(consequent_1, 1);
        else $$render(alternate, -1);
      });
    }
    var node_1 = $.sibling(node, 2);
    {
      var consequent_2 = ($$anchor3) => {
        var span_2 = root_2();
        $.template_effect(($0) => $.set_class(span_2, 1, $0), [() => $.clsx(styles.separator())]);
        $.append($$anchor3, span_2);
      };
      $.if(node_1, ($$render) => {
        if ($.get(index) < $$props.items.length - 1) $$render(consequent_2);
      });
    }
    $.reset(li);
    $.template_effect(($0) => $.set_class(li, 1, $0), [() => $.clsx(styles.item())]);
    $.append($$anchor2, li);
  });
  $.reset(ol);
  var node_2 = $.sibling(ol, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var fragment_2 = $.comment();
      var node_3 = $.first_child(fragment_2);
      $.html(node_3, () => $.get(jsonLd));
      $.append($$anchor2, fragment_2);
    };
    $.if(node_2, ($$render) => {
      if ($.get(jsonLd)) $$render(consequent_3);
    });
  }
  $.reset(nav);
  $.template_effect(
    ($0, $1) => {
      $.set_attribute(nav, "aria-label", label());
      $.set_class(nav, 1, $0);
      $.set_class(ol, 1, $1);
    },
    [
      () => $.clsx(styles.root({ class: $$props.class })),
      () => $.clsx(styles.list())
    ]
  );
  $.append($$anchor, nav);
  $.pop();
}
export {
  Breadcrumbs as default
};
