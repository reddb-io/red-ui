Graph[$.FILENAME] = "kits/data/src/Graph.svelte";
import * as $ from "svelte/internal/server";
import { Input, ToggleButton, Button } from "@reddb-io/design-system/base";
import { onMount, tick, untrack } from "svelte";
import {
  applyGraphLevelOfDetail,
  collapseGraphCommunities,
  detectGraphCommunities,
  groupGraphCommunities,
  layoutGraphBySparseStress,
  reduceGraphFocus,
  searchGraphNodes,
  shapeGraphData
} from "./graph.js";
import { attachGraphViewport, graphViewBox, graphZoomRatio } from "./graph-viewport.js";
import { graphOverlays, graphPath } from "./graph-overlays.js";
import {
  GRAPH_COLOR_TOKENS,
  GRAPH_EDGE_LABEL_MAX_LENGTH,
  GRAPH_EDGE_COLOR_TOKEN,
  GRAPH_FOCUSED_SCALE,
  GRAPH_FOCUS_PULSE_SCALE,
  GRAPH_ENGINE_STAGE_PADDING,
  GRAPH_LAYOUT_GRAVITY,
  GRAPH_LAYOUT_ITERATIONS_PER_NODE,
  GRAPH_LAYOUT_MAX_ITERATIONS,
  GRAPH_LAYOUT_MIN_AXIS_FILL,
  GRAPH_LAYOUT_MIN_ITERATIONS,
  GRAPH_LAYOUT_SCALING_RATIO,
  GRAPH_MUTED_COLOR_TOKEN,
  GRAPH_NEIGHBOUR_LABEL_LIMIT,
  GRAPH_NEIGHBOUR_SCALE,
  GRAPH_REST_SCALE,
  GRAPH_SUPERNODE_BASE_SIZE,
  GRAPH_SUPERNODE_MEMBER_SCALE,
  analyseGraphStructure,
  applyGraphLevelOfDetail as applyGraphLevelOfDetail2,
  collapseGraphCommunities as collapseGraphCommunities2,
  countGraphEdgeCrossings,
  countGraphNodeOverlapRatio,
  deriveGraphLevelOfDetail,
  detectGraphCommunities as detectGraphCommunities2,
  filterGraphBackbone,
  graphNormalizedStress,
  groupGraphCommunities as groupGraphCommunities2,
  layoutGraphByCentrality,
  layoutGraphBySparseStress as layoutGraphBySparseStress2,
  partitionGraphByCentrality,
  rankGraphByBetweenness,
  reduceGraphFocus as reduceGraphFocus2,
  searchGraphNodes as searchGraphNodes2,
  shapeGraphData as shapeGraphData2
} from "./graph.js";
function Graph($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const GRAPH_FOCUS_OUTLINE = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";
      let {
        data,
        label = "Network graph",
        width = 640,
        height = 400,
        renderer = "auto",
        grouped = false,
        bundled = false,
        controls = false,
        searchable = true,
        focusedNode,
        onfocusednodechange,
        onFocusedNode,
        collapsedCommunities = [],
        oncollapsedcommunitieschange,
        onCollapsedCommunitiesChange,
        layout = "stress",
        layoutSeed = 0,
        hubCount,
        oninteraction,
        onInteraction,
        showDetails = false,
        class: className = ""
      } = $$props;
      let query = "";
      let zoomRatio = 1;
      let pan = { x: 0, y: 0 };
      let hovered = null;
      let svgRoot;
      onMount(() => attachGraphViewport(svgRoot, () => ({ width, height, view: { ratio: zoomRatio, ...pan } }), (view) => {
        zoomRatio = view.ratio;
        pan = { x: view.x, y: view.y };
      }));
      function zoom(next) {
        zoomRatio = graphZoomRatio(next);
        controller?.zoom(zoomRatio);
      }
      function fit() {
        pan = { x: 0, y: 0 };
        zoomRatio = 1;
        controller?.fit();
      }
      let localFocus = null;
      let engineState = "loading";
      let engineHost;
      let graphRoot;
      let controller = void 0;
      let reducedMotion = false;
      let nodeMargin = 4;
      let localCollapsedCommunities = untrack(() => new Set(collapsedCommunities));
      let localExpandedSubtrees = /* @__PURE__ */ new Set();
      let selectedInteraction = void 0;
      const shaped = $.derived(() => shapeGraphData(data));
      const detected = $.derived(() => detectGraphCommunities(shaped(), { seed: layoutSeed }));
      const communities = $.derived(() => groupGraphCommunities(detected().nodes));
      const collapsed = $.derived(() => collapseGraphCommunities(detected(), localCollapsedCommunities));
      const arrangement = $.derived(() => layoutGraphBySparseStress(collapsed(), {
        seed: layoutSeed,
        hubCount,
        viewport: { width, height, padding: 40, nodeMargin },
        nodeMargin
      }));
      const detail = $.derived(() => applyGraphLevelOfDetail(arrangement().data, arrangement().parentByNode, {
        width,
        height,
        padding: 40,
        expandedSubtrees: localExpandedSubtrees
      }));
      const visible = $.derived(() => detail().data);
      const overlays = $.derived(() => graphOverlays(visible(), { grouped, bundled }));
      const results = $.derived(() => searchGraphNodes(visible().nodes, query));
      const activeFocus = $.derived(() => focusedNode === void 0 ? localFocus : focusedNode);
      const focused = $.derived(() => reduceGraphFocus(visible(), activeFocus() ?? hovered, 0, { width, height, padding: 40, nodeMargin }));
      function nodeById(id) {
        return visible().nodes.find((node) => node.id === id);
      }
      function svgX(node) {
        return (node.x + 1) / 2 * (width - 80) + 40;
      }
      function svgY(node) {
        return (node.y + 1) / 2 * (height - 80) + 40;
      }
      function labelBox(text, x, y) {
        const labelWidth = Math.max(16, text.length * 7.5);
        return {
          left: x - labelWidth / 2,
          right: x + labelWidth / 2,
          top: y - 12,
          bottom: y + 4
        };
      }
      function boxesOverlap(left, right) {
        return left.left < right.right + 2 && left.right > right.left - 2 && left.top < right.bottom + 2 && left.bottom > right.top - 2;
      }
      const svgLabels = $.derived(() => {
        const circles = focused().nodes.map((node) => ({
          x: svgX(node),
          y: svgY(node),
          radius: node.size * node.scale + 3
        }));
        const occupied = [];
        const labels = [];
        const fits = (box) => {
          if (box.left < 4 || box.right > width - 4 || box.top < 4 || box.bottom > height - 4) {
            return false;
          }
          if (occupied.some((other) => boxesOverlap(box, other))) return false;
          return circles.every((circle) => {
            const nearestX = Math.max(box.left, Math.min(circle.x, box.right));
            const nearestY = Math.max(box.top, Math.min(circle.y, box.bottom));
            return Math.hypot(circle.x - nearestX, circle.y - nearestY) > circle.radius + 2;
          });
        };
        const accept = (key, text, candidates, identity, required = false) => {
          let placement = candidates.map(({ x, y }) => ({ x, y, box: labelBox(text, x, y) })).find(({ box }) => fits(box));
          if (!placement && required) {
            const labelWidth = Math.max(16, text.length * 7.5);
            for (let y = 18; y <= height - 8 && !placement; y += 18) {
              for (let x = labelWidth / 2 + 6; x <= width - labelWidth / 2 - 6; x += 18) {
                const box = labelBox(text, x, y);
                if (fits(box)) placement = { x, y, box };
              }
            }
          }
          if (!placement) return;
          occupied.push(placement.box);
          labels.push({ key, text, ...placement, ...identity });
        };
        const degrees = new Map(visible().nodes.map((node) => [node.id, 0]));
        for (const edge of visible().edges) {
          degrees.set(edge.source, (degrees.get(edge.source) ?? 0) + 1);
          degrees.set(edge.target, (degrees.get(edge.target) ?? 0) + 1);
        }
        const nodePriority = focused().nodes.filter((node) => node.showLabel).map((node, index) => ({ node, index })).sort((left, right) => {
          if (left.node.id === activeFocus()) return -1;
          if (right.node.id === activeFocus()) return 1;
          const byTrunkRank = (left.node.trunkRank ?? Number.POSITIVE_INFINITY) - (right.node.trunkRank ?? Number.POSITIVE_INFINITY);
          if (byTrunkRank !== 0) return byTrunkRank;
          return (degrees.get(right.node.id) ?? 0) - (degrees.get(left.node.id) ?? 0) || left.index - right.index;
        });
        for (const { node } of nodePriority) {
          const x = svgX(node);
          const y = svgY(node);
          const radius = node.size * node.scale + 3;
          const labelWidth = Math.max(16, node.label.length * 7.5);
          const candidates = [
            { x, y: y + radius + 16 },
            { x, y: y - radius - 8 },
            { x: x + radius + 8 + labelWidth / 2, y: y + 4 },
            { x: x - radius - 8 - labelWidth / 2, y: y + 4 },
            { x: x + radius + 8 + labelWidth / 2, y: y + radius + 12 },
            { x: x - radius - 8 - labelWidth / 2, y: y + radius + 12 },
            { x: x + radius + 8 + labelWidth / 2, y: y - radius - 4 },
            { x: x - radius - 8 - labelWidth / 2, y: y - radius - 4 }
          ];
          accept(`node:${node.id}`, node.label, candidates, { nodeId: node.id }, node.id === activeFocus());
        }
        for (const edge of focused().edges) {
          if (!edge.displayLabel) continue;
          const source = nodeById(edge.source);
          const target = nodeById(edge.target);
          const sourceX = svgX(source);
          const sourceY = svgY(source);
          const targetX = svgX(target);
          const targetY = svgY(target);
          const length = Math.max(1, Math.hypot(targetX - sourceX, targetY - sourceY));
          const normalX = -(targetY - sourceY) / length;
          const normalY = (targetX - sourceX) / length;
          const candidates = [0.5, 0.35, 0.65, 0.2, 0.8].flatMap((progress) => [0, 18, -18, 32, -32].map((offset) => ({
            x: sourceX + (targetX - sourceX) * progress + normalX * offset,
            y: sourceY + (targetY - sourceY) * progress + normalY * offset + 4
          })));
          accept(`edge:${edge.id}`, edge.displayLabel, candidates, { edgeId: edge.id });
        }
        return labels;
      });
      function interaction(kind, action, id) {
        const item = kind === "node" ? visible().nodes.find((node) => node.id === id) : visible().edges.find((edge) => edge.id === id);
        if (!item) return;
        const event = {
          kind,
          action,
          id,
          ...item.metadata === void 0 ? {} : { metadata: item.metadata }
        };
        selectedInteraction = event;
        oninteraction?.(event);
        onInteraction?.(event);
      }
      function expandCommunity(community) {
        const next = new Set(localCollapsedCommunities);
        next.delete(community);
        localCollapsedCommunities = next;
        oncollapsedcommunitieschange?.([...next]);
        onCollapsedCommunitiesChange?.([...next]);
      }
      function expandSubtree(subtree) {
        const next = new Set(localExpandedSubtrees);
        next.add(subtree);
        localExpandedSubtrees = next;
      }
      function focus(id) {
        localFocus = id;
        controller?.focusNode(id);
        onfocusednodechange?.(id);
        onFocusedNode?.(id);
        if (id !== null && !reducedMotion) void pulseSvgNode(id);
      }
      async function pulseSvgNode(id) {
        await tick();
        const node = [...graphRoot.querySelectorAll("[data-node-id]")].find((circle) => circle.dataset.nodeId === id);
        node?.animate?.(
          [
            { strokeWidth: "3" },
            { strokeWidth: "5" },
            { strokeWidth: "3" }
          ],
          { duration: 420, easing: "ease-out" }
        );
      }
      function handleNodeClick(event, id) {
        event.stopPropagation();
        interaction("node", "click", id);
        const node = nodeById(id);
        if (node.collapsedSubtree) {
          expandSubtree(node.collapsedSubtree);
          return;
        }
        if (node.collapsedCommunity) {
          expandCommunity(node.collapsedCommunity);
          return;
        }
        focus(id);
      }
      function handleNodeFocus(id) {
        interaction("node", "focus", id);
      }
      function handleNodeKeydown(event, id) {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        handleNodeClick(event, id);
      }
      function handleEdgeClick(event, id) {
        event.stopPropagation();
        interaction("edge", "click", id);
      }
      function handleEdgeKeydown(event, id) {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        interaction("edge", "click", id);
      }
      let densityProbe;
      onMount(() => {
        const updateNodeMargin = () => {
          const width2 = densityProbe.getBoundingClientRect().width;
          if (width2 > 0) nodeMargin = width2;
        };
        updateNodeMargin();
        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(updateNodeMargin);
        observer.observe(densityProbe);
        return () => observer.disconnect();
      });
      onMount(() => {
        if (typeof globalThis.matchMedia !== "function") return;
        const preference = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
        const update = () => {
          reducedMotion = preference.matches;
        };
        update();
        preference.addEventListener?.("change", update);
        return () => preference.removeEventListener?.("change", update);
      });
      onMount(() => {
        if (renderer === "svg") {
          engineState = "fallback";
          return;
        }
        let active = true;
        void import("./graph-engine.js").then(({ mountGraphEngine }) => {
          if (!active) return;
          controller = mountGraphEngine(
            engineHost,
            visible(),
            (kind, id) => {
              interaction(kind, "click", id);
              if (kind !== "node") return;
              const node = nodeById(id);
              if (node.collapsedSubtree) expandSubtree(node.collapsedSubtree);
              else if (node.collapsedCommunity) expandCommunity(node.collapsedCommunity);
              else focus(id);
            },
            { layout, grouped, bundled }
          );
          controller.focusNode(activeFocus() ?? null);
          engineState = "ready";
        }).catch(() => {
          if (active) engineState = "fallback";
        });
        return () => {
          active = false;
          controller?.destroy();
          controller = void 0;
        };
      });
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $$renderer3.push(`<section data-ds-graph=""${$.attr("data-graph-layout", layout)}${$.attr("data-node-limit", detail().nodeLimit)}${$.attr("data-visible-node-count", visible().nodes.length)}${$.attr("data-engine-state", engineState)}${$.attr("data-node-margin", nodeMargin)}${$.attr("aria-label", label)}${$.attr_class($.clsx(`relative w-full min-w-0 overflow-hidden rounded-lg border border-muted bg-transparent text-foreground ${className}`.trim()))}>`);
        $.push_element($$renderer3, "section", 592, 0);
        $$renderer3.push(`<span data-graph-density-probe="" aria-hidden="true" class="pointer-events-none invisible absolute start-0 top-0 h-0 w-[var(--reddb-spatial-gap-sm)]">`);
        $.push_element($$renderer3, "span", 603, 2);
        $$renderer3.push(`</span>`);
        $.pop_element();
        $$renderer3.push(` `);
        if (searchable) {
          $$renderer3.push(`<!--[0--><div class="border-b border-muted p-[var(--reddb-spatial-inset-sm)]">`);
          $.push_element($$renderer3, "div", 610, 4);
          Input($$renderer3, {
            type: "search",
            "aria-label": `Search ${label}`,
            placeholder: "Search nodes",
            class: "w-full",
            get value() {
              return query;
            },
            set value($$value) {
              query = $$value;
              $$settled = false;
            }
          });
          $$renderer3.push(`<!----> `);
          if (query) {
            $$renderer3.push(`<!--[0--><div data-graph-search-results="" class="mt-[var(--reddb-spatial-gap-sm)] flex flex-wrap gap-[var(--reddb-spatial-gap-sm)]">`);
            $.push_element($$renderer3, "div", 619, 8);
            const each_array = $.ensure_array_like(results());
            if (each_array.length !== 0) {
              $$renderer3.push("<!--[-->");
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let node = each_array[$$index];
                ToggleButton($$renderer3, {
                  label: node.label,
                  pressed: activeFocus() === node.id,
                  allowUnpress: false,
                  onclick: () => focus(node.id)
                });
              }
            } else {
              $$renderer3.push(`<!--[!--><span class="text-sm text-ink-muted">`);
              $.push_element($$renderer3, "span", 631, 12);
              $$renderer3.push(`No matching nodes.</span>`);
              $.pop_element();
            }
            $$renderer3.push(`<!--]--></div>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (controls) {
          $$renderer3.push(`<!--[0--><div class="flex flex-wrap gap-[var(--reddb-spatial-gap-sm)] p-[var(--reddb-spatial-inset-sm)]">`);
          $.push_element($$renderer3, "div", 638, 16);
          Button($$renderer3, {
            onclick: () => zoom(zoomRatio / 1.4),
            "aria-label": "Zoom in",
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->Zoom in`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!---->`);
          Button($$renderer3, {
            onclick: () => zoom(zoomRatio * 1.4),
            "aria-label": "Zoom out",
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->Zoom out`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!---->`);
          Button($$renderer3, {
            onclick: fit,
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->Fit graph`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----></div>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (overlays().bundleSkipped) {
          $$renderer3.push(`<!--[0--><p role="status" class="p-[var(--reddb-spatial-inset-sm)] text-ink-muted">`);
          $.push_element($$renderer3, "p", 647, 30);
          $$renderer3.push(`Bundling is available for up to 1,500 edges. Showing individual edges.</p>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> <div class="relative w-full"${$.attr_style("", { height: `${height}px` })}>`);
        $.push_element($$renderer3, "div", 653, 2);
        $$renderer3.push(`<div data-graph-engine=""${$.attr("aria-hidden", engineState !== "ready")}${$.attr_class("absolute inset-0", void 0, { "invisible": engineState !== "ready" })}>`);
        $.push_element($$renderer3, "div", 654, 4);
        $$renderer3.push(`</div>`);
        $.pop_element();
        $$renderer3.push(` <svg data-graph-fallback="svg" role="group"${$.attr("aria-label", label)}${$.attr("aria-hidden", engineState === "ready")}${$.attr("viewBox", graphViewBox(width, height, { ratio: zoomRatio, ...pan }))}${$.attr_class("h-full w-full touch-none bg-[var(--reddb-color-background)]", void 0, { "invisible": engineState === "ready" })}>`);
        $.push_element($$renderer3, "svg", 668, 4);
        $$renderer3.push(`<title>`);
        $.push_element($$renderer3, "title", 679, 6);
        $$renderer3.push(`${$.escape(label)}</title>`);
        $.pop_element();
        $$renderer3.push(`<g aria-hidden="true" data-graph-groups="">`);
        $.push_element($$renderer3, "g", 680, 6);
        $$renderer3.push(`<!--[-->`);
        const each_array_1 = $.ensure_array_like(overlays().boxes);
        for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
          let box = each_array_1[$$index_1];
          $$renderer3.push(`<rect${$.attr("x", svgX({ x: box.minX }))}${$.attr("y", svgY({ y: box.minY }))}${$.attr("width", svgX({ x: box.maxX }) - svgX({ x: box.minX }))}${$.attr("height", svgY({ y: box.maxY }) - svgY({ y: box.minY }))}${$.attr("fill", box.color)} fill-opacity=".08"${$.attr("stroke", box.color)} stroke-opacity=".5">`);
          $.push_element($$renderer3, "rect", 681, 47);
          $$renderer3.push(`</rect>`);
          $.pop_element();
        }
        $$renderer3.push(`<!--]--></g>`);
        $.pop_element();
        $$renderer3.push(`<!--[-->`);
        const each_array_2 = $.ensure_array_like(focused().edges);
        for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
          let edge = each_array_2[$$index_2];
          const source = nodeById(edge.source);
          const target = nodeById(edge.target);
          $$renderer3.push(`<g data-graph-edge=""${$.attr("data-edge-id", edge.id)} role="button" tabindex="0"${$.attr("aria-label", edge.label ?? `${source.label} to ${target.label}`)}${$.attr_class($.clsx(GRAPH_FOCUS_OUTLINE))}>`);
          $.push_element($$renderer3, "g", 695, 8);
          if (overlays().paths.has(edge.id)) {
            $$renderer3.push(`<!--[0--><path${$.attr("d", graphPath(overlays().paths.get(edge.id), (point) => ({ x: svgX(point), y: svgY(point) })))} fill="none"${$.attr("stroke", edge.color)}${$.attr("stroke-width", Math.max(1, edge.weight))}>`);
            $.push_element($$renderer3, "path", 706, 43);
            $$renderer3.push(`</path>`);
            $.pop_element();
          } else {
            $$renderer3.push(`<!--[-1--><line${$.attr("x1", svgX(source))}${$.attr("y1", svgY(source))}${$.attr("x2", svgX(target))}${$.attr("y2", svgY(target))}${$.attr("stroke", edge.color)}${$.attr("stroke-width", Math.max(1, edge.weight))}>`);
            $.push_element($$renderer3, "line", 715, 12);
            $$renderer3.push(`</line>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]--></g>`);
          $.pop_element();
        }
        $$renderer3.push(`<!--]--><!--[-->`);
        const each_array_3 = $.ensure_array_like(focused().nodes);
        for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
          let node = each_array_3[$$index_3];
          $$renderer3.push(`<g data-graph-node=""${$.attr("data-focused", activeFocus() === node.id)}>`);
          $.push_element($$renderer3, "g", 726, 8);
          $$renderer3.push(`<circle${$.attr("data-node-id", node.id)}${$.attr("data-supernode-community", node.collapsedCommunity)}${$.attr("data-summary-subtree", node.collapsedSubtree)}${$.attr("data-summary-member-count", node.collapsedSubtree ? node.memberIds?.length : void 0)}${$.attr("data-focus-pulse", activeFocus() === node.id ? reducedMotion ? "held" : "active" : "none")}${$.attr("cx", svgX(node))}${$.attr("cy", svgY(node))}${$.attr("r", node.size * node.scale)}${$.attr("fill", node.color)}${$.attr("stroke", activeFocus() === node.id ? "var(--reddb-color-foreground)" : "var(--reddb-color-background)")}${$.attr("stroke-width", activeFocus() === node.id ? 3 : 1)} role="button" tabindex="0"${$.attr("aria-label", `${node.label}, community ${node.community}`)}${$.attr_class($.clsx(GRAPH_FOCUS_OUTLINE))}>`);
          $.push_element($$renderer3, "circle", 727, 10);
          $$renderer3.push(`</circle>`);
          $.pop_element();
          $$renderer3.push(`</g>`);
          $.pop_element();
        }
        $$renderer3.push(`<!--]--><g data-graph-label-layer="" aria-hidden="true">`);
        $.push_element($$renderer3, "g", 759, 6);
        $$renderer3.push(`<!--[-->`);
        const each_array_4 = $.ensure_array_like(svgLabels());
        for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
          let label2 = each_array_4[$$index_4];
          $$renderer3.push(`<text${$.attr("data-graph-node-label", label2.nodeId)}${$.attr("data-graph-edge-label", label2.edgeId)}${$.attr("x", label2.x)}${$.attr("y", label2.y)} text-anchor="middle" fill="var(--reddb-color-foreground)" class="text-xs"${$.attr_style("", { "pointer-events": "bounding-box" })}>`);
          $.push_element($$renderer3, "text", 761, 10);
          $$renderer3.push(`${$.escape(label2.text)}</text>`);
          $.pop_element();
        }
        $$renderer3.push(`<!--]--></g>`);
        $.pop_element();
        $$renderer3.push(`</svg>`);
        $.pop_element();
        $$renderer3.push(`</div>`);
        $.pop_element();
        $$renderer3.push(` <ul aria-label="Graph communities" class="m-0 flex list-none flex-wrap gap-[var(--reddb-spatial-gap-md)] border-t border-muted p-[var(--reddb-spatial-inset-sm)] text-sm">`);
        $.push_element($$renderer3, "ul", 776, 2);
        $$renderer3.push(`<!--[-->`);
        const each_array_5 = $.ensure_array_like(communities());
        for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
          let community = each_array_5[$$index_5];
          $$renderer3.push(`<li class="flex items-center gap-[var(--reddb-spatial-gap-sm)]">`);
          $.push_element($$renderer3, "li", 781, 6);
          $$renderer3.push(`<span aria-hidden="true" class="inline-block size-2 rounded-full"${$.attr_style("", { background: community.color })}>`);
          $.push_element($$renderer3, "span", 782, 8);
          $$renderer3.push(`</span>`);
          $.pop_element();
          $$renderer3.push(` ${$.escape(community.label)} (${$.escape(community.nodes.length)})</li>`);
          $.pop_element();
        }
        $$renderer3.push(`<!--]--></ul>`);
        $.pop_element();
        $$renderer3.push(` `);
        if (showDetails && selectedInteraction) {
          $$renderer3.push(`<!--[0--><aside data-graph-details="" aria-live="polite" class="border-t border-muted p-[var(--reddb-spatial-inset-sm)] text-sm">`);
          $.push_element($$renderer3, "aside", 793, 4);
          $$renderer3.push(`<strong>`);
          $.push_element($$renderer3, "strong", 798, 6);
          $$renderer3.push(`${$.escape(selectedInteraction.kind === "node" ? "Node" : "Edge")}
        ${$.escape(selectedInteraction.id)}</strong>`);
          $.pop_element();
          $$renderer3.push(` `);
          if (selectedInteraction.metadata) {
            $$renderer3.push(`<!--[0--><pre class="mt-[var(--reddb-spatial-gap-sm)] overflow-auto whitespace-pre-wrap text-xs">`);
            $.push_element($$renderer3, "pre", 803, 8);
            $$renderer3.push(`${$.escape(JSON.stringify(selectedInteraction.metadata, null, 2))}</pre>`);
            $.pop_element();
          } else {
            $$renderer3.push(`<!--[-1--><span class="ml-[var(--reddb-spatial-gap-sm)] text-ink-muted">`);
            $.push_element($$renderer3, "span", 810, 8);
            $$renderer3.push(`No metadata</span>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]--></aside>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></section>`);
        $.pop_element();
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
    },
    Graph
  );
}
Graph.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Graph_default = Graph;
export {
  GRAPH_COLOR_TOKENS,
  GRAPH_EDGE_COLOR_TOKEN,
  GRAPH_EDGE_LABEL_MAX_LENGTH,
  GRAPH_ENGINE_STAGE_PADDING,
  GRAPH_FOCUSED_SCALE,
  GRAPH_FOCUS_PULSE_SCALE,
  GRAPH_LAYOUT_GRAVITY,
  GRAPH_LAYOUT_ITERATIONS_PER_NODE,
  GRAPH_LAYOUT_MAX_ITERATIONS,
  GRAPH_LAYOUT_MIN_AXIS_FILL,
  GRAPH_LAYOUT_MIN_ITERATIONS,
  GRAPH_LAYOUT_SCALING_RATIO,
  GRAPH_MUTED_COLOR_TOKEN,
  GRAPH_NEIGHBOUR_LABEL_LIMIT,
  GRAPH_NEIGHBOUR_SCALE,
  GRAPH_REST_SCALE,
  GRAPH_SUPERNODE_BASE_SIZE,
  GRAPH_SUPERNODE_MEMBER_SCALE,
  analyseGraphStructure,
  applyGraphLevelOfDetail2 as applyGraphLevelOfDetail,
  collapseGraphCommunities2 as collapseGraphCommunities,
  countGraphEdgeCrossings,
  countGraphNodeOverlapRatio,
  Graph_default as default,
  deriveGraphLevelOfDetail,
  detectGraphCommunities2 as detectGraphCommunities,
  filterGraphBackbone,
  graphNormalizedStress,
  groupGraphCommunities2 as groupGraphCommunities,
  layoutGraphByCentrality,
  layoutGraphBySparseStress2 as layoutGraphBySparseStress,
  partitionGraphByCentrality,
  rankGraphByBetweenness,
  reduceGraphFocus2 as reduceGraphFocus,
  searchGraphNodes2 as searchGraphNodes,
  shapeGraphData2 as shapeGraphData
};
