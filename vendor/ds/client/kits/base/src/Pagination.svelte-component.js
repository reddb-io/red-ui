import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Link from "./Link.svelte-component.js";
import { pagination } from "./pagination.variants.js";
import { quietControl } from "./quiet-control.variants.js";
var root = $.from_html(`<li><!></li>`);
var root_1 = $.from_html(`<nav data-pagination=""><ul></ul></nav>`);
function Pagination($$anchor, $$props) {
  $.push($$props, true);
  let label = $.prop($$props, "label", 3, "Pagination");
  const styles = pagination();
  var nav = root_1();
  var ul = $.child(nav);
  $.each(ul, 21, () => $$props.pages, (item) => item.page, ($$anchor2, item) => {
    var li = root();
    var node = $.child(li);
    {
      let $0 = $.derived(() => $.get(item).current ? `Page ${$.get(item).page}, current page` : `Go to page ${$.get(item).page}`);
      let $1 = $.derived(() => $.get(item).current ? "page" : void 0);
      let $2 = $.derived(() => quietControl({ ink: "foreground", class: styles.page() }));
      Link(node, {
        get href() {
          return $.get(item).href;
        },
        get "aria-label"() {
          return $.get($0);
        },
        get "aria-current"() {
          return $.get($1);
        },
        get class() {
          return $.get($2);
        },
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text = $.text();
          $.template_effect(() => $.set_text(text, $.get(item).page));
          $.append($$anchor3, text);
        },
        $$slots: { default: true }
      });
    }
    $.reset(li);
    $.append($$anchor2, li);
  });
  $.reset(ul);
  $.reset(nav);
  $.template_effect(
    ($0, $1) => {
      $.set_attribute(nav, "aria-label", label());
      $.set_class(nav, 1, $0);
      $.set_class(ul, 1, $1);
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
  Pagination as default
};
