import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Card, GridList, Heading, Link } from "@reddb-io/design-system/base";
import { productList } from "./product-list.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "items",
  "columns",
  "empty",
  "headingLevel",
  "class"
]);
var root = $.from_html(`<p data-product-list-price=""> </p>`);
var root_1 = $.from_html(`<div><!> <!></div>`);
var root_2 = $.from_html(`<div data-product-list-media=""><!></div>`);
var root_3 = $.from_html(`<p data-product-list-description=""> </p>`);
var root_4 = $.from_html(`<!> <!>`, 1);
var root_5 = $.from_html(`<li><!></li>`);
var root_6 = $.from_html(`<li data-product-list-empty=""><!></li>`);
function ProductList($$anchor, $$props) {
  const instanceId = $.props_id();
  $.push($$props, true);
  const columns = $.prop($$props, "columns", 3, 2), headingLevel = $.prop($$props, "headingLevel", 3, 3), rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(() => productList({ columns: columns() }));
  {
    let $0 = $.derived(() => $.get(slots).root({ class: $$props.class }));
    GridList($$anchor, $.spread_props(() => rest, {
      "data-product-list": true,
      get "aria-label"() {
        return $$props.label;
      },
      get columns() {
        return columns();
      },
      gap: "md",
      get class() {
        return $.get($0);
      },
      children: ($$anchor2, $$slotProps) => {
        var fragment_1 = $.comment();
        var node = $.first_child(fragment_1);
        $.each(
          node,
          19,
          () => $$props.items,
          (item) => item.id,
          ($$anchor3, item, index) => {
            const titleId = $.derived(() => `${instanceId}-product-${$.get(index)}-name`);
            var li = root_5();
            var node_1 = $.child(li);
            {
              const header = ($$anchor4) => {
                var div = root_1();
                var node_2 = $.child(div);
                {
                  let $03 = $.derived(() => $.get(slots).name());
                  Heading(node_2, {
                    get level() {
                      return headingLevel();
                    },
                    role: "heading",
                    get id() {
                      return $.get(titleId);
                    },
                    "data-product-list-name": true,
                    get class() {
                      return $.get($03);
                    },
                    children: ($$anchor5, $$slotProps2) => {
                      var fragment_2 = $.comment();
                      var node_3 = $.first_child(fragment_2);
                      {
                        var consequent = ($$anchor6) => {
                          Link($$anchor6, {
                            get href() {
                              return $.get(item).href;
                            },
                            children: ($$anchor7, $$slotProps3) => {
                              $.next();
                              var text = $.text();
                              $.template_effect(() => $.set_text(text, $.get(item).name));
                              $.append($$anchor7, text);
                            },
                            $$slots: { default: true }
                          });
                        };
                        var alternate = ($$anchor6) => {
                          var text_1 = $.text();
                          $.template_effect(() => $.set_text(text_1, $.get(item).name));
                          $.append($$anchor6, text_1);
                        };
                        $.if(node_3, ($$render) => {
                          if ($.get(item).href) $$render(consequent);
                          else $$render(alternate, -1);
                        });
                      }
                      $.append($$anchor5, fragment_2);
                    },
                    $$slots: { default: true }
                  });
                }
                var node_4 = $.sibling(node_2, 2);
                {
                  var consequent_1 = ($$anchor5) => {
                    var p = root();
                    var text_2 = $.only_child(p, true);
                    $.template_effect(
                      ($03) => {
                        $.set_class(p, 1, $03);
                        $.set_text(text_2, $.get(item).price);
                      },
                      [() => $.clsx($.get(slots).price())]
                    );
                    $.append($$anchor5, p);
                  };
                  $.if(node_4, ($$render) => {
                    if ($.get(item).price) $$render(consequent_1);
                  });
                }
                $.reset(div);
                $.template_effect(($03) => $.set_class(div, 1, $03), [() => $.clsx($.get(slots).identity())]);
                $.append($$anchor4, div);
              };
              let $02 = $.derived(() => $.get(slots).card());
              Card(node_1, {
                "data-product-list-item": true,
                role: "article",
                get "aria-labelledby"() {
                  return $.get(titleId);
                },
                padding: "sm",
                get footer() {
                  return $.get(item).actions;
                },
                get class() {
                  return $.get($02);
                },
                header,
                children: ($$anchor4, $$slotProps2) => {
                  var fragment_6 = root_4();
                  var node_5 = $.first_child(fragment_6);
                  {
                    var consequent_2 = ($$anchor5) => {
                      var div_1 = root_2();
                      var node_6 = $.child(div_1);
                      $.snippet(node_6, () => $.get(item).media);
                      $.reset(div_1);
                      $.template_effect(($03) => $.set_class(div_1, 1, $03), [() => $.clsx($.get(slots).media())]);
                      $.append($$anchor5, div_1);
                    };
                    $.if(node_5, ($$render) => {
                      if ($.get(item).media) $$render(consequent_2);
                    });
                  }
                  var node_7 = $.sibling(node_5, 2);
                  {
                    var consequent_3 = ($$anchor5) => {
                      var p_1 = root_3();
                      var text_3 = $.only_child(p_1, true);
                      $.template_effect(
                        ($03) => {
                          $.set_class(p_1, 1, $03);
                          $.set_text(text_3, $.get(item).description);
                        },
                        [() => $.clsx($.get(slots).description())]
                      );
                      $.append($$anchor5, p_1);
                    };
                    $.if(node_7, ($$render) => {
                      if ($.get(item).description) $$render(consequent_3);
                    });
                  }
                  $.append($$anchor4, fragment_6);
                },
                $$slots: { header: true, default: true }
              });
            }
            $.reset(li);
            $.template_effect(($02) => $.set_class(li, 1, $02), [() => $.clsx($.get(slots).item())]);
            $.append($$anchor3, li);
          },
          ($$anchor3) => {
            var li_1 = root_6();
            var node_8 = $.child(li_1);
            {
              var consequent_4 = ($$anchor4) => {
                var fragment_7 = $.comment();
                var node_9 = $.first_child(fragment_7);
                $.snippet(node_9, () => $$props.empty);
                $.append($$anchor4, fragment_7);
              };
              var alternate_1 = ($$anchor4) => {
                var text_4 = $.text("No products available.");
                $.append($$anchor4, text_4);
              };
              $.if(node_8, ($$render) => {
                if ($$props.empty) $$render(consequent_4);
                else $$render(alternate_1, -1);
              });
            }
            $.reset(li_1);
            $.template_effect(($02) => $.set_class(li_1, 1, $02), [() => $.clsx($.get(slots).empty())]);
            $.append($$anchor3, li_1);
          }
        );
        $.append($$anchor2, fragment_1);
      },
      $$slots: { default: true }
    }));
  }
  $.pop();
}
export {
  ProductList as default
};
