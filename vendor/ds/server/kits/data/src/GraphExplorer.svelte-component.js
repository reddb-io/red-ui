import * as $ from "svelte/internal/server";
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
function GraphExplorer($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      data,
      context,
      error,
      emptyReason = "empty",
      recoveryHref,
      recoveryLabel = "Inspect data",
      initialView = "canvas",
      onquery,
      nodehref,
      class: className = ""
    } = $$props;
    let view = untrack(() => initialView);
    let filter = "";
    let hidden = /* @__PURE__ */ new Set();
    let limit = 25e3;
    let budget = 350;
    let grouped = false;
    let bundled = false;
    let collapsed = [];
    let selected = null;
    let focus = null;
    let override = null;
    let queryOpen = false;
    let draft = "";
    let from = "";
    let to = "";
    let busy = false;
    let failure = null;
    let input = void 0;
    let controller;
    const active = $.derived(() => override ?? data);
    const types = $.derived(() => graphExplorerTypes(active()));
    const filtered = $.derived(() => filterExplorerGraph(active(), filter, hidden, limit));
    const drawing = $.derived(() => filterExplorerGraph(filtered(), "", /* @__PURE__ */ new Set(), budget));
    const canonical = $.derived(() => detectGraphCommunities(shapeGraphData(explorerGraphData(drawing()))));
    const graphData = $.derived(() => ({
      nodes: canonical().nodes.map((node2) => ({ ...node2, community: node2.community })),
      edges: canonical().edges
    }));
    const communities = $.derived(() => [...new Set(canonical().nodes.map((node2) => node2.community))]);
    const node = $.derived(() => selected?.kind === "node" ? filtered().nodes.find((node2) => node2.id === selected?.id) : void 0);
    const edge = $.derived(() => selected?.kind === "edge" ? filtered().edges.find((edge2) => edge2.id === selected?.id) : void 0);
    const selectedCommunity = $.derived(() => canonical().nodes.find((entry) => entry.id === node()?.id)?.community);
    const canCollapse = $.derived(() => selectedCommunity() !== void 0 && canonical().nodes.filter((entry) => entry.community === selectedCommunity()).length > 1);
    const href = $.derived(() => node() ? nodehref?.(node()) : void 0);
    const centrality = $.derived(() => graphNodeCentrality(active().nodes, active().edges));
    const detail = $.derived(() => node() ? graphNodeDetail(node(), active().nodes, active().edges, centrality()) : void 0);
    const tableRows = $.derived(() => filtered().nodes.map((node2) => ({
      id: node2.id,
      label: node2.label,
      type: graphExplorerNodeType(node2),
      degree: centrality().get(node2.id)?.degree ?? 0,
      score: centrality().get(node2.id)?.score ?? 0
    })));
    function clear() {
      filter = "";
      hidden = /* @__PURE__ */ new Set();
      input?.focus();
    }
    function select(event) {
      selected = event;
      if (event.kind === "node") focus = event.id;
    }
    async function run(request) {
      if (!onquery || busy) return;
      controller?.abort();
      const task = new AbortController();
      controller = task;
      busy = true;
      failure = null;
      try {
        const next = await onquery(request, task.signal);
        if (!task.signal.aborted) {
          override = next;
          selected = null;
          focus = null;
          collapsed = [];
        }
      } catch (cause) {
        if (!task.signal.aborted) failure = cause instanceof Error ? cause.message : String(cause);
      } finally {
        if (controller === task && !task.signal.aborted) busy = false;
      }
    }
    function reset() {
      controller?.abort();
      override = null;
      selected = null;
      focus = null;
      failure = null;
      busy = false;
      collapsed = [];
      draft = "";
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<section data-graph-explorer=""${$.attr("aria-label", label)}${$.attr_class(`@container ${styles.root} ${className}`)}>`);
      if (error) {
        $$renderer3.push(`<!--[0--><p role="alert"${$.attr_class($.clsx(styles.detail))}>${$.escape(error)}</p>`);
      } else {
        $$renderer3.push("<!--[-1-->");
        if (active().summary) {
          $$renderer3.push(`<!--[0--><p role="status"${$.attr_class($.clsx(styles.detail))}>${$.escape(active().summary)}</p>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> <div${$.attr_class($.clsx(styles.toolbar))}><!--[-->`);
        const each_array = $.ensure_array_like(["canvas", "svg", "table"]);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let mode = each_array[$$index];
          $$renderer3.push(`<button type="button"${$.attr_class($.clsx(quietControl({
            selected: view === mode,
            class: "px-[var(--reddb-spatial-inset-sm)]"
          })))}${$.attr("aria-pressed", view === mode)}>${$.escape(mode)}</button>`);
        }
        $$renderer3.push(`<!--]--> <label>Filter graph `);
        Input($$renderer3, {
          "aria-label": "Filter graph",
          get value() {
            return filter;
          },
          set value($$value) {
            filter = $$value;
            $$settled = false;
          },
          get ref() {
            return input;
          },
          set ref($$value) {
            input = $$value;
            $$settled = false;
          }
        });
        $$renderer3.push(`<!----></label> <label>Node limit `);
        Input($$renderer3, {
          "aria-label": "Node limit",
          type: "number",
          min: "1",
          max: "25000",
          get value() {
            return limit;
          },
          set value($$value) {
            limit = $$value;
            $$settled = false;
          }
        });
        $$renderer3.push(`<!----></label> `);
        if (filter || hidden.size) {
          $$renderer3.push("<!--[0-->");
          Button($$renderer3, {
            onclick: clear,
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->Clear graph filters`);
            },
            $$slots: { default: true }
          });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        Button($$renderer3, {
          "aria-pressed": grouped,
          onclick: () => grouped = !grouped,
          children: ($$renderer4) => {
            $$renderer4.push(`<!---->Group communities`);
          },
          $$slots: { default: true }
        });
        $$renderer3.push(`<!---->`);
        Button($$renderer3, {
          "aria-pressed": bundled,
          onclick: () => bundled = !bundled,
          children: ($$renderer4) => {
            $$renderer4.push(`<!---->Bundle edges`);
          },
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----> `);
        Button($$renderer3, {
          "aria-pressed": collapsed.length > 0,
          onclick: () => collapsed = collapsed.length ? [] : communities(),
          children: ($$renderer4) => {
            $$renderer4.push(`<!---->${$.escape(collapsed.length ? "Expand communities" : "Collapse communities")}`);
          },
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----> `);
        if (onquery) {
          $$renderer3.push("<!--[0-->");
          Button($$renderer3, {
            "aria-pressed": queryOpen,
            onclick: () => queryOpen = !queryOpen,
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->Query graph`);
            },
            $$slots: { default: true }
          });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
        if (override) {
          $$renderer3.push("<!--[0-->");
          Button($$renderer3, {
            onclick: reset,
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->Reset graph`);
            },
            $$slots: { default: true }
          });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> <span>${$.escape(filtered().nodes.length)} of ${$.escape(active().nodes.length)} nodes \xB7 ${$.escape(filtered().edges.length)} edges${$.escape(context ? ` \xB7 ${context}` : "")}</span></div> `);
        if (types().length > 1) {
          $$renderer3.push(`<!--[0--><div${$.attr_class($.clsx(styles.toolbar))}><!--[-->`);
          const each_array_1 = $.ensure_array_like(types());
          for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
            let type = each_array_1[$$index_1];
            Checkbox($$renderer3, {
              label: type,
              checked: !hidden.has(type),
              oncheckedchange: (visible) => {
                const next = new Set(hidden);
                if (visible) next.delete(type);
                else next.add(type);
                hidden = next;
              }
            });
          }
          $$renderer3.push(`<!--]--></div>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (queryOpen && onquery) {
          $$renderer3.push(`<!--[0--><div${$.attr_class($.clsx(styles.detail))}><form${$.attr_class($.clsx(styles.toolbar))}><label>Graph query `);
          Textarea($$renderer3, {
            "aria-label": "Graph query",
            get value() {
              return draft;
            },
            set value($$value) {
              draft = $$value;
              $$settled = false;
            }
          });
          $$renderer3.push(`<!----></label>`);
          Button($$renderer3, {
            type: "submit",
            disabled: busy || !draft.trim(),
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->Run query`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!---->`);
          Button($$renderer3, {
            disabled: busy || !node(),
            onclick: () => node() && run({ kind: "neighborhood", node: node().label }),
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->Neighborhood`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!---->`);
          Button($$renderer3, {
            disabled: busy,
            onclick: () => run({ kind: "centrality" }),
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->Centrality`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----></form> <form${$.attr_class($.clsx(styles.toolbar))}><label>Path from `);
          Input($$renderer3, {
            "aria-label": "Path from",
            get value() {
              return from;
            },
            set value($$value) {
              from = $$value;
              $$settled = false;
            }
          });
          $$renderer3.push(`<!----></label>`);
          Button($$renderer3, {
            disabled: !node(),
            onclick: () => from = node()?.label ?? "",
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->Use selected as start`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----><label>Path to `);
          Input($$renderer3, {
            "aria-label": "Path to",
            get value() {
              return to;
            },
            set value($$value) {
              to = $$value;
              $$settled = false;
            }
          });
          $$renderer3.push(`<!----></label>`);
          Button($$renderer3, {
            disabled: !node(),
            onclick: () => to = node()?.label ?? "",
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->Use selected as end`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!---->`);
          Button($$renderer3, {
            type: "submit",
            disabled: busy || !from.trim() || !to.trim(),
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->Shortest path`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----></form> `);
          if (busy) {
            $$renderer3.push("<!--[0-->");
            Button($$renderer3, {
              onclick: () => {
                controller?.abort();
                busy = false;
              },
              children: ($$renderer4) => {
                $$renderer4.push(`<!---->Cancel graph query`);
              },
              $$slots: { default: true }
            });
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
          if (failure) {
            $$renderer3.push(`<!--[0--><p role="alert">${$.escape(failure)}</p>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (!filtered().nodes.length) {
          $$renderer3.push(`<!--[0--><div data-renderer-empty="graph"${$.attr("data-empty-reason", active().nodes.length ? "filtered" : emptyReason)}${$.attr_class($.clsx(styles.detail))}>`);
          {
            let media = function($$renderer4) {
              StateIllustration($$renderer4, {
                art: active().nodes.length ? searchEmpty : graphEmptyCompact,
                size: "md"
              });
            }, actions = function($$renderer4) {
              if (active().nodes.length) {
                $$renderer4.push("<!--[0-->");
                Button($$renderer4, {
                  onclick: clear,
                  children: ($$renderer5) => {
                    $$renderer5.push(`<!---->Clear graph filters`);
                  },
                  $$slots: { default: true }
                });
              } else if (recoveryHref) {
                $$renderer4.push("<!--[1-->");
                Button($$renderer4, {
                  href: recoveryHref,
                  children: ($$renderer5) => {
                    $$renderer5.push(`<!---->${$.escape(recoveryLabel)}`);
                  },
                  $$slots: { default: true }
                });
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]-->`);
            };
            EmptyState($$renderer3, {
              title: active().nodes.length ? "No nodes match these filters" : emptyReason === "unsupported" ? "No graph data in this result" : "No graph data returned",
              description: active().nodes.length ? "Clear graph filters to show the returned network." : emptyReason === "unsupported" ? "The returned records do not contain graph nodes. Inspect the source data or run a graph query." : "Run a graph query to inspect its nodes and relationships.",
              bordered: false,
              media,
              actions,
              $$slots: { media: true, actions: true }
            });
          }
          $$renderer3.push(`<!----></div>`);
        } else if (view === "table") {
          $$renderer3.push("<!--[1-->");
          Table($$renderer3, {
            caption: label,
            captionHidden: true,
            rows: tableRows(),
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
          $$renderer3.push(`<!---->`);
          Table($$renderer3, {
            caption: `${label} relationships`,
            rows: filtered().edges.map((edge2) => ({
              id: edge2.id,
              source: edge2.source,
              target: edge2.target,
              label: edge2.label ?? ""
            })),
            columns: [
              { key: "source", header: "source" },
              { key: "target", header: "target" },
              { key: "label", header: "relationship" }
            ],
            rowKey: "id",
            pageSize: 80,
            onselect: (row) => select({ kind: "edge", action: "click", id: String(row) })
          });
          $$renderer3.push(`<!---->`);
        } else {
          $$renderer3.push(`<!--[-1--><!---->`);
          {
            Graph($$renderer3, {
              searchable: false,
              label,
              data: graphData(),
              renderer: view === "svg" ? "svg" : "auto",
              grouped,
              bundled,
              controls: true,
              focusedNode: focus,
              onfocusednodechange: (value) => focus = value,
              collapsedCommunities: collapsed,
              oncollapsedcommunitieschange: (value) => collapsed = value,
              oninteraction: select
            });
          }
          $$renderer3.push(`<!---->`);
          if (drawing().nodes.length < filtered().nodes.length) {
            $$renderer3.push(`<!--[0--><p role="status"${$.attr_class($.clsx(styles.detail))}>Drawing ${$.escape(drawing().nodes.length)} of ${$.escape(filtered().nodes.length)} nodes\u2026</p>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        }
        $$renderer3.push(`<!--]--> `);
        if (node() || edge()) {
          $$renderer3.push(`<!--[0--><aside aria-label="Graph details"${$.attr_class($.clsx(styles.detail))}><div${$.attr_class($.clsx(styles.toolbar))}><strong>${$.escape(node()?.label ?? edge()?.label ?? edge()?.id)}</strong>`);
          Button($$renderer3, {
            onclick: () => {
              selected = null;
              focus = null;
            },
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->Clear selection`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----></div> `);
          if (node() && detail()) {
            $$renderer3.push("<!--[0-->");
            if (canCollapse()) {
              $$renderer3.push("<!--[0-->");
              Button($$renderer3, {
                onclick: () => {
                  collapsed = [.../* @__PURE__ */ new Set([...collapsed, selectedCommunity()])];
                  selected = null;
                  focus = null;
                },
                children: ($$renderer4) => {
                  $$renderer4.push(`<!---->Collapse selected community`);
                },
                $$slots: { default: true }
              });
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--><p>${$.escape(detail().description ?? node().id)}</p> <p>${$.escape(detail().orphan ? "Orphan node" : "Connected node")} \xB7 degree ${$.escape(centrality().get(node().id)?.degree ?? 0)} \xB7 centrality ${$.escape(centrality().get(node().id)?.score ?? 0)}</p> `);
            if (href()) {
              $$renderer3.push("<!--[0-->");
              Link($$renderer3, {
                href: href(),
                children: ($$renderer4) => {
                  $$renderer4.push(`<!---->Open node resource`);
                },
                $$slots: { default: true }
              });
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]-->`);
            if (detail().exports.length) {
              $$renderer3.push(`<!--[0--><p>Exports: ${$.escape(detail().exports.join(", "))}</p>`);
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--> <div${$.attr_class($.clsx(styles.toolbar))}><!--[-->`);
            const each_array_2 = $.ensure_array_like([...detail().incoming, ...detail().outgoing]);
            for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
              let relation = each_array_2[$$index_2];
              Button($$renderer3, {
                onclick: () => select({ kind: "node", action: "click", id: relation.nodeId }),
                children: ($$renderer4) => {
                  $$renderer4.push(`<!---->${$.escape(relation.direction)}: ${$.escape(relation.nodeLabel)}`);
                },
                $$slots: { default: true }
              });
            }
            $$renderer3.push(`<!--]--></div> <pre${$.attr_class($.clsx(styles.value))}>${$.escape(JSON.stringify(node().data, null, 2))}</pre>`);
          } else if (edge()) {
            $$renderer3.push(`<!--[1--><p>${$.escape(edge().source)} \u2192 ${$.escape(edge().target)}</p> <pre${$.attr_class($.clsx(styles.value))}>${$.escape(JSON.stringify(edge().data ?? {}, null, 2))}</pre>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></aside>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
      }
      $$renderer3.push(`<!--]--></section>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
  });
}
export {
  GraphExplorer as default
};
