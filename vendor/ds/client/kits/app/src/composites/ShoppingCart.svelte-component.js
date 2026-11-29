import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button, Field, Form, Input, List, SectionHeading } from "@reddb-io/design-system/base";
import { shoppingCart } from "./shopping-cart.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "level",
  "items",
  "totalLabel",
  "total",
  "empty",
  "actions",
  "class",
  "itemClass",
  "quantityClass",
  "onquantitychange",
  "onremove"
]);
var root = $.from_html(`<div data-cart-item-media=""><!></div>`);
var root_1 = $.from_html(`<p> </p>`);
var root_2 = $.from_html(`<!> <p> </p>`, 1);
var root_3 = $.from_html(`<div data-cart-item-actions=""><!></div>`);
var root_4 = $.from_html(`<li><div><!> <div><!> <!></div></div> <div><!> <!> <!></div></li>`);
var root_5 = $.from_html(`<li data-cart-empty=""><!></li>`);
var root_6 = $.from_html(`<div data-cart-actions=""><!></div>`);
var root_7 = $.from_html(`<div data-cart-total=""><span> </span> <output aria-live="polite" aria-atomic="true"> </output></div> <!>`, 1);
var root_8 = $.from_html(`<!> <!> <!>`, 1);
function ShoppingCart($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  const level = $.prop($$props, "level", 3, 2), rest = $.rest_props($$props, rest_excludes);
  const titleId = `${uid}-title`;
  const itemLevel = $.derived(() => Math.min(level() + 1, 6));
  const styles = shoppingCart();
  {
    let $0 = $.derived(() => rest["aria-label"] ? void 0 : titleId);
    let $1 = $.derived(() => styles.root({ class: $$props.class }));
    Form($$anchor, $.spread_props(() => rest, {
      "data-shopping-cart": true,
      get "aria-labelledby"() {
        return $.get($0);
      },
      get class() {
        return $.get($1);
      },
      children: ($$anchor2, $$slotProps) => {
        var fragment_1 = root_8();
        var node = $.first_child(fragment_1);
        {
          let $02 = $.derived(() => styles.heading());
          SectionHeading(node, {
            get id() {
              return titleId;
            },
            get title() {
              return $$props.title;
            },
            get level() {
              return level();
            },
            rule: false,
            get class() {
              return $.get($02);
            }
          });
        }
        var node_1 = $.sibling(node, 2);
        {
          let $02 = $.derived(() => styles.list());
          List(node_1, {
            gap: "lg",
            get class() {
              return $.get($02);
            },
            children: ($$anchor3, $$slotProps2) => {
              var fragment_2 = $.comment();
              var node_2 = $.first_child(fragment_2);
              $.each(
                node_2,
                19,
                () => $$props.items,
                (item) => item.id,
                ($$anchor4, item, index) => {
                  var li = root_4();
                  var div = $.child(li);
                  var node_3 = $.child(div);
                  {
                    var consequent = ($$anchor5) => {
                      var div_1 = root();
                      var node_4 = $.child(div_1);
                      $.snippet(node_4, () => $.get(item).media);
                      $.reset(div_1);
                      $.template_effect(($03) => $.set_class(div_1, 1, $03), [() => $.clsx(styles.media())]);
                      $.append($$anchor5, div_1);
                    };
                    $.if(node_3, ($$render) => {
                      if ($.get(item).media) $$render(consequent);
                    });
                  }
                  var div_2 = $.sibling(node_3, 2);
                  var node_5 = $.child(div_2);
                  $.element(node_5, () => `h${$.get(itemLevel)}`, false, ($$element, $$anchor5) => {
                    $.attribute_effect($$element, ($03) => ({ class: $03 }), [() => styles.name()]);
                    var text = $.text();
                    $.template_effect(() => $.set_text(text, $.get(item).name));
                    $.append($$anchor5, text);
                  });
                  var node_6 = $.sibling(node_5, 2);
                  {
                    var consequent_1 = ($$anchor5) => {
                      var fragment_4 = $.comment();
                      var node_7 = $.first_child(fragment_4);
                      $.snippet(node_7, () => $.get(item).details);
                      $.append($$anchor5, fragment_4);
                    };
                    var alternate = ($$anchor5) => {
                      var fragment_5 = root_2();
                      var node_8 = $.first_child(fragment_5);
                      {
                        var consequent_2 = ($$anchor6) => {
                          var p = root_1();
                          var text_1 = $.only_child(p, true);
                          $.template_effect(
                            ($03) => {
                              $.set_class(p, 1, $03);
                              $.set_text(text_1, $.get(item).description);
                            },
                            [() => $.clsx(styles.description())]
                          );
                          $.append($$anchor6, p);
                        };
                        $.if(node_8, ($$render) => {
                          if ($.get(item).description) $$render(consequent_2);
                        });
                      }
                      var p_1 = $.sibling(node_8, 2);
                      var text_2 = $.only_child(p_1, true);
                      $.template_effect(
                        ($03) => {
                          $.set_class(p_1, 1, $03);
                          $.set_text(text_2, $.get(item).price);
                        },
                        [() => $.clsx(styles.price())]
                      );
                      $.append($$anchor5, fragment_5);
                    };
                    $.if(node_6, ($$render) => {
                      if ($.get(item).details) $$render(consequent_1);
                      else $$render(alternate, -1);
                    });
                  }
                  $.reset(div_2);
                  $.reset(div);
                  var div_3 = $.sibling(div, 2);
                  var node_9 = $.child(div_3);
                  {
                    const children = ($$anchor5, control = $.noop) => {
                      {
                        let $04 = $.derived(() => $.get(item).quantityName ?? `quantity[${$.get(item).id}]`);
                        let $13 = $.derived(() => styles.quantity({ class: $$props.quantityClass }));
                        Input($$anchor5, $.spread_props(control, {
                          get name() {
                            return $.get($04);
                          },
                          type: "number",
                          min: "0",
                          inputmode: "numeric",
                          get value() {
                            return $.get(item).quantity;
                          },
                          get disabled() {
                            return $.get(item).disabled;
                          },
                          get class() {
                            return $.get($13);
                          },
                          oninput: (event) => $$props.onquantitychange?.($.get(item).id, event.currentTarget.valueAsNumber)
                        }));
                      }
                    };
                    let $03 = $.derived(() => `Quantity for ${$.get(item).name}`);
                    let $12 = $.derived(() => `${uid}-${$.get(index)}-quantity`);
                    Field(node_9, {
                      get label() {
                        return $.get($03);
                      },
                      get id() {
                        return $.get($12);
                      },
                      children,
                      $$slots: { default: true }
                    });
                  }
                  var node_10 = $.sibling(node_9, 2);
                  {
                    var consequent_3 = ($$anchor5) => {
                      Button($$anchor5, {
                        type: "button",
                        variant: "secondary",
                        get disabled() {
                          return $.get(item).disabled;
                        },
                        onclick: () => $$props.onremove($.get(item).id),
                        children: ($$anchor6, $$slotProps3) => {
                          $.next();
                          var text_3 = $.text();
                          $.template_effect(() => $.set_text(text_3, `Remove ${$.get(item).name ?? ""}`));
                          $.append($$anchor6, text_3);
                        },
                        $$slots: { default: true }
                      });
                    };
                    $.if(node_10, ($$render) => {
                      if ($$props.onremove) $$render(consequent_3);
                    });
                  }
                  var node_11 = $.sibling(node_10, 2);
                  {
                    var consequent_4 = ($$anchor5) => {
                      var div_4 = root_3();
                      var node_12 = $.child(div_4);
                      $.snippet(node_12, () => $.get(item).actions);
                      $.reset(div_4);
                      $.template_effect(($03) => $.set_class(div_4, 1, $03), [() => $.clsx(styles.itemActions())]);
                      $.append($$anchor5, div_4);
                    };
                    $.if(node_11, ($$render) => {
                      if ($.get(item).actions) $$render(consequent_4);
                    });
                  }
                  $.reset(div_3);
                  $.reset(li);
                  $.template_effect(
                    ($03, $12, $2, $3) => {
                      $.set_attribute(li, "data-cart-item", $.get(item).id);
                      $.set_class(li, 1, $03);
                      $.set_class(div, 1, $12);
                      $.set_class(div_2, 1, $2);
                      $.set_class(div_3, 1, $3);
                    },
                    [
                      () => $.clsx(styles.item({ class: $$props.itemClass })),
                      () => $.clsx(styles.details({
                        class: $.get(item).media ? "grid-cols-[calc(var(--reddb-spatial-control-height-md)*2)_minmax(0,1fr)]" : "grid-cols-1"
                      })),
                      () => $.clsx(styles.identity()),
                      () => $.clsx(styles.controls())
                    ]
                  );
                  $.append($$anchor4, li);
                },
                ($$anchor4) => {
                  var li_1 = root_5();
                  var node_13 = $.child(li_1);
                  {
                    var consequent_5 = ($$anchor5) => {
                      var fragment_9 = $.comment();
                      var node_14 = $.first_child(fragment_9);
                      $.snippet(node_14, () => $$props.empty);
                      $.append($$anchor5, fragment_9);
                    };
                    var alternate_1 = ($$anchor5) => {
                      var text_4 = $.text("Your cart is empty.");
                      $.append($$anchor5, text_4);
                    };
                    $.if(node_13, ($$render) => {
                      if ($$props.empty) $$render(consequent_5);
                      else $$render(alternate_1, -1);
                    });
                  }
                  $.reset(li_1);
                  $.template_effect(($03) => $.set_class(li_1, 1, $03), [() => $.clsx(styles.empty())]);
                  $.append($$anchor4, li_1);
                }
              );
              $.append($$anchor3, fragment_2);
            },
            $$slots: { default: true }
          });
        }
        var node_15 = $.sibling(node_1, 2);
        {
          var consequent_7 = ($$anchor3) => {
            var fragment_10 = root_7();
            var div_5 = $.first_child(fragment_10);
            var span = $.child(div_5);
            var text_5 = $.only_child(span, true);
            var output = $.sibling(span, 2);
            var text_6 = $.only_child(output, true);
            $.reset(div_5);
            var node_16 = $.sibling(div_5, 2);
            {
              var consequent_6 = ($$anchor4) => {
                var div_6 = root_6();
                var node_17 = $.child(div_6);
                $.snippet(node_17, () => $$props.actions);
                $.reset(div_6);
                $.template_effect(($02) => $.set_class(div_6, 1, $02), [() => $.clsx(styles.actions())]);
                $.append($$anchor4, div_6);
              };
              $.if(node_16, ($$render) => {
                if ($$props.actions) $$render(consequent_6);
              });
            }
            $.template_effect(
              ($02) => {
                $.set_class(div_5, 1, $02);
                $.set_text(text_5, $$props.totalLabel);
                $.set_text(text_6, $$props.total);
              },
              [() => $.clsx(styles.total())]
            );
            $.append($$anchor3, fragment_10);
          };
          $.if(node_15, ($$render) => {
            if ($$props.items.length > 0) $$render(consequent_7);
          });
        }
        $.append($$anchor2, fragment_1);
      },
      $$slots: { default: true }
    }));
  }
  $.pop();
}
export {
  ShoppingCart as default
};
