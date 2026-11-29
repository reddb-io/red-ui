import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Badge, Button, DescriptionList, Input, Tabs } from "@reddb-io/design-system/base";
import { ListRow, Toolbar } from "@reddb-io/design-system/app";
import {
  filterDeveloperRequests,
  formatRequestDuration,
  formatRequestDetails,
  developerRequestStatusTone
} from "./developer-panel.js";
import { developerPanelClasses as styles } from "./developer-panel.variants.js";
var root = $.from_html(`<p> </p>`);
var root_1 = $.from_html(`<span> </span>`);
var root_2 = $.from_html(`<span class="flex items-center gap-[var(--reddb-spatial-gap-sm)]"><!><!></span>`);
var root_3 = $.from_html(`<span class="flex min-w-0 items-center gap-[var(--reddb-spatial-gap-sm)]"><span class="shrink-0"> </span><span class="min-w-0 truncate"> </span></span>`);
var root_4 = $.from_html(`<!><span> </span>`, 1);
var root_5 = $.from_html(`<div><!></div>`);
var root_6 = $.from_html(`<div data-developer-request-summary=""><span> </span><span> </span><!><span> </span><!></div>`);
var root_7 = $.from_html(`<!> <span class="sr-only" role="status"> </span>`, 1);
var root_8 = $.from_html(`<p>Select a request to inspect it.</p>`);
var root_9 = $.from_html(`<p>Not available.</p>`);
var root_10 = $.from_html(`<div><div><p class="font-medium">Response headers</p><!></div> <div><p class="font-medium">Request headers</p><!></div></div>`);
var root_11 = $.from_html(`<tr><th scope="row"> </th><td> </td><td> </td></tr>`);
var root_12 = $.from_html(`<table><caption class="sr-only">Measured phases</caption><thead><tr><th>Phase</th><th>Start</th><th>Duration</th></tr></thead><tbody></tbody></table>`);
var root_13 = $.from_html(`<p>Timing phases not available.</p>`);
var root_14 = $.from_html(`<div><p class="font-medium">Connection</p><!></div>`);
var root_15 = $.from_html(`<div><p> </p> <!> <!></div>`);
var root_16 = $.from_html(`<pre> </pre>`);
var root_17 = $.from_html(`<div><p> </p> <!> <div><p class="font-medium">Headers</p><!></div> <div><p class="font-medium">Body</p><!></div></div>`);
var root_18 = $.from_html(`<div><div role="region" aria-label="Requests" tabindex="0"><div><!><!></div> <div role="region" aria-label="Request list" tabindex="0"><!> <!></div></div> <div role="region" aria-label="Request details" tabindex="0"><!> <!></div></div>`);
function DeveloperRequestInspector($$anchor, $$props) {
  $.push($$props, true);
  let filter = $.state("");
  let selected = $.state(null);
  let copyMessage = $.state("");
  let tab = $.state("request");
  const tabItems = $.derived(() => [
    { value: "request", label: "Request" },
    { value: "response", label: "Response" },
    { value: "headers", label: "Headers" },
    { value: "timing", label: "Timing" },
    ...$$props.children ? [{ value: "tools", label: "Tools" }] : []
  ]);
  const filtered = $.derived(() => filterDeveloperRequests([...$$props.requests].reverse(), $.get(filter)));
  const active = $.derived(() => $.get(filtered).find((item) => item.id === $.get(selected)) ?? $.get(filtered)[0]);
  $.user_effect(() => {
    void $.get(active)?.id;
    void $.get(tab);
    $.set(copyMessage, "");
  });
  $.user_effect(() => {
    if (!$$props.children && $.get(tab) === "tools") $.set(tab, "request");
  });
  function selectTab(value) {
    if (value === "request" || value === "response" || value === "headers" || value === "timing" || value === "tools") $.set(tab, value, true);
  }
  async function copyDetails() {
    if (!$.get(active) || $.get(tab) === "tools") return;
    try {
      await navigator.clipboard.writeText(formatRequestDetails($.get(active), $.get(tab)));
      $.set(copyMessage, "Copied.");
    } catch {
      $.set(copyMessage, "Copy failed.");
    }
  }
  var div = root_18();
  var div_1 = $.child(div);
  var div_2 = $.child(div_1);
  var node = $.child(div_2);
  Input(node, {
    controlSize: "sm",
    type: "search",
    "aria-label": "Filter requests",
    placeholder: "Filter requests",
    get value() {
      return $.get(filter);
    },
    set value($$value) {
      $.set(filter, $$value, true);
    }
  });
  var node_1 = $.sibling(node);
  {
    var consequent = ($$anchor2) => {
      Button($$anchor2, {
        variant: "ghost",
        size: "sm",
        class: "shrink-0 whitespace-nowrap",
        "aria-label": "Clear requests",
        onclick: () => $$props.onrequestschange?.([]),
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text = $.text("Clear");
          $.append($$anchor3, text);
        },
        $$slots: { default: true }
      });
    };
    $.if(node_1, ($$render) => {
      if ($$props.onrequestschange) $$render(consequent);
    });
  }
  $.reset(div_2);
  var div_3 = $.sibling(div_2, 2);
  var node_2 = $.child(div_3);
  {
    var consequent_1 = ($$anchor2) => {
      var p = root();
      var text_1 = $.only_child(p, true);
      $.template_effect(() => {
        $.set_class(p, 1, `${styles.detail} ${styles.muted}`);
        $.set_text(text_1, $$props.requests.length ? "No requests match the filter." : "No requests recorded.");
      });
      $.append($$anchor2, p);
    };
    $.if(node_2, ($$render) => {
      if ($.get(filtered).length === 0) $$render(consequent_1);
    });
  }
  var node_3 = $.sibling(node_2, 2);
  $.each(node_3, 17, () => $.get(filtered), (item) => item.id, ($$anchor2, item) => {
    {
      const leading = ($$anchor3) => {
        var span = root_2();
        var node_4 = $.child(span);
        {
          var consequent_2 = ($$anchor4) => {
            var span_1 = root_1();
            var text_2 = $.only_child(span_1, true);
            $.template_effect(() => {
              $.set_class(span_1, 1, `${styles.muted} max-w-[10ch] shrink-0 truncate`);
              $.set_attribute(span_1, "title", $.get(item).timeLabel);
              $.set_text(text_2, $.get(item).timeLabel);
            });
            $.append($$anchor4, span_1);
          };
          $.if(node_4, ($$render) => {
            if ($.get(item).timeLabel) $$render(consequent_2);
          });
        }
        var node_5 = $.sibling(node_4);
        {
          var consequent_3 = ($$anchor4) => {
            var span_2 = root_1();
            var text_3 = $.only_child(span_2, true);
            $.template_effect(() => {
              $.set_class(span_2, 1, `${styles.muted} max-w-[8ch] shrink-0 truncate`);
              $.set_attribute(span_2, "title", $.get(item).source);
              $.set_text(text_3, $.get(item).source);
            });
            $.append($$anchor4, span_2);
          };
          $.if(node_5, ($$render) => {
            if ($.get(item).source) $$render(consequent_3);
          });
        }
        $.reset(span);
        $.append($$anchor3, span);
      };
      const children = ($$anchor3) => {
        var span_3 = root_3();
        var span_4 = $.child(span_3);
        var text_4 = $.only_child(span_4, true);
        var span_5 = $.sibling(span_4);
        var text_5 = $.only_child(span_5, true);
        $.reset(span_3);
        $.template_effect(() => {
          $.set_text(text_4, $.get(item).method);
          $.set_text(text_5, $.get(item).target);
        });
        $.append($$anchor3, span_3);
      };
      const trailing = ($$anchor3) => {
        var fragment_2 = root_4();
        var node_6 = $.first_child(fragment_2);
        {
          let $02 = $.derived(() => developerRequestStatusTone($.get(item).status));
          Badge(node_6, {
            get tone() {
              return $.get($02);
            },
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_6 = $.text();
              $.template_effect(() => $.set_text(text_6, $.get(item).status));
              $.append($$anchor4, text_6);
            },
            $$slots: { default: true }
          });
        }
        var span_6 = $.sibling(node_6);
        var text_7 = $.only_child(span_6, true);
        $.template_effect(
          ($02) => {
            $.set_class(span_6, 1, $.clsx(styles.muted));
            $.set_text(text_7, $02);
          },
          [() => formatRequestDuration($.get(item).durationMs)]
        );
        $.append($$anchor3, fragment_2);
      };
      let $0 = $.derived(() => $.get(active)?.id === $.get(item).id);
      let $1 = $.derived(() => $.get(active)?.id === $.get(item).id);
      let $2 = $.derived(() => `${styles.row} py-0`);
      ListRow($$anchor2, {
        size: "sm",
        get selected() {
          return $.get($0);
        },
        get "aria-pressed"() {
          return $.get($1);
        },
        get class() {
          return $.get($2);
        },
        onclick: () => $.set(selected, $.get(item).id, true),
        leading,
        children,
        trailing,
        $$slots: { leading: true, default: true, trailing: true }
      });
    }
  });
  $.reset(div_3);
  $.reset(div_1);
  var div_4 = $.sibling(div_1, 2);
  var node_7 = $.child(div_4);
  {
    var consequent_5 = ($$anchor2) => {
      var div_5 = root_6();
      var span_7 = $.child(div_5);
      var text_8 = $.only_child(span_7, true);
      var span_8 = $.sibling(span_7);
      var text_9 = $.only_child(span_8, true);
      var node_8 = $.sibling(span_8);
      {
        let $0 = $.derived(() => developerRequestStatusTone($.get(active).status));
        Badge(node_8, {
          get tone() {
            return $.get($0);
          },
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text_10 = $.text();
            $.template_effect(() => $.set_text(text_10, $.get(active).status));
            $.append($$anchor3, text_10);
          },
          $$slots: { default: true }
        });
      }
      var span_9 = $.sibling(node_8);
      var text_11 = $.only_child(span_9, true);
      var node_9 = $.sibling(span_9);
      {
        var consequent_4 = ($$anchor3) => {
          var div_6 = root_5();
          var node_10 = $.child(div_6);
          $.snippet(node_10, () => $$props.requestActions, () => $.get(active));
          $.reset(div_6);
          $.template_effect(() => $.set_class(div_6, 1, $.clsx(styles.requestActions)));
          $.append($$anchor3, div_6);
        };
        $.if(node_9, ($$render) => {
          if ($$props.requestActions) $$render(consequent_4);
        });
      }
      $.reset(div_5);
      $.template_effect(
        ($0) => {
          $.set_class(div_5, 1, $.clsx(styles.summary));
          $.set_text(text_8, $.get(active).method);
          $.set_class(span_8, 1, $.clsx(styles.summaryTarget));
          $.set_attribute(span_8, "title", $.get(active).target);
          $.set_text(text_9, $.get(active).target);
          $.set_class(span_9, 1, $.clsx(styles.muted));
          $.set_text(text_11, $0);
        },
        [() => formatRequestDuration($.get(active).durationMs)]
      );
      $.append($$anchor2, div_5);
    };
    $.if(node_7, ($$render) => {
      if ($.get(active)) $$render(consequent_5);
    });
  }
  var node_11 = $.sibling(node_7, 2);
  {
    const actions = ($$anchor2) => {
      var fragment_5 = root_7();
      var node_12 = $.first_child(fragment_5);
      {
        var consequent_6 = ($$anchor3) => {
          Toolbar($$anchor3, {
            label: "Request actions",
            size: "sm",
            get class() {
              return styles.tabActions;
            },
            items: [{ id: "copy", label: "Copy details", onselect: copyDetails }]
          });
        };
        $.if(node_12, ($$render) => {
          if ($.get(active) && $.get(tab) !== "tools") $$render(consequent_6);
        });
      }
      var span_10 = $.sibling(node_12, 2);
      var text_12 = $.only_child(span_10, true);
      $.template_effect(() => $.set_text(text_12, $.get(copyMessage)));
      $.append($$anchor2, fragment_5);
    };
    const children = ($$anchor2, $$arg0) => {
      let panel = () => ($$arg0?.()).value;
      var fragment_7 = $.comment();
      var node_13 = $.first_child(fragment_7);
      {
        var consequent_7 = ($$anchor3) => {
          var fragment_8 = $.comment();
          var node_14 = $.first_child(fragment_8);
          $.snippet(node_14, () => $$props.children);
          $.append($$anchor3, fragment_8);
        };
        var consequent_8 = ($$anchor3) => {
          var p_1 = root_8();
          $.template_effect(() => $.set_class(p_1, 1, $.clsx(styles.muted)));
          $.append($$anchor3, p_1);
        };
        var consequent_11 = ($$anchor3) => {
          var div_7 = root_10();
          var div_8 = $.child(div_7);
          var node_15 = $.sibling($.child(div_8));
          {
            var consequent_9 = ($$anchor4) => {
              {
                let $0 = $.derived(() => $.get(active).responseHeaders.map(([term, detail]) => ({ term, detail })));
                DescriptionList($$anchor4, {
                  gap: "sm",
                  get items() {
                    return $.get($0);
                  }
                });
              }
            };
            var alternate = ($$anchor4) => {
              var p_2 = root_9();
              $.template_effect(() => $.set_class(p_2, 1, $.clsx(styles.muted)));
              $.append($$anchor4, p_2);
            };
            $.if(node_15, ($$render) => {
              if ($.get(active).responseHeaders?.length) $$render(consequent_9);
              else $$render(alternate, -1);
            });
          }
          $.reset(div_8);
          var div_9 = $.sibling(div_8, 2);
          var node_16 = $.sibling($.child(div_9));
          {
            var consequent_10 = ($$anchor4) => {
              {
                let $0 = $.derived(() => $.get(active).requestHeaders.map(([term, detail]) => ({ term, detail })));
                DescriptionList($$anchor4, {
                  gap: "sm",
                  get items() {
                    return $.get($0);
                  }
                });
              }
            };
            var alternate_1 = ($$anchor4) => {
              var p_3 = root_9();
              $.template_effect(() => $.set_class(p_3, 1, $.clsx(styles.muted)));
              $.append($$anchor4, p_3);
            };
            $.if(node_16, ($$render) => {
              if ($.get(active).requestHeaders?.length) $$render(consequent_10);
              else $$render(alternate_1, -1);
            });
          }
          $.reset(div_9);
          $.reset(div_7);
          $.template_effect(() => $.set_class(div_7, 1, $.clsx(styles.stack)));
          $.append($$anchor3, div_7);
        };
        var consequent_14 = ($$anchor3) => {
          var div_10 = root_15();
          var p_4 = $.child(div_10);
          var text_13 = $.only_child(p_4);
          var node_17 = $.sibling(p_4, 2);
          {
            var consequent_12 = ($$anchor4) => {
              var table = root_12();
              var thead = $.sibling($.child(table));
              var tr = $.child(thead);
              var th = $.child(tr);
              var th_1 = $.sibling(th);
              var th_2 = $.sibling(th_1);
              $.reset(tr);
              $.reset(thead);
              var tbody = $.sibling(thead);
              $.each(tbody, 21, () => $.get(active).phases, $.index, ($$anchor5, phase) => {
                var tr_1 = root_11();
                var th_3 = $.child(tr_1);
                var text_14 = $.only_child(th_3, true);
                var td = $.sibling(th_3);
                var text_15 = $.only_child(td, true);
                var td_1 = $.sibling(td);
                var text_16 = $.only_child(td_1, true);
                $.reset(tr_1);
                $.template_effect(
                  ($0, $1) => {
                    $.set_class(th_3, 1, $.clsx(styles.cell));
                    $.set_text(text_14, $.get(phase).label);
                    $.set_class(td, 1, $.clsx(styles.cell));
                    $.set_text(text_15, $0);
                    $.set_class(td_1, 1, $.clsx(styles.cell));
                    $.set_text(text_16, $1);
                  },
                  [
                    () => formatRequestDuration($.get(phase).startMs),
                    () => formatRequestDuration($.get(phase).durationMs)
                  ]
                );
                $.append($$anchor5, tr_1);
              });
              $.reset(tbody);
              $.reset(table);
              $.template_effect(() => {
                $.set_class(th, 1, $.clsx(styles.cell));
                $.set_class(th_1, 1, $.clsx(styles.cell));
                $.set_class(th_2, 1, $.clsx(styles.cell));
              });
              $.append($$anchor4, table);
            };
            var alternate_2 = ($$anchor4) => {
              var p_5 = root_13();
              $.template_effect(() => $.set_class(p_5, 1, $.clsx(styles.muted)));
              $.append($$anchor4, p_5);
            };
            $.if(node_17, ($$render) => {
              if ($.get(active).phases?.length) $$render(consequent_12);
              else $$render(alternate_2, -1);
            });
          }
          var node_18 = $.sibling(node_17, 2);
          {
            var consequent_13 = ($$anchor4) => {
              var div_11 = root_14();
              var node_19 = $.sibling($.child(div_11));
              {
                let $0 = $.derived(() => $.get(active).connection.map(([term, detail]) => ({ term, detail })));
                DescriptionList(node_19, {
                  gap: "sm",
                  get items() {
                    return $.get($0);
                  }
                });
              }
              $.reset(div_11);
              $.append($$anchor4, div_11);
            };
            $.if(node_18, ($$render) => {
              if ($.get(active).connection?.length) $$render(consequent_13);
            });
          }
          $.reset(div_10);
          $.template_effect(
            ($0) => {
              $.set_class(div_10, 1, $.clsx(styles.stack));
              $.set_text(text_13, `Total: ${$0 ?? ""}`);
            },
            [() => formatRequestDuration($.get(active).durationMs)]
          );
          $.append($$anchor3, div_10);
        };
        var alternate_5 = ($$anchor3) => {
          const headers = $.derived(() => panel() === "request" ? $.get(active).requestHeaders : $.get(active).responseHeaders);
          const body = $.derived(() => panel() === "request" ? $.get(active).requestBody : $.get(active).responseBody);
          var div_12 = root_17();
          var p_6 = $.child(div_12);
          var text_17 = $.only_child(p_6);
          var node_20 = $.sibling(p_6, 2);
          {
            var consequent_15 = ($$anchor4) => {
              var p_7 = root();
              var text_18 = $.only_child(p_7, true);
              $.template_effect(() => $.set_text(text_18, $.get(active).error));
              $.append($$anchor4, p_7);
            };
            $.if(node_20, ($$render) => {
              if ($.get(active).error && panel() === "response") $$render(consequent_15);
            });
          }
          var div_13 = $.sibling(node_20, 2);
          var node_21 = $.sibling($.child(div_13));
          {
            var consequent_16 = ($$anchor4) => {
              {
                let $0 = $.derived(() => $.get(headers).map(([term, detail]) => ({ term, detail })));
                DescriptionList($$anchor4, {
                  gap: "sm",
                  get items() {
                    return $.get($0);
                  }
                });
              }
            };
            var alternate_3 = ($$anchor4) => {
              var p_8 = root_9();
              $.template_effect(() => $.set_class(p_8, 1, $.clsx(styles.muted)));
              $.append($$anchor4, p_8);
            };
            $.if(node_21, ($$render) => {
              if ($.get(headers)?.length) $$render(consequent_16);
              else $$render(alternate_3, -1);
            });
          }
          $.reset(div_13);
          var div_14 = $.sibling(div_13, 2);
          var node_22 = $.sibling($.child(div_14));
          {
            var consequent_17 = ($$anchor4) => {
              var pre = root_16();
              var text_19 = $.only_child(pre, true);
              $.template_effect(() => {
                $.set_class(pre, 1, $.clsx(styles.text));
                $.set_text(text_19, $.get(body));
              });
              $.append($$anchor4, pre);
            };
            var alternate_4 = ($$anchor4) => {
              var p_9 = root_9();
              $.template_effect(() => $.set_class(p_9, 1, $.clsx(styles.muted)));
              $.append($$anchor4, p_9);
            };
            $.if(node_22, ($$render) => {
              if ($.get(body) !== void 0) $$render(consequent_17);
              else $$render(alternate_4, -1);
            });
          }
          $.reset(div_14);
          $.reset(div_12);
          $.template_effect(() => {
            $.set_class(div_12, 1, $.clsx(styles.stack));
            $.set_class(p_6, 1, $.clsx(styles.text));
            $.set_text(text_17, `${$.get(active).method ?? ""} ${$.get(active).target ?? ""} \xB7 ${$.get(active).status ?? ""}`);
          });
          $.append($$anchor3, div_12);
        };
        $.if(node_13, ($$render) => {
          if (panel() === "tools" && $$props.children) $$render(consequent_7);
          else if (!$.get(active)) $$render(consequent_8, 1);
          else if (panel() === "headers") $$render(consequent_11, 2);
          else if (panel() === "timing") $$render(consequent_14, 3);
          else $$render(alternate_5, -1);
        });
      }
      $.append($$anchor2, fragment_7);
    };
    Tabs(node_11, {
      label: "Request views",
      get items() {
        return $.get(tabItems);
      },
      triggerClass: "text-caption",
      get value() {
        return $.get(tab);
      },
      onvaluechange: selectTab,
      get class() {
        return styles.tabs;
      },
      get contentClass() {
        return styles.detailBody;
      },
      actions,
      children,
      $$slots: { actions: true, default: true }
    });
  }
  $.reset(div_4);
  $.reset(div);
  $.template_effect(() => {
    $.set_class(div, 1, `${styles.content} h-full`);
    $.set_class(div_1, 1, $.clsx(styles.list));
    $.set_class(div_2, 1, $.clsx(styles.listToolbar));
    $.set_class(div_3, 1, $.clsx(styles.listRows));
    $.set_class(div_4, 1, $.clsx(styles.detail));
  });
  $.append($$anchor, div);
  $.pop();
}
export {
  DeveloperRequestInspector as default
};
