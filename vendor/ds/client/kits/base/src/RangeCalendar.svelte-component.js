import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { calendarDirection, calendarKeyTarget, calendarLocale } from "./core/calendar.js";
import { tick } from "svelte";
import { RangeCalendar as Bits } from "bits-ui";
import Button from "./Button.svelte-component.js";
import { calendar } from "./calendar.variants.js";
import { quietControl } from "./quiet-control.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "value",
  "placeholder",
  "weekdayFormat",
  "fixedWeeks",
  "excludeDisabled",
  "onvaluechange",
  "onplaceholderchange",
  "onstartvaluechange",
  "onendvaluechange",
  "class",
  "navigationClass",
  "dayClass"
]);
var root_1 = $.from_html(`<span aria-hidden="true">\u2190</span>`);
var root_2 = $.from_html(`<span aria-hidden="true">\u2192</span>`);
var root_3 = $.from_html(`<div><!> <!> <!></div>`);
var root_4 = $.from_html(`<!> <!>`, 1);
var root_5 = $.from_html(`<!> <div></div>`, 1);
function RangeCalendar($$anchor, $$props) {
  $.push($$props, true);
  let value = $.prop($$props, "value", 15), placeholder = $.prop($$props, "placeholder", 15), weekdayFormat = $.prop($$props, "weekdayFormat", 3, "short"), fixedWeeks = $.prop($$props, "fixedWeeks", 3, true), excludeDisabled = $.prop($$props, "excludeDisabled", 3, false), rest = $.rest_props($$props, rest_excludes);
  const styles = calendar();
  function weekEdge(event, date) {
    if (event.key !== "Home" && event.key !== "End") return;
    const next = calendarKeyTarget(date, event.key, { label: $$props.label, ...rest });
    if (!next) return;
    event.preventDefault();
    const root = event.currentTarget.closest("[data-calendar], [data-range-calendar]");
    const focus = () => root?.querySelector(`[data-bits-day][data-value="${next.toString()}"]`)?.focus();
    if (root?.querySelector(`[data-bits-day][data-value="${next.toString()}"]`)) focus();
    else {
      placeholder(next);
      void tick().then(focus);
    }
  }
  var fragment = $.comment();
  var node = $.first_child(fragment);
  {
    const children = ($$anchor2, $$arg0) => {
      let months = () => ($$arg0?.()).months;
      let weekdays = () => ($$arg0?.()).weekdays;
      var fragment_1 = root_5();
      var node_1 = $.first_child(fragment_1);
      {
        const child = ($$anchor3, $$arg02) => {
          let props = () => ($$arg02?.()).props;
          var div = root_3();
          $.attribute_effect(div, () => ({ ...props() }));
          var node_2 = $.child(div);
          {
            const child2 = ($$anchor4, $$arg03) => {
              let props2 = () => ($$arg03?.()).props;
              {
                let $03 = $.derived(() => styles.navigation({ class: $$props.navigationClass }));
                Button($$anchor4, $.spread_props(props2, {
                  variant: "ghost",
                  size: "sm",
                  "aria-label": "Previous month",
                  get class() {
                    return $.get($03);
                  },
                  children: ($$anchor5, $$slotProps) => {
                    var span = root_1();
                    $.append($$anchor5, span);
                  },
                  $$slots: { default: true }
                }));
              }
            };
            $.component(node_2, () => Bits.PrevButton, ($$anchor4, Bits_PrevButton) => {
              Bits_PrevButton($$anchor4, { child: child2, $$slots: { child: true } });
            });
          }
          var node_3 = $.sibling(node_2, 2);
          {
            let $03 = $.derived(() => styles.heading());
            $.component(node_3, () => Bits.Heading, ($$anchor4, Bits_Heading) => {
              Bits_Heading($$anchor4, {
                get class() {
                  return $.get($03);
                }
              });
            });
          }
          var node_4 = $.sibling(node_3, 2);
          {
            const child2 = ($$anchor4, $$arg03) => {
              let props2 = () => ($$arg03?.()).props;
              {
                let $03 = $.derived(() => styles.navigation({ class: $$props.navigationClass }));
                Button($$anchor4, $.spread_props(props2, {
                  variant: "ghost",
                  size: "sm",
                  "aria-label": "Next month",
                  get class() {
                    return $.get($03);
                  },
                  children: ($$anchor5, $$slotProps) => {
                    var span_1 = root_2();
                    $.append($$anchor5, span_1);
                  },
                  $$slots: { default: true }
                }));
              }
            };
            $.component(node_4, () => Bits.NextButton, ($$anchor4, Bits_NextButton) => {
              Bits_NextButton($$anchor4, { child: child2, $$slots: { child: true } });
            });
          }
          $.reset(div);
          $.append($$anchor3, div);
        };
        let $02 = $.derived(() => styles.header());
        $.component(node_1, () => Bits.Header, ($$anchor3, Bits_Header) => {
          Bits_Header($$anchor3, {
            get class() {
              return $.get($02);
            },
            child,
            $$slots: { child: true }
          });
        });
      }
      var div_1 = $.sibling(node_1, 2);
      $.each(div_1, 21, months, $.index, ($$anchor3, month) => {
        var fragment_4 = $.comment();
        var node_5 = $.first_child(fragment_4);
        {
          let $02 = $.derived(() => styles.grid());
          $.component(node_5, () => Bits.Grid, ($$anchor4, Bits_Grid) => {
            Bits_Grid($$anchor4, {
              get class() {
                return $.get($02);
              },
              children: ($$anchor5, $$slotProps) => {
                var fragment_5 = root_4();
                var node_6 = $.first_child(fragment_5);
                {
                  let $03 = $.derived(() => styles.gridHead());
                  $.component(node_6, () => Bits.GridHead, ($$anchor6, Bits_GridHead) => {
                    Bits_GridHead($$anchor6, {
                      get class() {
                        return $.get($03);
                      },
                      children: ($$anchor7, $$slotProps2) => {
                        var fragment_6 = $.comment();
                        var node_7 = $.first_child(fragment_6);
                        {
                          let $04 = $.derived(() => styles.gridRow());
                          $.component(node_7, () => Bits.GridRow, ($$anchor8, Bits_GridRow) => {
                            Bits_GridRow($$anchor8, {
                              get class() {
                                return $.get($04);
                              },
                              children: ($$anchor9, $$slotProps3) => {
                                var fragment_7 = $.comment();
                                var node_8 = $.first_child(fragment_7);
                                $.each(node_8, 17, weekdays, $.index, ($$anchor10, weekday) => {
                                  var fragment_8 = $.comment();
                                  var node_9 = $.first_child(fragment_8);
                                  {
                                    let $05 = $.derived(() => styles.headCell());
                                    $.component(node_9, () => Bits.HeadCell, ($$anchor11, Bits_HeadCell) => {
                                      Bits_HeadCell($$anchor11, {
                                        get class() {
                                          return $.get($05);
                                        },
                                        children: ($$anchor12, $$slotProps4) => {
                                          $.next();
                                          var text = $.text();
                                          $.template_effect(() => $.set_text(text, $.get(weekday)));
                                          $.append($$anchor12, text);
                                        },
                                        $$slots: { default: true }
                                      });
                                    });
                                  }
                                  $.append($$anchor10, fragment_8);
                                });
                                $.append($$anchor9, fragment_7);
                              },
                              $$slots: { default: true }
                            });
                          });
                        }
                        $.append($$anchor7, fragment_6);
                      },
                      $$slots: { default: true }
                    });
                  });
                }
                var node_10 = $.sibling(node_6, 2);
                $.component(node_10, () => Bits.GridBody, ($$anchor6, Bits_GridBody) => {
                  Bits_GridBody($$anchor6, {
                    children: ($$anchor7, $$slotProps2) => {
                      var fragment_10 = $.comment();
                      var node_11 = $.first_child(fragment_10);
                      $.each(node_11, 17, () => $.get(month).weeks, $.index, ($$anchor8, weekDates) => {
                        var fragment_11 = $.comment();
                        var node_12 = $.first_child(fragment_11);
                        {
                          let $03 = $.derived(() => styles.gridRow());
                          $.component(node_12, () => Bits.GridRow, ($$anchor9, Bits_GridRow_1) => {
                            Bits_GridRow_1($$anchor9, {
                              get class() {
                                return $.get($03);
                              },
                              children: ($$anchor10, $$slotProps3) => {
                                var fragment_12 = $.comment();
                                var node_13 = $.first_child(fragment_12);
                                $.each(node_13, 17, () => $.get(weekDates), (date) => date.toString(), ($$anchor11, date) => {
                                  var fragment_13 = $.comment();
                                  var node_14 = $.first_child(fragment_13);
                                  {
                                    let $04 = $.derived(() => styles.cell());
                                    $.component(node_14, () => Bits.Cell, ($$anchor12, Bits_Cell) => {
                                      Bits_Cell($$anchor12, {
                                        get date() {
                                          return $.get(date);
                                        },
                                        get month() {
                                          return $.get(month).value;
                                        },
                                        get class() {
                                          return $.get($04);
                                        },
                                        children: ($$anchor13, $$slotProps4) => {
                                          var fragment_14 = $.comment();
                                          var node_15 = $.first_child(fragment_14);
                                          {
                                            let $05 = $.derived(() => quietControl({
                                              ink: "inherit",
                                              class: styles.day({ class: $$props.dayClass })
                                            }));
                                            $.component(node_15, () => Bits.Day, ($$anchor14, Bits_Day) => {
                                              Bits_Day($$anchor14, {
                                                onkeydown: (event) => weekEdge(event, $.get(date)),
                                                get class() {
                                                  return $.get($05);
                                                }
                                              });
                                            });
                                          }
                                          $.append($$anchor13, fragment_14);
                                        },
                                        $$slots: { default: true }
                                      });
                                    });
                                  }
                                  $.append($$anchor11, fragment_13);
                                });
                                $.append($$anchor10, fragment_12);
                              },
                              $$slots: { default: true }
                            });
                          });
                        }
                        $.append($$anchor8, fragment_11);
                      });
                      $.append($$anchor7, fragment_10);
                    },
                    $$slots: { default: true }
                  });
                });
                $.append($$anchor5, fragment_5);
              },
              $$slots: { default: true }
            });
          });
        }
        $.append($$anchor3, fragment_4);
      });
      $.reset(div_1);
      $.template_effect(($02) => $.set_class(div_1, 1, $02), [() => $.clsx(styles.months())]);
      $.append($$anchor2, fragment_1);
    };
    let $0 = $.derived(() => $$props.dir ?? calendarDirection($$props.locale ?? "en"));
    let $1 = $.derived(() => calendarLocale($$props.locale ?? "en", placeholder() ?? value()?.start));
    let $2 = $.derived(() => styles.root({ class: $$props.class }));
    $.component(node, () => Bits.Root, ($$anchor2, Bits_Root) => {
      Bits_Root($$anchor2, $.spread_props(() => rest, {
        get dir() {
          return $.get($0);
        },
        get locale() {
          return $.get($1);
        },
        get calendarLabel() {
          return $$props.label;
        },
        get weekdayFormat() {
          return weekdayFormat();
        },
        get fixedWeeks() {
          return fixedWeeks();
        },
        get excludeDisabled() {
          return excludeDisabled();
        },
        get onValueChange() {
          return $$props.onvaluechange;
        },
        get onPlaceholderChange() {
          return $$props.onplaceholderchange;
        },
        get onStartValueChange() {
          return $$props.onstartvaluechange;
        },
        get onEndValueChange() {
          return $$props.onendvaluechange;
        },
        "data-range-calendar": true,
        get class() {
          return $.get($2);
        },
        get value() {
          return value();
        },
        set value($$value) {
          value($$value);
        },
        get placeholder() {
          return placeholder();
        },
        set placeholder($$value) {
          placeholder($$value);
        },
        children,
        $$slots: { default: true }
      }));
    });
  }
  $.append($$anchor, fragment);
  $.pop();
}
export {
  RangeCalendar as default
};
