import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { scheduleOverlays, clippedWindow, markerPaint } from "../core/schedule-overlays.js";
import { quietControl } from "@reddb-io/design-system/base";
import { visualizationControls } from "../visualization-controls.variants.js";
import Frame from "./VisualizationFrame.svelte-component.js";
import Canvas from "./ChartCanvas.svelte-component.js";
import Mark from "./VisualizationMark.svelte-component.js";
import { intervalRows, intervalDomain } from "../intervals.js";
import {
  edge,
  ink,
  mutedInk,
  seriesColor,
  tint,
  project,
  ticks,
  number,
  short
} from "../visualization.js";
var root = $.from_svg(`<rect fill="var(--reddb-color-muted)" stroke-dasharray="3 3"><title> </title></rect>`);
var root_1 = $.from_svg(`<line></line><text text-anchor="middle" class="font-mono text-xs"> </text>`, 1);
var root_2 = $.from_svg(`<path fill="none" stroke-dasharray="3 3"></path>`);
var root_3 = $.from_svg(`<rect></rect>`);
var root_4 = $.from_svg(`<text class="font-mono text-xs"> </text>`);
var root_5 = $.from_svg(`<text class="text-xs font-medium">!</text>`);
var root_6 = $.from_svg(`<rect></rect><!><!><!>`, 1);
var root_7 = $.from_svg(`<text class="text-xs"> </text><!>`, 1);
var root_8 = $.from_svg(`<line></line><!><!>`, 1);
var root_9 = $.from_svg(`<g class="pointer-events-none"><line stroke-dasharray="4 3"></line><text class="text-xs"> </text><title> </title></g>`);
var root_10 = $.from_svg(`<!><!><!><!>`, 1);
var root_11 = $.from_html(`<li> </li>`);
var root_12 = $.from_html(`<ul class="m-0 mt-[var(--reddb-spatial-gap-sm)] flex list-none flex-wrap gap-[var(--reddb-spatial-gap-md)] p-0 text-caption text-ink-muted"><!> <!></ul>`);
var root_13 = $.from_html(`<label>Position <input type="range" min="0" max="1" step="0.01"/></label>`);
var root_14 = $.from_html(`<button type="button"> </button>`);
var root_15 = $.from_html(`<p class="text-ink-muted"> </p>`);
var root_16 = $.from_html(`<dt class="text-ink-muted"> </dt><dd class="m-0 break-all"> </dd>`, 1);
var root_17 = $.from_html(`<dl class="grid grid-cols-[auto_1fr] gap-x-[var(--reddb-spatial-gap-lg)] gap-y-[var(--reddb-spatial-gap-sm)] font-mono"></dl>`);
var root_18 = $.from_html(`<a>Open details</a>`);
var root_19 = $.from_html(`<section class="mt-[var(--reddb-spatial-gap-md)] border-t border-muted pt-[var(--reddb-spatial-inset-md)] text-xs"><p class="m-0 font-medium"> </p> <!> <!> <!></section>`);
var root_20 = $.from_html(`<div><label>Zoom <input type="range" min="1" max="16" step="1"/><span class="font-mono"> </span></label> <!> <!></div> <!>`, 1);
var root_21 = $.from_html(`<!> <!> <!>`, 1);
function IntervalPlot($$anchor, $$props) {
  $.push($$props, true);
  const controls = visualizationControls();
  let selected = $.prop($$props, "selected", 15, ""), interactive = $.prop($$props, "interactive", 3, true), className = $.prop($$props, "class", 3, ""), formatTime = $.prop($$props, "formatTime", 3, number), formatDuration = $.prop($$props, "formatDuration", 3, number), collapsed = $.prop($$props, "collapsed", 31, () => $.proxy([])), markers = $.prop($$props, "markers", 19, () => []), windows = $.prop($$props, "windows", 19, () => []), showDetails = $.prop($$props, "showDetails", 3, true);
  let zoom = $.state(1);
  let offset = $.state(0);
  const overlays = $.derived(() => scheduleOverlays(markers(), windows(), $$props.data.map((item) => item.id)));
  const visible = $.derived(() => intervalRows($$props.data, collapsed()));
  const full = $.derived(() => intervalDomain($$props.data, $$props.timeDomain));
  const view = $.derived(() => [
    $.get(full)[0] + ($.get(full)[1] - $.get(full)[0]) * (1 - 1 / $.get(zoom)) * $.get(offset),
    $.get(full)[0] + ($.get(full)[1] - $.get(full)[0]) * (1 - 1 / $.get(zoom)) * $.get(offset) + ($.get(full)[1] - $.get(full)[0]) / $.get(zoom)
  ]);
  const rows = $.derived(() => $.get(visible).map((d) => ({
    ...d,
    value: formatDuration()(d.end - d.start),
    description: `${formatTime()(d.start)} \u2192 ${formatTime()(d.end)} \xB7 ${d.tone ?? "neutral"}`
  })));
  const active = $.derived(() => $$props.data.find((d) => d.id === selected()));
  const parents = $.derived(() => $$props.data.filter((d) => $$props.data.some((c) => c.parentId === d.id)));
  function select(id) {
    selected(id);
    $$props.onselectedchange?.(id);
  }
  function toggle(id) {
    collapsed(collapsed().includes(id) ? collapsed().filter((x) => x !== id) : [...collapsed(), id]);
    $$props.oncollapsedchange?.(collapsed());
  }
  var fragment = root_21();
  var node = $.first_child(fragment);
  {
    const children = ($$anchor2, $$arg0) => {
      let w = () => ($$arg0?.()).width;
      let h = () => ($$arg0?.()).height;
      let unit = () => ($$arg0?.()).unit;
      const left = $.derived(() => Math.min(w() * 0.38, Math.max(128, ...$.get(visible).map((d) => Math.min(28, d.label.length + d.depth * 2) * 7 + 24))));
      const rowHeight = $.derived(() => Math.max(unit() * 0.8125, Math.min(unit() * 1.125, (h() - 42) / Math.max(1, $.get(visible).length))));
      const actualHeight = $.derived(() => Math.max(h(), 42 + $.get(visible).length * $.get(rowHeight)));
      Canvas($$anchor2, {
        get width() {
          return w();
        },
        get height() {
          return $.get(actualHeight);
        },
        get label() {
          return $$props.label;
        },
        children: ($$anchor3, $$slotProps) => {
          var fragment_2 = root_10();
          var node_1 = $.first_child(fragment_2);
          $.each(node_1, 17, () => $.get(overlays).windows, (window) => window.id, ($$anchor4, window) => {
            const range = $.derived(() => clippedWindow($.get(window).start, $.get(window).end, $.get(view)));
            const row = $.derived(() => $.get(window).intervalId === void 0 ? -1 : $.get(visible).findIndex((item) => item.id === $.get(window).intervalId));
            var fragment_3 = $.comment();
            var node_2 = $.first_child(fragment_3);
            {
              var consequent = ($$anchor5) => {
                const wx = $.derived(() => project($.get(range)[0], $.get(view), $.get(left), w() - 12));
                const ww = $.derived(() => project($.get(range)[1], $.get(view), $.get(left), w() - 12) - $.get(wx));
                var rect = root();
                var title = $.child(rect);
                var text = $.only_child(title);
                $.reset(rect);
                $.template_effect(
                  ($02, $1) => {
                    $.set_attribute(rect, "data-schedule-window", $.get(window).id);
                    $.set_attribute(rect, "x", $.get(wx));
                    $.set_attribute(rect, "y", $.get(row) < 0 ? 28 : 32 + $.get(row) * $.get(rowHeight));
                    $.set_attribute(rect, "width", $.get(ww));
                    $.set_attribute(rect, "height", $.get(row) < 0 ? $.get(actualHeight) - 28 : $.get(rowHeight));
                    $.set_attribute(rect, "stroke", edge);
                    $.set_text(text, `${$.get(window).label ?? ""}: ${$02 ?? ""} \u2192 ${$1 ?? ""}`);
                  },
                  [
                    () => formatTime()($.get(window).start),
                    () => formatTime()($.get(window).end)
                  ]
                );
                $.append($$anchor5, rect);
              };
              $.if(node_2, ($$render) => {
                if ($.get(range) && ($.get(window).intervalId === void 0 || $.get(row) >= 0)) $$render(consequent);
              });
            }
            $.append($$anchor4, fragment_3);
          });
          var node_3 = $.sibling(node_1);
          $.each(node_3, 17, () => ticks($.get(view)), $.index, ($$anchor4, tick) => {
            const x = $.derived(() => project($.get(tick), $.get(view), $.get(left), w() - 12));
            var fragment_4 = root_1();
            var line = $.first_child(fragment_4);
            $.set_attribute(line, "y1", 28);
            var text_1 = $.sibling(line);
            $.set_attribute(text_1, "y", 16);
            var text_2 = $.only_child(text_1, true);
            $.template_effect(
              ($02) => {
                $.set_attribute(line, "x1", $.get(x));
                $.set_attribute(line, "x2", $.get(x));
                $.set_attribute(line, "y2", $.get(actualHeight));
                $.set_attribute(line, "stroke", edge);
                $.set_attribute(text_1, "x", $.get(x));
                $.set_attribute(text_1, "fill", mutedInk);
                $.set_text(text_2, $02);
              },
              [
                () => formatTime()($$props.kind === "TraceWaterfall" ? $.get(tick) - $.get(full)[0] : $.get(tick))
              ]
            );
            $.append($$anchor4, fragment_4);
          });
          var node_4 = $.sibling(node_3);
          $.each(node_4, 19, () => $.get(visible), (item) => item.id, ($$anchor4, item, i) => {
            const y = $.derived(() => 36 + $.get(i) * $.get(rowHeight));
            const x = $.derived(() => project($.get(item).start, $.get(view), $.get(left), w() - 12));
            const end = $.derived(() => project($.get(item).end, $.get(view), $.get(left), w() - 12));
            const color = $.derived(() => $.get(item).tone && $.get(item).tone !== "neutral" ? `var(--reddb-color-feedback-${$.get(item).tone}-foreground)` : seriesColor($.get(item).series, $.get(item).color));
            var fragment_5 = root_8();
            var line_1 = $.first_child(fragment_5);
            $.set_attribute(line_1, "x1", 0);
            var node_5 = $.sibling(line_1);
            {
              var consequent_3 = ($$anchor5) => {
                var fragment_6 = $.comment();
                var node_6 = $.first_child(fragment_6);
                $.each(node_6, 17, () => $.get(item).dependencies ?? [], $.index, ($$anchor6, dep) => {
                  const source = $.derived(() => $.get(visible).find((d) => d.id === $.get(dep)));
                  const si = $.derived(() => $.get(visible).findIndex((d) => d.id === $.get(dep)));
                  var fragment_7 = $.comment();
                  var node_7 = $.first_child(fragment_7);
                  {
                    var consequent_2 = ($$anchor7) => {
                      const dx = $.derived(() => project($.get(source).end, $.get(view), $.get(left), w() - 12));
                      var fragment_8 = $.comment();
                      var node_8 = $.first_child(fragment_8);
                      {
                        var consequent_1 = ($$anchor8) => {
                          var path = root_2();
                          $.template_effect(
                            ($02) => {
                              $.set_attribute(path, "d", $02);
                              $.set_attribute(path, "stroke", mutedInk);
                            },
                            [
                              () => `M${$.get(dx)},${36 + $.get(si) * $.get(rowHeight) + 8} H${Math.min(w() - 8, $.get(dx) + 8)} V${$.get(y) + 8} H${$.get(x)}`
                            ]
                          );
                          $.append($$anchor8, path);
                        };
                        $.if(node_8, ($$render) => {
                          if ($.get(dx) >= $.get(left) && $.get(dx) <= w() - 12 && $.get(x) >= $.get(left) && $.get(x) <= w() - 12) $$render(consequent_1);
                        });
                      }
                      $.append($$anchor7, fragment_8);
                    };
                    $.if(node_7, ($$render) => {
                      if ($.get(source)) $$render(consequent_2);
                    });
                  }
                  $.append($$anchor6, fragment_7);
                });
                $.append($$anchor5, fragment_6);
              };
              $.if(node_5, ($$render) => {
                if ($$props.kind === "Gantt") $$render(consequent_3);
              });
            }
            var node_9 = $.sibling(node_5);
            {
              let $02 = $.derived(() => `${$.get(item).label}: ${formatDuration()($.get(item).end - $.get(item).start)} \xB7 ${$.get(item).tone ?? "neutral"}`);
              let $1 = $.derived(() => interactive() ? select : void 0);
              Mark(node_9, {
                get id() {
                  return $.get(item).id;
                },
                get label() {
                  return $.get($02);
                },
                get selected() {
                  return selected();
                },
                get onselect() {
                  return $.get($1);
                },
                children: ($$anchor5, $$slotProps2) => {
                  var fragment_9 = root_7();
                  var text_3 = $.first_child(fragment_9);
                  var text_4 = $.only_child(text_3, true);
                  var node_10 = $.sibling(text_3);
                  {
                    var consequent_7 = ($$anchor6) => {
                      const startX = $.derived(() => Math.max($.get(left), $.get(x)));
                      const bw = $.derived(() => Math.max(2, Math.min(w() - 12, $.get(end)) - $.get(startX)));
                      var fragment_10 = root_6();
                      var rect_1 = $.first_child(fragment_10);
                      $.set_attribute(rect_1, "height", 18);
                      $.set_attribute(rect_1, "rx", 3);
                      var node_11 = $.sibling(rect_1);
                      {
                        var consequent_4 = ($$anchor7) => {
                          var rect_2 = root_3();
                          $.set_attribute(rect_2, "height", 4);
                          $.template_effect(() => {
                            $.set_attribute(rect_2, "x", $.get(startX));
                            $.set_attribute(rect_2, "y", $.get(y) + 14);
                            $.set_attribute(rect_2, "width", $.get(bw) * $.get(item).progress);
                            $.set_attribute(rect_2, "fill", $.get(color));
                          });
                          $.append($$anchor7, rect_2);
                        };
                        $.if(node_11, ($$render) => {
                          if ($.get(item).progress !== void 0) $$render(consequent_4);
                        });
                      }
                      var node_12 = $.sibling(node_11);
                      {
                        var consequent_5 = ($$anchor7) => {
                          var text_5 = root_4();
                          var text_6 = $.only_child(text_5, true);
                          $.template_effect(
                            ($03) => {
                              $.set_attribute(text_5, "x", $.get(startX) + 6);
                              $.set_attribute(text_5, "y", $.get(y) + 12);
                              $.set_attribute(text_5, "fill", ink);
                              $.set_text(text_6, $03);
                            },
                            [() => formatDuration()($.get(item).end - $.get(item).start)]
                          );
                          $.append($$anchor7, text_5);
                        };
                        $.if(node_12, ($$render) => {
                          if ($.get(bw) > 76) $$render(consequent_5);
                        });
                      }
                      var node_13 = $.sibling(node_12);
                      {
                        var consequent_6 = ($$anchor7) => {
                          var text_7 = root_5();
                          $.template_effect(
                            ($03) => {
                              $.set_attribute(text_7, "x", $03);
                              $.set_attribute(text_7, "y", $.get(y) + 12);
                              $.set_attribute(text_7, "fill", $.get(color));
                            },
                            [() => Math.min(w() - 22, $.get(startX) + $.get(bw) - 10)]
                          );
                          $.append($$anchor7, text_7);
                        };
                        $.if(node_13, ($$render) => {
                          if ($.get(item).tone === "danger") $$render(consequent_6);
                        });
                      }
                      $.template_effect(
                        ($03) => {
                          $.set_attribute(rect_1, "x", $.get(startX));
                          $.set_attribute(rect_1, "y", $.get(y));
                          $.set_attribute(rect_1, "width", $.get(bw));
                          $.set_attribute(rect_1, "fill", $03);
                          $.set_attribute(rect_1, "stroke", $.get(color));
                          $.set_attribute(rect_1, "stroke-width", selected() === $.get(item).id ? 2 : 1);
                        },
                        [
                          () => tint($.get(color), selected() === $.get(item).id ? 40 : 18)
                        ]
                      );
                      $.append($$anchor6, fragment_10);
                    };
                    $.if(node_10, ($$render) => {
                      if ($.get(end) >= $.get(left) && $.get(x) <= w() - 12) $$render(consequent_7);
                    });
                  }
                  $.template_effect(
                    ($03) => {
                      $.set_attribute(text_3, "x", $.get(item).depth * 12 + 4);
                      $.set_attribute(text_3, "y", $.get(y) + 12);
                      $.set_attribute(text_3, "fill", ink);
                      $.set_text(text_4, $03);
                    },
                    [
                      () => short($.get(item).label, Math.max(6, Math.floor(($.get(left) - $.get(item).depth * 12 - 16) / 7)))
                    ]
                  );
                  $.append($$anchor5, fragment_9);
                },
                $$slots: { default: true }
              });
            }
            $.template_effect(() => {
              $.set_attribute(line_1, "x2", w());
              $.set_attribute(line_1, "y1", $.get(y) + $.get(rowHeight) - 4);
              $.set_attribute(line_1, "y2", $.get(y) + $.get(rowHeight) - 4);
              $.set_attribute(line_1, "stroke", edge);
            });
            $.append($$anchor4, fragment_5);
          });
          var node_14 = $.sibling(node_4);
          $.each(node_14, 17, () => $.get(overlays).markers.filter((marker) => marker.time >= $.get(view)[0] && marker.time <= $.get(view)[1]), (marker) => marker.id, ($$anchor4, marker) => {
            const mx = $.derived(() => project($.get(marker).time, $.get(view), $.get(left), w() - 12));
            var g = root_9();
            var line_2 = $.child(g);
            $.set_attribute(line_2, "y1", 28);
            $.set_attribute(line_2, "stroke-width", 2);
            var text_8 = $.sibling(line_2);
            $.set_attribute(text_8, "y", 30);
            var text_9 = $.only_child(text_8, true);
            var title_1 = $.sibling(text_8);
            var text_10 = $.only_child(title_1);
            $.reset(g);
            $.template_effect(
              ($02, $1, $2) => {
                $.set_attribute(g, "data-schedule-marker", $.get(marker).id);
                $.set_attribute(line_2, "x1", $.get(mx));
                $.set_attribute(line_2, "x2", $.get(mx));
                $.set_attribute(line_2, "y2", $.get(actualHeight));
                $.set_attribute(line_2, "stroke", $02);
                $.set_attribute(text_8, "x", $.get(mx));
                $.set_attribute(text_8, "text-anchor", $.get(mx) > ($.get(left) + w()) / 2 ? "end" : "start");
                $.set_attribute(text_8, "fill", $1);
                $.set_text(text_9, $.get(marker).label);
                $.set_text(text_10, `${$.get(marker).label ?? ""}: ${$2 ?? ""}`);
              },
              [
                () => markerPaint($.get(marker).tone),
                () => markerPaint($.get(marker).tone),
                () => formatTime()($.get(marker).time)
              ]
            );
            $.append($$anchor4, g);
          });
          $.append($$anchor3, fragment_2);
        },
        $$slots: { default: true }
      });
    };
    let $0 = $.derived(() => interactive() ? select : void 0);
    Frame(node, {
      get kind() {
        return $$props.kind;
      },
      get label() {
        return $$props.label;
      },
      get description() {
        return $$props.description;
      },
      get width() {
        return $$props.width;
      },
      get height() {
        return $$props.height;
      },
      get size() {
        return $$props.size;
      },
      get selected() {
        return selected();
      },
      get detailHref() {
        return $$props.detailHref;
      },
      get rows() {
        return $.get(rows);
      },
      get onselect() {
        return $.get($0);
      },
      get class() {
        return className();
      },
      children,
      $$slots: { default: true }
    });
  }
  var node_15 = $.sibling(node, 2);
  {
    var consequent_8 = ($$anchor2) => {
      var ul = root_12();
      var node_16 = $.child(ul);
      $.each(node_16, 17, () => $.get(overlays).markers, (marker) => marker.id, ($$anchor3, marker) => {
        var li = root_11();
        var text_11 = $.only_child(li);
        $.template_effect(($0) => $.set_text(text_11, `${$.get(marker).label ?? ""}: ${$0 ?? ""}`), [() => formatTime()($.get(marker).time)]);
        $.append($$anchor3, li);
      });
      var node_17 = $.sibling(node_16, 2);
      $.each(node_17, 17, () => $.get(overlays).windows, (window) => window.id, ($$anchor3, window) => {
        var li_1 = root_11();
        var text_12 = $.only_child(li_1);
        $.template_effect(($0, $1) => $.set_text(text_12, `${$.get(window).label ?? ""}: ${$0 ?? ""} \u2192 ${$1 ?? ""}`), [
          () => formatTime()($.get(window).start),
          () => formatTime()($.get(window).end)
        ]);
        $.append($$anchor3, li_1);
      });
      $.reset(ul);
      $.template_effect(() => $.set_attribute(ul, "aria-label", `${$$props.label} schedule references`));
      $.append($$anchor2, ul);
    };
    $.if(node_15, ($$render) => {
      if ($.get(overlays).markers.length || $.get(overlays).windows.length) $$render(consequent_8);
    });
  }
  var node_18 = $.sibling(node_15, 2);
  {
    var consequent_14 = ($$anchor2) => {
      var fragment_11 = root_20();
      var div = $.first_child(fragment_11);
      var label_1 = $.child(div);
      var input = $.sibling($.child(label_1));
      $.remove_input_defaults(input);
      var span = $.sibling(input);
      var text_13 = $.only_child(span);
      $.reset(label_1);
      var node_19 = $.sibling(label_1, 2);
      {
        var consequent_9 = ($$anchor3) => {
          var label_2 = root_13();
          var input_1 = $.sibling($.child(label_2));
          $.remove_input_defaults(input_1);
          $.reset(label_2);
          $.template_effect(
            ($0, $1) => {
              $.set_class(label_2, 1, $0);
              $.set_attribute(input_1, "aria-label", `${$$props.label} position`);
              $.set_class(input_1, 1, $1);
            },
            [
              () => $.clsx(controls.field()),
              () => $.clsx(controls.range())
            ]
          );
          $.bind_value(input_1, () => $.get(offset), ($$value) => $.set(offset, $$value));
          $.append($$anchor3, label_2);
        };
        $.if(node_19, ($$render) => {
          if ($.get(zoom) > 1) $$render(consequent_9);
        });
      }
      var node_20 = $.sibling(node_19, 2);
      $.each(node_20, 17, () => $.get(parents), $.index, ($$anchor3, parent) => {
        var button = root_14();
        var text_14 = $.only_child(button);
        $.template_effect(
          ($0, $1, $2) => {
            $.set_attribute(button, "aria-expanded", $0);
            $.set_class(button, 1, $1);
            $.set_text(text_14, `${$2 ?? ""} ${$.get(parent).label ?? ""}`);
          },
          [
            () => !collapsed().includes($.get(parent).id),
            () => $.clsx(quietControl({
              class: controls.action({
                class: "cursor-pointer underline focus-visible:outline-2 focus-visible:outline-focus"
              })
            })),
            () => collapsed().includes($.get(parent).id) ? "Expand" : "Collapse"
          ]
        );
        $.delegated("click", button, () => toggle($.get(parent).id));
        $.append($$anchor3, button);
      });
      $.reset(div);
      var node_21 = $.sibling(div, 2);
      {
        var consequent_13 = ($$anchor3) => {
          var section = root_19();
          var p = $.child(section);
          var text_15 = $.only_child(p);
          var node_22 = $.sibling(p, 2);
          {
            var consequent_10 = ($$anchor4) => {
              var p_1 = root_15();
              var text_16 = $.only_child(p_1, true);
              $.template_effect(() => $.set_text(text_16, $.get(active).description));
              $.append($$anchor4, p_1);
            };
            $.if(node_22, ($$render) => {
              if ($.get(active).description) $$render(consequent_10);
            });
          }
          var node_23 = $.sibling(node_22, 2);
          {
            var consequent_11 = ($$anchor4) => {
              var dl = root_17();
              $.each(dl, 21, () => Object.entries($.get(active).attributes), $.index, ($$anchor5, $$item) => {
                var $$array = $.derived(() => $.to_array($.get($$item), 2));
                let key = () => $.get($$array)[0];
                let value = () => $.get($$array)[1];
                var fragment_12 = root_16();
                var dt = $.first_child(fragment_12);
                var text_17 = $.only_child(dt, true);
                var dd = $.sibling(dt);
                var text_18 = $.only_child(dd, true);
                $.template_effect(() => {
                  $.set_text(text_17, key());
                  $.set_text(text_18, value());
                });
                $.append($$anchor5, fragment_12);
              });
              $.reset(dl);
              $.append($$anchor4, dl);
            };
            $.if(node_23, ($$render) => {
              if ($.get(active).attributes) $$render(consequent_11);
            });
          }
          var node_24 = $.sibling(node_23, 2);
          {
            var consequent_12 = ($$anchor4) => {
              var a = root_18();
              $.template_effect(
                ($0) => {
                  $.set_attribute(a, "href", $.get(active).href);
                  $.set_class(a, 1, $0);
                },
                [
                  () => $.clsx(quietControl({
                    class: "underline focus-visible:outline-2 focus-visible:outline-focus"
                  }))
                ]
              );
              $.append($$anchor4, a);
            };
            $.if(node_24, ($$render) => {
              if ($.get(active).href) $$render(consequent_12);
            });
          }
          $.reset(section);
          $.template_effect(
            ($0) => {
              $.set_attribute(section, "aria-label", `${$.get(active).label} details`);
              $.set_text(text_15, `${$.get(active).label ?? ""} \xB7 ${$0 ?? ""} \xB7 ${$.get(active).tone ?? "neutral" ?? ""}`);
            },
            [
              () => formatDuration()($.get(active).end - $.get(active).start)
            ]
          );
          $.append($$anchor3, section);
        };
        $.if(node_21, ($$render) => {
          if ($.get(active) && showDetails()) $$render(consequent_13);
        });
      }
      $.template_effect(
        ($0, $1, $2) => {
          $.set_class(div, 1, $0);
          $.set_class(label_1, 1, $1);
          $.set_attribute(input, "aria-label", `${$$props.label} zoom`);
          $.set_class(input, 1, $2);
          $.set_text(text_13, `${$.get(zoom) ?? ""}\xD7`);
        },
        [
          () => $.clsx(controls.root()),
          () => $.clsx(controls.field()),
          () => $.clsx(controls.range())
        ]
      );
      $.bind_value(input, () => $.get(zoom), ($$value) => $.set(zoom, $$value));
      $.append($$anchor2, fragment_11);
    };
    $.if(node_18, ($$render) => {
      if (interactive()) $$render(consequent_14);
    });
  }
  $.append($$anchor, fragment);
  $.pop();
}
$.delegate(["click"]);
export {
  IntervalPlot as default
};
