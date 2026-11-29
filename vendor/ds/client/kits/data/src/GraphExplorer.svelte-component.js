import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import {
  Button,
  Input,
  Textarea,
  Checkbox,
  Link,
  EmptyState,
  StateIllustration,
  quietControl
} from "@reddb-io/design-system/base";
import { graphEmptyCompact, searchEmpty } from "@reddb-io/design-system/base/illustrations";
import Graph from "./Graph.svelte-component.js";
import Table from "./Table.svelte-component.js";
import { shapeGraphData, detectGraphCommunities } from "./graph.js";
import {
  filterExplorerGraph,
  explorerGraphData,
  graphExplorerTypes,
  graphExplorerNodeType,
  graphNodeDetail,
  graphNodeCentrality
} from "./graph-explorer.js";
import { explorerClasses as styles } from "./diff-explorer.variants.js";
var root = $.from_html(`<p role="alert"> </p>`);
var root_1 = $.from_html(`<p role="status"> </p>`);
var root_2 = $.from_html(`<button type="button"> </button>`);
var root_3 = $.from_html(`<div></div>`);
var root_4 = $.from_html(`<div><form><label>Graph query <!></label><!><!><!></form> <form><label>Path from <!></label><!><label>Path to <!></label><!><!></form> <!><!></div>`);
var root_5 = $.from_html(`<div data-renderer-empty="graph"><!></div>`);
var root_6 = $.from_html(`<!><!>`, 1);
var root_7 = $.from_html(`<p> </p>`);
var root_8 = $.from_html(`<!><p> </p> <p> </p> <!><!> <div></div> <pre> </pre>`, 1);
var root_9 = $.from_html(`<p> </p> <pre> </pre>`, 1);
var root_10 = $.from_html(`<aside aria-label="Graph details"><div><strong> </strong><!></div> <!></aside>`);
var root_11 = $.from_html(`<!> <div><!> <label>Filter graph <!></label> <label>Node limit <!></label> <!> <!><!> <!> <!><!> <span> </span></div> <!> <!> <!> <!>`, 1);
var root_12 = $.from_html(`<section data-graph-explorer=""><!></section>`);
function GraphExplorer($$anchor, $$props) {
  $.push($$props, true);
  let emptyReason = $.prop($$props, "emptyReason", 3, "empty"), recoveryLabel = $.prop($$props, "recoveryLabel", 3, "Inspect data"), initialView = $.prop($$props, "initialView", 3, "canvas"), className = $.prop($$props, "class", 3, "");
  let view = $.state($.proxy(untrack(() => initialView())));
  let filter = $.state("");
  let hidden = $.state($.proxy(/* @__PURE__ */ new Set()));
  let limit = $.state(25e3);
  let budget = $.state(350);
  let grouped = $.state(false);
  let bundled = $.state(false);
  let collapsed = $.state($.proxy([]));
  let selected = $.state(null);
  let focus = $.state(null);
  let override = $.state(null);
  let queryOpen = $.state(false);
  let draft = $.state("");
  let from = $.state("");
  let to = $.state("");
  let busy = $.state(false);
  let failure = $.state(null);
  let input = $.state(void 0);
  let controller;
  $.user_effect(() => {
    void $$props.data;
    void $$props.context;
    controller?.abort();
    $.set(override, null);
    $.set(selected, null);
    $.set(focus, null);
    $.set(failure, null);
    $.set(busy, false);
    $.set(collapsed, [], true);
    return () => controller?.abort();
  });
  const active = $.derived(() => $.get(override) ?? $$props.data);
  const types = $.derived(() => graphExplorerTypes($.get(active)));
  const filtered = $.derived(() => filterExplorerGraph($.get(active), $.get(filter), $.get(hidden), $.get(limit)));
  $.user_effect(() => {
    const count = $.get(filtered).nodes.length;
    let frame = 0, disposed = false;
    $.set(budget, Math.min(350, count), true);
    function grow() {
      if (disposed) return;
      $.set(budget, Math.min($.get(budget) + 400, count), true);
      if ($.get(budget) < count) frame = requestAnimationFrame(grow);
    }
    if ($.get(budget) < count) frame = requestAnimationFrame(grow);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
    };
  });
  const drawing = $.derived(() => filterExplorerGraph($.get(filtered), "", /* @__PURE__ */ new Set(), $.get(budget)));
  const canonical = $.derived(() => detectGraphCommunities(shapeGraphData(explorerGraphData($.get(drawing)))));
  const graphData = $.derived(() => ({
    nodes: $.get(canonical).nodes.map((node2) => ({ ...node2, community: node2.community })),
    edges: $.get(canonical).edges
  }));
  const communities = $.derived(() => [
    ...new Set($.get(canonical).nodes.map((node2) => node2.community))
  ]);
  const node = $.derived(() => $.get(selected)?.kind === "node" ? $.get(filtered).nodes.find((node2) => node2.id === $.get(selected)?.id) : void 0);
  const edge = $.derived(() => $.get(selected)?.kind === "edge" ? $.get(filtered).edges.find((edge2) => edge2.id === $.get(selected)?.id) : void 0);
  const selectedCommunity = $.derived(() => $.get(canonical).nodes.find((entry) => entry.id === $.get(node)?.id)?.community);
  const canCollapse = $.derived(() => $.get(selectedCommunity) !== void 0 && $.get(canonical).nodes.filter((entry) => entry.community === $.get(selectedCommunity)).length > 1);
  const href = $.derived(() => $.get(node) ? $$props.nodehref?.($.get(node)) : void 0);
  const centrality = $.derived(() => graphNodeCentrality($.get(active).nodes, $.get(active).edges));
  const detail = $.derived(() => $.get(node) ? graphNodeDetail($.get(node), $.get(active).nodes, $.get(active).edges, $.get(centrality)) : void 0);
  const tableRows = $.derived(() => $.get(filtered).nodes.map((node2) => ({
    id: node2.id,
    label: node2.label,
    type: graphExplorerNodeType(node2),
    degree: $.get(centrality).get(node2.id)?.degree ?? 0,
    score: $.get(centrality).get(node2.id)?.score ?? 0
  })));
  function clear() {
    $.set(filter, "");
    $.set(hidden, /* @__PURE__ */ new Set(), true);
    $.get(input)?.focus();
  }
  function select(event) {
    $.set(selected, event, true);
    if (event.kind === "node") $.set(focus, event.id, true);
  }
  async function run(request) {
    if (!$$props.onquery || $.get(busy)) return;
    controller?.abort();
    const task = new AbortController();
    controller = task;
    $.set(busy, true);
    $.set(failure, null);
    try {
      const next = await $$props.onquery(request, task.signal);
      if (!task.signal.aborted) {
        $.set(override, next, true);
        $.set(selected, null);
        $.set(focus, null);
        $.set(collapsed, [], true);
      }
    } catch (cause) {
      if (!task.signal.aborted) $.set(failure, cause instanceof Error ? cause.message : String(cause), true);
    } finally {
      if (controller === task && !task.signal.aborted) $.set(busy, false);
    }
  }
  function reset() {
    controller?.abort();
    $.set(override, null);
    $.set(selected, null);
    $.set(focus, null);
    $.set(failure, null);
    $.set(busy, false);
    $.set(collapsed, [], true);
    $.set(draft, "");
  }
  var section = root_12();
  var node_1 = $.child(section);
  {
    var consequent = ($$anchor2) => {
      var p = root();
      var text = $.only_child(p, true);
      $.template_effect(() => {
        $.set_class(p, 1, $.clsx(styles.detail));
        $.set_text(text, $$props.error);
      });
      $.append($$anchor2, p);
    };
    var alternate_1 = ($$anchor2) => {
      var fragment = root_11();
      var node_2 = $.first_child(fragment);
      {
        var consequent_1 = ($$anchor3) => {
          var p_1 = root_1();
          var text_1 = $.only_child(p_1, true);
          $.template_effect(() => {
            $.set_class(p_1, 1, $.clsx(styles.detail));
            $.set_text(text_1, $.get(active).summary);
          });
          $.append($$anchor3, p_1);
        };
        $.if(node_2, ($$render) => {
          if ($.get(active).summary) $$render(consequent_1);
        });
      }
      var div = $.sibling(node_2, 2);
      var node_3 = $.child(div);
      $.each(node_3, 16, () => ["canvas", "svg", "table"], $.index, ($$anchor3, mode) => {
        var button = root_2();
        var text_2 = $.only_child(button, true);
        $.template_effect(
          ($0) => {
            $.set_class(button, 1, $0);
            $.set_attribute(button, "aria-pressed", $.get(view) === mode);
            $.set_text(text_2, mode);
          },
          [
            () => $.clsx(quietControl({
              selected: $.get(view) === mode,
              class: "px-[var(--reddb-spatial-inset-sm)]"
            }))
          ]
        );
        $.delegated("click", button, () => $.set(view, mode, true));
        $.append($$anchor3, button);
      });
      var label_1 = $.sibling(node_3, 2);
      var node_4 = $.sibling($.child(label_1));
      Input(node_4, {
        "aria-label": "Filter graph",
        get value() {
          return $.get(filter);
        },
        set value($$value) {
          $.set(filter, $$value, true);
        },
        get ref() {
          return $.get(input);
        },
        set ref($$value) {
          $.set(input, $$value, true);
        }
      });
      $.reset(label_1);
      var label_2 = $.sibling(label_1, 2);
      var node_5 = $.sibling($.child(label_2));
      Input(node_5, {
        "aria-label": "Node limit",
        type: "number",
        min: "1",
        max: "25000",
        get value() {
          return $.get(limit);
        },
        set value($$value) {
          $.set(limit, $$value, true);
        }
      });
      $.reset(label_2);
      var node_6 = $.sibling(label_2, 2);
      {
        var consequent_2 = ($$anchor3) => {
          Button($$anchor3, {
            onclick: clear,
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_3 = $.text("Clear graph filters");
              $.append($$anchor4, text_3);
            },
            $$slots: { default: true }
          });
        };
        $.if(node_6, ($$render) => {
          if ($.get(filter) || $.get(hidden).size) $$render(consequent_2);
        });
      }
      var node_7 = $.sibling(node_6, 2);
      Button(node_7, {
        get "aria-pressed"() {
          return $.get(grouped);
        },
        onclick: () => $.set(grouped, !$.get(grouped)),
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_4 = $.text("Group communities");
          $.append($$anchor3, text_4);
        },
        $$slots: { default: true }
      });
      var node_8 = $.sibling(node_7);
      Button(node_8, {
        get "aria-pressed"() {
          return $.get(bundled);
        },
        onclick: () => $.set(bundled, !$.get(bundled)),
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_5 = $.text("Bundle edges");
          $.append($$anchor3, text_5);
        },
        $$slots: { default: true }
      });
      var node_9 = $.sibling(node_8, 2);
      {
        let $0 = $.derived(() => $.get(collapsed).length > 0);
        Button(node_9, {
          get "aria-pressed"() {
            return $.get($0);
          },
          onclick: () => $.set(collapsed, $.get(collapsed).length ? [] : $.get(communities), true),
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text_6 = $.text();
            $.template_effect(() => $.set_text(text_6, $.get(collapsed).length ? "Expand communities" : "Collapse communities"));
            $.append($$anchor3, text_6);
          },
          $$slots: { default: true }
        });
      }
      var node_10 = $.sibling(node_9, 2);
      {
        var consequent_3 = ($$anchor3) => {
          Button($$anchor3, {
            get "aria-pressed"() {
              return $.get(queryOpen);
            },
            onclick: () => $.set(queryOpen, !$.get(queryOpen)),
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_7 = $.text("Query graph");
              $.append($$anchor4, text_7);
            },
            $$slots: { default: true }
          });
        };
        $.if(node_10, ($$render) => {
          if ($$props.onquery) $$render(consequent_3);
        });
      }
      var node_11 = $.sibling(node_10);
      {
        var consequent_4 = ($$anchor3) => {
          Button($$anchor3, {
            onclick: reset,
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_8 = $.text("Reset graph");
              $.append($$anchor4, text_8);
            },
            $$slots: { default: true }
          });
        };
        $.if(node_11, ($$render) => {
          if ($.get(override)) $$render(consequent_4);
        });
      }
      var span = $.sibling(node_11, 2);
      var text_9 = $.only_child(span);
      $.reset(div);
      var node_12 = $.sibling(div, 2);
      {
        var consequent_5 = ($$anchor3) => {
          var div_1 = root_3();
          $.each(div_1, 21, () => $.get(types), $.index, ($$anchor4, type) => {
            {
              let $0 = $.derived(() => !$.get(hidden).has($.get(type)));
              Checkbox($$anchor4, {
                get label() {
                  return $.get(type);
                },
                get checked() {
                  return $.get($0);
                },
                oncheckedchange: (visible) => {
                  const next = new Set($.get(hidden));
                  if (visible) next.delete($.get(type));
                  else next.add($.get(type));
                  $.set(hidden, next, true);
                }
              });
            }
          });
          $.reset(div_1);
          $.template_effect(() => $.set_class(div_1, 1, $.clsx(styles.toolbar)));
          $.append($$anchor3, div_1);
        };
        $.if(node_12, ($$render) => {
          if ($.get(types).length > 1) $$render(consequent_5);
        });
      }
      var node_13 = $.sibling(node_12, 2);
      {
        var consequent_8 = ($$anchor3) => {
          var div_2 = root_4();
          var form = $.child(div_2);
          var label_3 = $.child(form);
          var node_14 = $.sibling($.child(label_3));
          Textarea(node_14, {
            "aria-label": "Graph query",
            get value() {
              return $.get(draft);
            },
            set value($$value) {
              $.set(draft, $$value, true);
            }
          });
          $.reset(label_3);
          var node_15 = $.sibling(label_3);
          {
            let $0 = $.derived(() => $.get(busy) || !$.get(draft).trim());
            Button(node_15, {
              type: "submit",
              get disabled() {
                return $.get($0);
              },
              children: ($$anchor4, $$slotProps) => {
                $.next();
                var text_10 = $.text("Run query");
                $.append($$anchor4, text_10);
              },
              $$slots: { default: true }
            });
          }
          var node_16 = $.sibling(node_15);
          {
            let $0 = $.derived(() => $.get(busy) || !$.get(node));
            Button(node_16, {
              get disabled() {
                return $.get($0);
              },
              onclick: () => $.get(node) && run({ kind: "neighborhood", node: $.get(node).label }),
              children: ($$anchor4, $$slotProps) => {
                $.next();
                var text_11 = $.text("Neighborhood");
                $.append($$anchor4, text_11);
              },
              $$slots: { default: true }
            });
          }
          var node_17 = $.sibling(node_16);
          Button(node_17, {
            get disabled() {
              return $.get(busy);
            },
            onclick: () => run({ kind: "centrality" }),
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_12 = $.text("Centrality");
              $.append($$anchor4, text_12);
            },
            $$slots: { default: true }
          });
          $.reset(form);
          var form_1 = $.sibling(form, 2);
          var label_4 = $.child(form_1);
          var node_18 = $.sibling($.child(label_4));
          Input(node_18, {
            "aria-label": "Path from",
            get value() {
              return $.get(from);
            },
            set value($$value) {
              $.set(from, $$value, true);
            }
          });
          $.reset(label_4);
          var node_19 = $.sibling(label_4);
          {
            let $0 = $.derived(() => !$.get(node));
            Button(node_19, {
              get disabled() {
                return $.get($0);
              },
              onclick: () => $.set(from, $.get(node)?.label ?? "", true),
              children: ($$anchor4, $$slotProps) => {
                $.next();
                var text_13 = $.text("Use selected as start");
                $.append($$anchor4, text_13);
              },
              $$slots: { default: true }
            });
          }
          var label_5 = $.sibling(node_19);
          var node_20 = $.sibling($.child(label_5));
          Input(node_20, {
            "aria-label": "Path to",
            get value() {
              return $.get(to);
            },
            set value($$value) {
              $.set(to, $$value, true);
            }
          });
          $.reset(label_5);
          var node_21 = $.sibling(label_5);
          {
            let $0 = $.derived(() => !$.get(node));
            Button(node_21, {
              get disabled() {
                return $.get($0);
              },
              onclick: () => $.set(to, $.get(node)?.label ?? "", true),
              children: ($$anchor4, $$slotProps) => {
                $.next();
                var text_14 = $.text("Use selected as end");
                $.append($$anchor4, text_14);
              },
              $$slots: { default: true }
            });
          }
          var node_22 = $.sibling(node_21);
          {
            let $0 = $.derived(() => $.get(busy) || !$.get(from).trim() || !$.get(to).trim());
            Button(node_22, {
              type: "submit",
              get disabled() {
                return $.get($0);
              },
              children: ($$anchor4, $$slotProps) => {
                $.next();
                var text_15 = $.text("Shortest path");
                $.append($$anchor4, text_15);
              },
              $$slots: { default: true }
            });
          }
          $.reset(form_1);
          var node_23 = $.sibling(form_1, 2);
          {
            var consequent_6 = ($$anchor4) => {
              Button($$anchor4, {
                onclick: () => {
                  controller?.abort();
                  $.set(busy, false);
                },
                children: ($$anchor5, $$slotProps) => {
                  $.next();
                  var text_16 = $.text("Cancel graph query");
                  $.append($$anchor5, text_16);
                },
                $$slots: { default: true }
              });
            };
            $.if(node_23, ($$render) => {
              if ($.get(busy)) $$render(consequent_6);
            });
          }
          var node_24 = $.sibling(node_23);
          {
            var consequent_7 = ($$anchor4) => {
              var p_2 = root();
              var text_17 = $.only_child(p_2, true);
              $.template_effect(() => $.set_text(text_17, $.get(failure)));
              $.append($$anchor4, p_2);
            };
            $.if(node_24, ($$render) => {
              if ($.get(failure)) $$render(consequent_7);
            });
          }
          $.reset(div_2);
          $.template_effect(() => {
            $.set_class(div_2, 1, $.clsx(styles.detail));
            $.set_class(form, 1, $.clsx(styles.toolbar));
            $.set_class(form_1, 1, $.clsx(styles.toolbar));
          });
          $.event("submit", form, (event) => {
            event.preventDefault();
            void run({ kind: "query", query: $.get(draft) });
          });
          $.event("submit", form_1, (event) => {
            event.preventDefault();
            void run({ kind: "path", from: $.get(from), to: $.get(to) });
          });
          $.append($$anchor3, div_2);
        };
        $.if(node_13, ($$render) => {
          if ($.get(queryOpen) && $$props.onquery) $$render(consequent_8);
        });
      }
      var node_25 = $.sibling(node_13, 2);
      {
        var consequent_11 = ($$anchor3) => {
          var div_3 = root_5();
          var node_26 = $.child(div_3);
          {
            const media = ($$anchor4) => {
              {
                let $02 = $.derived(() => $.get(active).nodes.length ? searchEmpty : graphEmptyCompact);
                StateIllustration($$anchor4, {
                  get art() {
                    return $.get($02);
                  },
                  size: "md"
                });
              }
            };
            const actions = ($$anchor4) => {
              var fragment_8 = $.comment();
              var node_27 = $.first_child(fragment_8);
              {
                var consequent_9 = ($$anchor5) => {
                  Button($$anchor5, {
                    onclick: clear,
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text_18 = $.text("Clear graph filters");
                      $.append($$anchor6, text_18);
                    },
                    $$slots: { default: true }
                  });
                };
                var consequent_10 = ($$anchor5) => {
                  Button($$anchor5, {
                    get href() {
                      return $$props.recoveryHref;
                    },
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text_19 = $.text();
                      $.template_effect(() => $.set_text(text_19, recoveryLabel()));
                      $.append($$anchor6, text_19);
                    },
                    $$slots: { default: true }
                  });
                };
                $.if(node_27, ($$render) => {
                  if ($.get(active).nodes.length) $$render(consequent_9);
                  else if ($$props.recoveryHref) $$render(consequent_10, 1);
                });
              }
              $.append($$anchor4, fragment_8);
            };
            let $0 = $.derived(() => $.get(active).nodes.length ? "No nodes match these filters" : emptyReason() === "unsupported" ? "No graph data in this result" : "No graph data returned");
            let $1 = $.derived(() => $.get(active).nodes.length ? "Clear graph filters to show the returned network." : emptyReason() === "unsupported" ? "The returned records do not contain graph nodes. Inspect the source data or run a graph query." : "Run a graph query to inspect its nodes and relationships.");
            EmptyState(node_26, {
              get title() {
                return $.get($0);
              },
              get description() {
                return $.get($1);
              },
              bordered: false,
              media,
              actions,
              $$slots: { media: true, actions: true }
            });
          }
          $.reset(div_3);
          $.template_effect(() => {
            $.set_attribute(div_3, "data-empty-reason", $.get(active).nodes.length ? "filtered" : emptyReason());
            $.set_class(div_3, 1, $.clsx(styles.detail));
          });
          $.append($$anchor3, div_3);
        };
        var consequent_12 = ($$anchor3) => {
          var fragment_12 = root_6();
          var node_28 = $.first_child(fragment_12);
          Table(node_28, {
            get caption() {
              return $$props.label;
            },
            captionHidden: true,
            get rows() {
              return $.get(tableRows);
            },
            columns: [
              { key: "id", header: "id" },
              { key: "label", header: "label" },
              { key: "type", header: "type" },
              { key: "degree", header: "degree" },
              { key: "score", header: "centrality" }
            ],
            rowKey: "id",
            pageSize: 80,
            onselect: (row) => select({ kind: "node", action: "click", id: String(row) })
          });
          var node_29 = $.sibling(node_28);
          {
            let $0 = $.derived(() => `${$$props.label} relationships`);
            let $1 = $.derived(() => $.get(filtered).edges.map((edge2) => ({
              id: edge2.id,
              source: edge2.source,
              target: edge2.target,
              label: edge2.label ?? ""
            })));
            Table(node_29, {
              get caption() {
                return $.get($0);
              },
              get rows() {
                return $.get($1);
              },
              columns: [
                { key: "source", header: "source" },
                { key: "target", header: "target" },
                { key: "label", header: "relationship" }
              ],
              rowKey: "id",
              pageSize: 80,
              onselect: (row) => select({ kind: "edge", action: "click", id: String(row) })
            });
          }
          $.append($$anchor3, fragment_12);
        };
        var alternate = ($$anchor3) => {
          var fragment_13 = root_6();
          var node_30 = $.first_child(fragment_13);
          $.key(node_30, () => $.get(view) + $.get(collapsed).join(","), ($$anchor4) => {
            {
              let $0 = $.derived(() => $.get(view) === "svg" ? "svg" : "auto");
              Graph($$anchor4, {
                searchable: false,
                get label() {
                  return $$props.label;
                },
                get data() {
                  return $.get(graphData);
                },
                get renderer() {
                  return $.get($0);
                },
                get grouped() {
                  return $.get(grouped);
                },
                get bundled() {
                  return $.get(bundled);
                },
                controls: true,
                get focusedNode() {
                  return $.get(focus);
                },
                onfocusednodechange: (value) => $.set(focus, value, true),
                get collapsedCommunities() {
                  return $.get(collapsed);
                },
                oncollapsedcommunitieschange: (value) => $.set(collapsed, value, true),
                oninteraction: select
              });
            }
          });
          var node_31 = $.sibling(node_30);
          {
            var consequent_13 = ($$anchor4) => {
              var p_3 = root_1();
              var text_20 = $.only_child(p_3);
              $.template_effect(() => {
                $.set_class(p_3, 1, $.clsx(styles.detail));
                $.set_text(text_20, `Drawing ${$.get(drawing).nodes.length ?? ""} of ${$.get(filtered).nodes.length ?? ""} nodes\u2026`);
              });
              $.append($$anchor4, p_3);
            };
            $.if(node_31, ($$render) => {
              if ($.get(drawing).nodes.length < $.get(filtered).nodes.length) $$render(consequent_13);
            });
          }
          $.append($$anchor3, fragment_13);
        };
        $.if(node_25, ($$render) => {
          if (!$.get(filtered).nodes.length) $$render(consequent_11);
          else if ($.get(view) === "table") $$render(consequent_12, 1);
          else $$render(alternate, -1);
        });
      }
      var node_32 = $.sibling(node_25, 2);
      {
        var consequent_19 = ($$anchor3) => {
          var aside = root_10();
          var div_4 = $.child(aside);
          var strong = $.child(div_4);
          var text_21 = $.only_child(strong, true);
          var node_33 = $.sibling(strong);
          Button(node_33, {
            onclick: () => {
              $.set(selected, null);
              $.set(focus, null);
            },
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_22 = $.text("Clear selection");
              $.append($$anchor4, text_22);
            },
            $$slots: { default: true }
          });
          $.reset(div_4);
          var node_34 = $.sibling(div_4, 2);
          {
            var consequent_17 = ($$anchor4) => {
              var fragment_15 = root_8();
              var node_35 = $.first_child(fragment_15);
              {
                var consequent_14 = ($$anchor5) => {
                  Button($$anchor5, {
                    onclick: () => {
                      $.set(collapsed, [.../* @__PURE__ */ new Set([...$.get(collapsed), $.get(selectedCommunity)])], true);
                      $.set(selected, null);
                      $.set(focus, null);
                    },
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text_23 = $.text("Collapse selected community");
                      $.append($$anchor6, text_23);
                    },
                    $$slots: { default: true }
                  });
                };
                $.if(node_35, ($$render) => {
                  if ($.get(canCollapse)) $$render(consequent_14);
                });
              }
              var p_4 = $.sibling(node_35);
              var text_24 = $.only_child(p_4, true);
              var p_5 = $.sibling(p_4, 2);
              var text_25 = $.only_child(p_5);
              var node_36 = $.sibling(p_5, 2);
              {
                var consequent_15 = ($$anchor5) => {
                  Link($$anchor5, {
                    get href() {
                      return $.get(href);
                    },
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text_26 = $.text("Open node resource");
                      $.append($$anchor6, text_26);
                    },
                    $$slots: { default: true }
                  });
                };
                $.if(node_36, ($$render) => {
                  if ($.get(href)) $$render(consequent_15);
                });
              }
              var node_37 = $.sibling(node_36);
              {
                var consequent_16 = ($$anchor5) => {
                  var p_6 = root_7();
                  var text_27 = $.only_child(p_6);
                  $.template_effect(($0) => $.set_text(text_27, `Exports: ${$0 ?? ""}`), [() => $.get(detail).exports.join(", ")]);
                  $.append($$anchor5, p_6);
                };
                $.if(node_37, ($$render) => {
                  if ($.get(detail).exports.length) $$render(consequent_16);
                });
              }
              var div_5 = $.sibling(node_37, 2);
              $.each(div_5, 21, () => [...$.get(detail).incoming, ...$.get(detail).outgoing], (relation) => relation.id, ($$anchor5, relation) => {
                Button($$anchor5, {
                  onclick: () => select({ kind: "node", action: "click", id: $.get(relation).nodeId }),
                  children: ($$anchor6, $$slotProps) => {
                    $.next();
                    var text_28 = $.text();
                    $.template_effect(() => $.set_text(text_28, `${$.get(relation).direction ?? ""}: ${$.get(relation).nodeLabel ?? ""}`));
                    $.append($$anchor6, text_28);
                  },
                  $$slots: { default: true }
                });
              });
              $.reset(div_5);
              var pre = $.sibling(div_5, 2);
              var text_29 = $.only_child(pre, true);
              $.template_effect(
                ($0, $1, $2) => {
                  $.set_text(text_24, $.get(detail).description ?? $.get(node).id);
                  $.set_text(text_25, `${$.get(detail).orphan ? "Orphan node" : "Connected node"} \xB7 degree ${$0 ?? ""} \xB7 centrality ${$1 ?? ""}`);
                  $.set_class(div_5, 1, $.clsx(styles.toolbar));
                  $.set_class(pre, 1, $.clsx(styles.value));
                  $.set_text(text_29, $2);
                },
                [
                  () => $.get(centrality).get($.get(node).id)?.degree ?? 0,
                  () => $.get(centrality).get($.get(node).id)?.score ?? 0,
                  () => JSON.stringify($.get(node).data, null, 2)
                ]
              );
              $.append($$anchor4, fragment_15);
            };
            var consequent_18 = ($$anchor4) => {
              var fragment_20 = root_9();
              var p_7 = $.first_child(fragment_20);
              var text_30 = $.only_child(p_7);
              var pre_1 = $.sibling(p_7, 2);
              var text_31 = $.only_child(pre_1, true);
              $.template_effect(
                ($0) => {
                  $.set_text(text_30, `${$.get(edge).source ?? ""} \u2192 ${$.get(edge).target ?? ""}`);
                  $.set_class(pre_1, 1, $.clsx(styles.value));
                  $.set_text(text_31, $0);
                },
                [() => JSON.stringify($.get(edge).data ?? {}, null, 2)]
              );
              $.append($$anchor4, fragment_20);
            };
            $.if(node_34, ($$render) => {
              if ($.get(node) && $.get(detail)) $$render(consequent_17);
              else if ($.get(edge)) $$render(consequent_18, 1);
            });
          }
          $.reset(aside);
          $.template_effect(() => {
            $.set_class(aside, 1, $.clsx(styles.detail));
            $.set_class(div_4, 1, $.clsx(styles.toolbar));
            $.set_text(text_21, $.get(node)?.label ?? $.get(edge)?.label ?? $.get(edge)?.id);
          });
          $.append($$anchor3, aside);
        };
        $.if(node_32, ($$render) => {
          if ($.get(node) || $.get(edge)) $$render(consequent_19);
        });
      }
      $.template_effect(() => {
        $.set_class(div, 1, $.clsx(styles.toolbar));
        $.set_text(text_9, `${$.get(filtered).nodes.length ?? ""} of ${$.get(active).nodes.length ?? ""} nodes \xB7 ${$.get(filtered).edges.length ?? ""} edges${$$props.context ? ` \xB7 ${$$props.context}` : ""}`);
      });
      $.append($$anchor2, fragment);
    };
    $.if(node_1, ($$render) => {
      if ($$props.error) $$render(consequent);
      else $$render(alternate_1, -1);
    });
  }
  $.reset(section);
  $.template_effect(() => {
    $.set_attribute(section, "aria-label", $$props.label);
    $.set_class(section, 1, `@container ${styles.root} ${className()}`);
  });
  $.append($$anchor, section);
  $.pop();
}
$.delegate(["click"]);
export {
  GraphExplorer as default
};
