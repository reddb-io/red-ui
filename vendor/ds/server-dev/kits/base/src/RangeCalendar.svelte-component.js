RangeCalendar[$.FILENAME] = "kits/base/src/RangeCalendar.svelte";
import * as $ from "svelte/internal/server";
import { calendarDirection, calendarKeyTarget, calendarLocale } from "./core/calendar.js";
import { tick } from "svelte";
import { RangeCalendar as Bits } from "bits-ui";
import Button from "./Button.svelte-component.js";
import { calendar } from "./calendar.variants.js";
import { quietControl } from "./quiet-control.variants.js";
function RangeCalendar($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        value = void 0,
        placeholder = void 0,
        weekdayFormat = "short",
        fixedWeeks = true,
        excludeDisabled = false,
        onvaluechange,
        onplaceholderchange,
        onstartvaluechange,
        onendvaluechange,
        class: className,
        navigationClass,
        dayClass,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const styles = calendar();
      function weekEdge(event, date) {
        if (event.key !== "Home" && event.key !== "End") return;
        const next = calendarKeyTarget(date, event.key, { label, ...rest });
        if (!next) return;
        event.preventDefault();
        const root = event.currentTarget.closest("[data-calendar], [data-range-calendar]");
        const focus = () => root?.querySelector(`[data-bits-day][data-value="${next.toString()}"]`)?.focus();
        if (root?.querySelector(`[data-bits-day][data-value="${next.toString()}"]`)) focus();
        else {
          placeholder = next;
          void tick().then(focus);
        }
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        {
          let children = function($$renderer4, { months, weekdays }) {
            $.validate_snippet_args($$renderer4);
            {
              let child = function($$renderer5, { props }) {
                $.validate_snippet_args($$renderer5);
                $$renderer5.push(`<div${$.attributes({ ...props })}>`);
                $.push_element($$renderer5, "div", 114, 8);
                {
                  let child2 = function($$renderer6, { props: props2 }) {
                    $.validate_snippet_args($$renderer6);
                    Button($$renderer6, $.spread_props([
                      props2,
                      {
                        variant: "ghost",
                        size: "sm",
                        "aria-label": "Previous month",
                        class: styles.navigation({ class: navigationClass }),
                        children: $.prevent_snippet_stringification(($$renderer7) => {
                          $$renderer7.push(`<span aria-hidden="true">`);
                          $.push_element($$renderer7, "span", 124, 16);
                          $$renderer7.push(`\u2190</span>`);
                          $.pop_element();
                        }),
                        $$slots: { default: true }
                      }
                    ]));
                  };
                  $.prevent_snippet_stringification(child2);
                  if (Bits.PrevButton) {
                    $$renderer5.push("<!--[-->");
                    Bits.PrevButton($$renderer5, { child: child2, $$slots: { child: true } });
                    $$renderer5.push("<!--]-->");
                  } else {
                    $$renderer5.push("<!--[!-->");
                    $$renderer5.push("<!--]-->");
                  }
                }
                $$renderer5.push(` `);
                if (Bits.Heading) {
                  $$renderer5.push("<!--[-->");
                  Bits.Heading($$renderer5, { class: styles.heading() });
                  $$renderer5.push("<!--]-->");
                } else {
                  $$renderer5.push("<!--[!-->");
                  $$renderer5.push("<!--]-->");
                }
                $$renderer5.push(` `);
                {
                  let child2 = function($$renderer6, { props: props2 }) {
                    $.validate_snippet_args($$renderer6);
                    Button($$renderer6, $.spread_props([
                      props2,
                      {
                        variant: "ghost",
                        size: "sm",
                        "aria-label": "Next month",
                        class: styles.navigation({ class: navigationClass }),
                        children: $.prevent_snippet_stringification(($$renderer7) => {
                          $$renderer7.push(`<span aria-hidden="true">`);
                          $.push_element($$renderer7, "span", 138, 16);
                          $$renderer7.push(`\u2192</span>`);
                          $.pop_element();
                        }),
                        $$slots: { default: true }
                      }
                    ]));
                  };
                  $.prevent_snippet_stringification(child2);
                  if (Bits.NextButton) {
                    $$renderer5.push("<!--[-->");
                    Bits.NextButton($$renderer5, { child: child2, $$slots: { child: true } });
                    $$renderer5.push("<!--]-->");
                  } else {
                    $$renderer5.push("<!--[!-->");
                    $$renderer5.push("<!--]-->");
                  }
                }
                $$renderer5.push(`</div>`);
                $.pop_element();
              };
              $.prevent_snippet_stringification(child);
              if (Bits.Header) {
                $$renderer4.push("<!--[-->");
                Bits.Header($$renderer4, { class: styles.header(), child, $$slots: { child: true } });
                $$renderer4.push("<!--]-->");
              } else {
                $$renderer4.push("<!--[!-->");
                $$renderer4.push("<!--]-->");
              }
            }
            $$renderer4.push(` <div${$.attr_class($.clsx(styles.months()))}>`);
            $.push_element($$renderer4, "div", 146, 4);
            $$renderer4.push(`<!--[-->`);
            const each_array = $.ensure_array_like(months);
            for (let $$index_3 = 0, $$length = each_array.length; $$index_3 < $$length; $$index_3++) {
              let month = each_array[$$index_3];
              if (Bits.Grid) {
                $$renderer4.push("<!--[-->");
                Bits.Grid($$renderer4, {
                  class: styles.grid(),
                  children: $.prevent_snippet_stringification(($$renderer5) => {
                    if (Bits.GridHead) {
                      $$renderer5.push("<!--[-->");
                      Bits.GridHead($$renderer5, {
                        class: styles.gridHead(),
                        children: $.prevent_snippet_stringification(($$renderer6) => {
                          if (Bits.GridRow) {
                            $$renderer6.push("<!--[-->");
                            Bits.GridRow($$renderer6, {
                              class: styles.gridRow(),
                              children: $.prevent_snippet_stringification(($$renderer7) => {
                                $$renderer7.push(`<!--[-->`);
                                const each_array_1 = $.ensure_array_like(weekdays);
                                for (let index = 0, $$length2 = each_array_1.length; index < $$length2; index++) {
                                  let weekday = each_array_1[index];
                                  if (Bits.HeadCell) {
                                    $$renderer7.push("<!--[-->");
                                    Bits.HeadCell($$renderer7, {
                                      class: styles.headCell(),
                                      children: $.prevent_snippet_stringification(($$renderer8) => {
                                        $$renderer8.push(`<!---->${$.escape(weekday)}`);
                                      }),
                                      $$slots: { default: true }
                                    });
                                    $$renderer7.push("<!--]-->");
                                  } else {
                                    $$renderer7.push("<!--[!-->");
                                    $$renderer7.push("<!--]-->");
                                  }
                                }
                                $$renderer7.push(`<!--]-->`);
                              }),
                              $$slots: { default: true }
                            });
                            $$renderer6.push("<!--]-->");
                          } else {
                            $$renderer6.push("<!--[!-->");
                            $$renderer6.push("<!--]-->");
                          }
                        }),
                        $$slots: { default: true }
                      });
                      $$renderer5.push("<!--]-->");
                    } else {
                      $$renderer5.push("<!--[!-->");
                      $$renderer5.push("<!--]-->");
                    }
                    $$renderer5.push(` `);
                    if (Bits.GridBody) {
                      $$renderer5.push("<!--[-->");
                      Bits.GridBody($$renderer5, {
                        children: $.prevent_snippet_stringification(($$renderer6) => {
                          $$renderer6.push(`<!--[-->`);
                          const each_array_2 = $.ensure_array_like(month.weeks);
                          for (let weekIndex = 0, $$length2 = each_array_2.length; weekIndex < $$length2; weekIndex++) {
                            let weekDates = each_array_2[weekIndex];
                            if (Bits.GridRow) {
                              $$renderer6.push("<!--[-->");
                              Bits.GridRow($$renderer6, {
                                class: styles.gridRow(),
                                children: $.prevent_snippet_stringification(($$renderer7) => {
                                  $$renderer7.push(`<!--[-->`);
                                  const each_array_3 = $.ensure_array_like(weekDates);
                                  for (let $$index_1 = 0, $$length3 = each_array_3.length; $$index_1 < $$length3; $$index_1++) {
                                    let date = each_array_3[$$index_1];
                                    if (Bits.Cell) {
                                      $$renderer7.push("<!--[-->");
                                      Bits.Cell($$renderer7, {
                                        date,
                                        month: month.value,
                                        class: styles.cell(),
                                        children: $.prevent_snippet_stringification(($$renderer8) => {
                                          if (Bits.Day) {
                                            $$renderer8.push("<!--[-->");
                                            Bits.Day($$renderer8, {
                                              onkeydown: (event) => weekEdge(event, date),
                                              class: quietControl({ ink: "inherit", class: styles.day({ class: dayClass }) })
                                            });
                                            $$renderer8.push("<!--]-->");
                                          } else {
                                            $$renderer8.push("<!--[!-->");
                                            $$renderer8.push("<!--]-->");
                                          }
                                        }),
                                        $$slots: { default: true }
                                      });
                                      $$renderer7.push("<!--]-->");
                                    } else {
                                      $$renderer7.push("<!--[!-->");
                                      $$renderer7.push("<!--]-->");
                                    }
                                  }
                                  $$renderer7.push(`<!--]-->`);
                                }),
                                $$slots: { default: true }
                              });
                              $$renderer6.push("<!--]-->");
                            } else {
                              $$renderer6.push("<!--[!-->");
                              $$renderer6.push("<!--]-->");
                            }
                          }
                          $$renderer6.push(`<!--]-->`);
                        }),
                        $$slots: { default: true }
                      });
                      $$renderer5.push("<!--]-->");
                    } else {
                      $$renderer5.push("<!--[!-->");
                      $$renderer5.push("<!--]-->");
                    }
                  }),
                  $$slots: { default: true }
                });
                $$renderer4.push("<!--]-->");
              } else {
                $$renderer4.push("<!--[!-->");
                $$renderer4.push("<!--]-->");
              }
            }
            $$renderer4.push(`<!--]--></div>`);
            $.pop_element();
          };
          $.prevent_snippet_stringification(children);
          if (Bits.Root) {
            $$renderer3.push("<!--[-->");
            Bits.Root($$renderer3, $.spread_props([
              rest,
              {
                dir: rest.dir ?? calendarDirection(rest.locale ?? "en"),
                locale: calendarLocale(rest.locale ?? "en", placeholder ?? value?.start),
                calendarLabel: label,
                weekdayFormat,
                fixedWeeks,
                excludeDisabled,
                onValueChange: onvaluechange,
                onPlaceholderChange: onplaceholderchange,
                onStartValueChange: onstartvaluechange,
                onEndValueChange: onendvaluechange,
                "data-range-calendar": true,
                class: styles.root({ class: className }),
                get value() {
                  return value;
                },
                set value($$value) {
                  value = $$value;
                  $$settled = false;
                },
                get placeholder() {
                  return placeholder;
                },
                set placeholder($$value) {
                  placeholder = $$value;
                  $$settled = false;
                },
                children,
                $$slots: { default: true }
              }
            ]));
            $$renderer3.push("<!--]-->");
          } else {
            $$renderer3.push("<!--[!-->");
            $$renderer3.push("<!--]-->");
          }
        }
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { value, placeholder });
    },
    RangeCalendar
  );
}
RangeCalendar.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var RangeCalendar_default = RangeCalendar;
export {
  RangeCalendar_default as default
};
