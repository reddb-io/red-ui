import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Input, ToggleButton, Button } from "@reddb-io/design-system/base";
import { onMount, tick, untrack } from "svelte";
import { warnDeprecated } from "@reddb-io/design-system/base";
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
var root = $.from_html(`<span class="text-sm text-ink-muted">No matching nodes.</span>`);
var root_1 = $.from_html(`<div data-graph-search-results="" class="mt-[var(--reddb-spatial-gap-sm)] flex flex-wrap gap-[var(--reddb-spatial-gap-sm)]"></div>`);
var root_2 = $.from_html(`<div class="border-b border-muted p-[var(--reddb-spatial-inset-sm)]"><!> <!></div>`);
var root_3 = $.from_html(`<div class="flex flex-wrap gap-[var(--reddb-spatial-gap-sm)] p-[var(--reddb-spatial-inset-sm)]"><!><!><!></div>`);
var root_4 = $.from_html(`<p role="status" class="p-[var(--reddb-spatial-inset-sm)] text-ink-muted">Bundling is available for up to 1,500 edges. Showing individual edges.</p>`);
var root_5 = $.from_svg(`<rect fill-opacity=".08" stroke-opacity=".5"></rect>`);
var root_6 = $.from_svg(`<path fill="none"></path>`);
var root_7 = $.from_svg(`<line></line>`);
var root_8 = $.from_svg(`<g data-graph-edge="" role="button" tabindex="0"><!></g>`);
var root_9 = $.from_svg(`<g data-graph-node=""><circle role="button" tabindex="0"></circle></g>`);
var root_10 = $.from_svg(`<text text-anchor="middle" fill="var(--reddb-color-foreground)" class="text-xs"> </text>`);
var root_11 = $.from_html(`<li class="flex items-center gap-[var(--reddb-spatial-gap-sm)]"><span aria-hidden="true" class="inline-block size-2 rounded-full"></span> </li>`);
var root_12 = $.from_html(`<pre class="mt-[var(--reddb-spatial-gap-sm)] overflow-auto whitespace-pre-wrap text-xs"> </pre>`);
var root_13 = $.from_html(`<span class="ml-[var(--reddb-spatial-gap-sm)] text-ink-muted">No metadata</span>`);
var root_14 = $.from_html(`<aside data-graph-details="" aria-live="polite" class="border-t border-muted p-[var(--reddb-spatial-inset-sm)] text-sm"><strong> </strong> <!></aside>`);
var root_15 = $.from_html(`<section data-ds-graph=""><span data-graph-density-probe="" aria-hidden="true" class="pointer-events-none invisible absolute start-0 top-0 h-0 w-[var(--reddb-spatial-gap-sm)]"></span> <!> <!> <!> <div class="relative w-full"><div data-graph-engine=""></div> <svg data-graph-fallback="svg" role="group"><title> </title><g aria-hidden="true" data-graph-groups=""></g><!><!><g data-graph-label-layer="" aria-hidden="true"></g></svg></div> <ul aria-label="Graph communities" class="m-0 flex list-none flex-wrap gap-[var(--reddb-spatial-gap-md)] border-t border-muted p-[var(--reddb-spatial-inset-sm)] text-sm"></ul> <!></section>`);
function Graph($$anchor, $$props) {
  $.push($$props, true);
  const GRAPH_FOCUS_OUTLINE = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";
  let label = $.prop($$props, "label", 3, "Network graph"), width = $.prop($$props, "width", 3, 640), height = $.prop($$props, "height", 3, 400), renderer = $.prop($$props, "renderer", 3, "auto"), grouped = $.prop($$props, "grouped", 3, false), bundled = $.prop($$props, "bundled", 3, false), controls = $.prop($$props, "controls", 3, false), searchable = $.prop($$props, "searchable", 3, true), collapsedCommunities = $.prop($$props, "collapsedCommunities", 19, () => []), layout = $.prop($$props, "layout", 3, "stress"), layoutSeed = $.prop($$props, "layoutSeed", 3, 0), showDetails = $.prop($$props, "showDetails", 3, false), className = $.prop($$props, "class", 3, "");
  let query = $.state("");
  let zoomRatio = $.state(1);
  let pan = $.state($.proxy({ x: 0, y: 0 }));
  let hovered = $.state(null);
  let svgRoot;
  onMount(() => attachGraphViewport(
    svgRoot,
    () => ({
      width: width(),
      height: height(),
      view: { ratio: $.get(zoomRatio), ...$.get(pan) }
    }),
    (view) => {
      $.set(zoomRatio, view.ratio, true);
      $.set(pan, { x: view.x, y: view.y }, true);
    }
  ));
  function zoom(next) {
    $.set(zoomRatio, graphZoomRatio(next), true);
    $.get(controller)?.zoom($.get(zoomRatio));
  }
  function fit() {
    $.set(pan, { x: 0, y: 0 }, true);
    $.set(zoomRatio, 1);
    $.get(controller)?.fit();
  }
  let localFocus = $.state(null);
  let engineState = $.state("loading");
  let engineHost;
  let graphRoot;
  let controller = $.state(void 0);
  let reducedMotion = $.state(false);
  let nodeMargin = $.state(4);
  let localCollapsedCommunities = $.state($.proxy(untrack(() => new Set(collapsedCommunities()))));
  let localExpandedSubtrees = $.state($.proxy(/* @__PURE__ */ new Set()));
  let selectedInteraction = $.state(void 0);
  const shaped = $.derived(() => shapeGraphData($$props.data));
  const detected = $.derived(() => detectGraphCommunities($.get(shaped), { seed: layoutSeed() }));
  const communities = $.derived(() => groupGraphCommunities($.get(detected).nodes));
  const collapsed = $.derived(() => collapseGraphCommunities($.get(detected), $.get(localCollapsedCommunities)));
  const arrangement = $.derived(() => layoutGraphBySparseStress($.get(collapsed), {
    seed: layoutSeed(),
    hubCount: $$props.hubCount,
    viewport: {
      width: width(),
      height: height(),
      padding: 40,
      nodeMargin: $.get(nodeMargin)
    },
    nodeMargin: $.get(nodeMargin)
  }));
  const detail = $.derived(() => applyGraphLevelOfDetail($.get(arrangement).data, $.get(arrangement).parentByNode, {
    width: width(),
    height: height(),
    padding: 40,
    expandedSubtrees: $.get(localExpandedSubtrees)
  }));
  const visible = $.derived(() => $.get(detail).data);
  const overlays = $.derived(() => graphOverlays($.get(visible), { grouped: grouped(), bundled: bundled() }));
  const results = $.derived(() => searchGraphNodes($.get(visible).nodes, $.get(query)));
  const activeFocus = $.derived(() => $$props.focusedNode === void 0 ? $.get(localFocus) : $$props.focusedNode);
  const focused = $.derived(() => reduceGraphFocus($.get(visible), $.get(activeFocus) ?? $.get(hovered), 0, {
    width: width(),
    height: height(),
    padding: 40,
    nodeMargin: $.get(nodeMargin)
  }));
  function nodeById(id) {
    return $.get(visible).nodes.find((node) => node.id === id);
  }
  function svgX(node) {
    return (node.x + 1) / 2 * (width() - 80) + 40;
  }
  function svgY(node) {
    return (node.y + 1) / 2 * (height() - 80) + 40;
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
    const circles = $.get(focused).nodes.map((node) => ({
      x: svgX(node),
      y: svgY(node),
      radius: node.size * node.scale + 3
    }));
    const occupied = [];
    const labels = [];
    const fits = (box) => {
      if (box.left < 4 || box.right > width() - 4 || box.top < 4 || box.bottom > height() - 4) {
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
        for (let y = 18; y <= height() - 8 && !placement; y += 18) {
          for (let x = labelWidth / 2 + 6; x <= width() - labelWidth / 2 - 6; x += 18) {
            const box = labelBox(text, x, y);
            if (fits(box)) placement = { x, y, box };
          }
        }
      }
      if (!placement) return;
      occupied.push(placement.box);
      labels.push({ key, text, ...placement, ...identity });
    };
    const degrees = new Map($.get(visible).nodes.map((node) => [node.id, 0]));
    for (const edge of $.get(visible).edges) {
      degrees.set(edge.source, (degrees.get(edge.source) ?? 0) + 1);
      degrees.set(edge.target, (degrees.get(edge.target) ?? 0) + 1);
    }
    const nodePriority = $.get(focused).nodes.filter((node) => node.showLabel).map((node, index) => ({ node, index })).sort((left, right) => {
      if (left.node.id === $.get(activeFocus)) return -1;
      if (right.node.id === $.get(activeFocus)) return 1;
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
      accept(`node:${node.id}`, node.label, candidates, { nodeId: node.id }, node.id === $.get(activeFocus));
    }
    for (const edge of $.get(focused).edges) {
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
    const item = kind === "node" ? $.get(visible).nodes.find((node) => node.id === id) : $.get(visible).edges.find((edge) => edge.id === id);
    if (!item) return;
    const event = {
      kind,
      action,
      id,
      ...item.metadata === void 0 ? {} : { metadata: item.metadata }
    };
    $.set(selectedInteraction, event, true);
    $$props.oninteraction?.(event);
    $$props.onInteraction?.(event);
  }
  $.user_effect(() => {
    if ($$props.onFocusedNode) warnDeprecated("Graph", "onFocusedNode", "onfocusednodechange");
    if ($$props.onCollapsedCommunitiesChange) {
      warnDeprecated("Graph", "onCollapsedCommunitiesChange", "oncollapsedcommunitieschange");
    }
    if ($$props.onInteraction) warnDeprecated("Graph", "onInteraction", "oninteraction");
  });
  function expandCommunity(community) {
    const next = new Set($.get(localCollapsedCommunities));
    next.delete(community);
    $.set(localCollapsedCommunities, next, true);
    $$props.oncollapsedcommunitieschange?.([...next]);
    $$props.onCollapsedCommunitiesChange?.([...next]);
  }
  function expandSubtree(subtree) {
    const next = new Set($.get(localExpandedSubtrees));
    next.add(subtree);
    $.set(localExpandedSubtrees, next, true);
  }
  function focus(id) {
    $.set(localFocus, id, true);
    $.get(controller)?.focusNode(id);
    $$props.onfocusednodechange?.(id);
    $$props.onFocusedNode?.(id);
    if (id !== null && !$.get(reducedMotion)) void pulseSvgNode(id);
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
  $.user_effect(() => {
    $.get(controller)?.setData($.get(visible), { layout: layout(), grouped: grouped(), bundled: bundled() });
  });
  let densityProbe;
  onMount(() => {
    const updateNodeMargin = () => {
      const width2 = densityProbe.getBoundingClientRect().width;
      if (width2 > 0) $.set(nodeMargin, width2, true);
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
      $.set(reducedMotion, preference.matches, true);
    };
    update();
    preference.addEventListener?.("change", update);
    return () => preference.removeEventListener?.("change", update);
  });
  $.user_effect(() => {
    $.get(controller)?.focusNode($.get(activeFocus) ?? null);
  });
  onMount(() => {
    if (renderer() === "svg") {
      $.set(engineState, "fallback");
      return;
    }
    let active = true;
    void import("./graph-engine.js").then(({ mountGraphEngine }) => {
      if (!active) return;
      $.set(
        controller,
        mountGraphEngine(
          engineHost,
          $.get(visible),
          (kind, id) => {
            interaction(kind, "click", id);
            if (kind !== "node") return;
            const node = nodeById(id);
            if (node.collapsedSubtree) expandSubtree(node.collapsedSubtree);
            else if (node.collapsedCommunity) expandCommunity(node.collapsedCommunity);
            else focus(id);
          },
          { layout: layout(), grouped: grouped(), bundled: bundled() }
        ),
        true
      );
      $.get(controller).focusNode($.get(activeFocus) ?? null);
      $.set(engineState, "ready");
    }).catch(() => {
      if (active) $.set(engineState, "fallback");
    });
    return () => {
      active = false;
      $.get(controller)?.destroy();
      $.set(controller, void 0);
    };
  });
  var section = root_15();
  var span = $.child(section);
  $.bind_this(span, ($$value) => densityProbe = $$value, () => densityProbe);
  var node_1 = $.sibling(span, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var div = root_2();
      var node_2 = $.child(div);
      {
        let $0 = $.derived(() => `Search ${label()}`);
        Input(node_2, {
          type: "search",
          get "aria-label"() {
            return $.get($0);
          },
          placeholder: "Search nodes",
          class: "w-full",
          get value() {
            return $.get(query);
          },
          set value($$value) {
            $.set(query, $$value, true);
          }
        });
      }
      var node_3 = $.sibling(node_2, 2);
      {
        var consequent = ($$anchor3) => {
          var div_1 = root_1();
          $.each(
            div_1,
            21,
            () => $.get(results),
            (node) => node.id,
            ($$anchor4, node) => {
              {
                let $0 = $.derived(() => $.get(activeFocus) === $.get(node).id);
                ToggleButton($$anchor4, {
                  get label() {
                    return $.get(node).label;
                  },
                  get pressed() {
                    return $.get($0);
                  },
                  allowUnpress: false,
                  onclick: () => focus($.get(node).id)
                });
              }
            },
            ($$anchor4) => {
              var span_1 = root();
              $.append($$anchor4, span_1);
            }
          );
          $.reset(div_1);
          $.append($$anchor3, div_1);
        };
        $.if(node_3, ($$render) => {
          if ($.get(query)) $$render(consequent);
        });
      }
      $.reset(div);
      $.append($$anchor2, div);
    };
    $.if(node_1, ($$render) => {
      if (searchable()) $$render(consequent_1);
    });
  }
  var node_4 = $.sibling(node_1, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var div_2 = root_3();
      var node_5 = $.child(div_2);
      Button(node_5, {
        onclick: () => zoom($.get(zoomRatio) / 1.4),
        "aria-label": "Zoom in",
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_1 = $.text("Zoom in");
          $.append($$anchor3, text_1);
        },
        $$slots: { default: true }
      });
      var node_6 = $.sibling(node_5);
      Button(node_6, {
        onclick: () => zoom($.get(zoomRatio) * 1.4),
        "aria-label": "Zoom out",
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_2 = $.text("Zoom out");
          $.append($$anchor3, text_2);
        },
        $$slots: { default: true }
      });
      var node_7 = $.sibling(node_6);
      Button(node_7, {
        onclick: fit,
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_3 = $.text("Fit graph");
          $.append($$anchor3, text_3);
        },
        $$slots: { default: true }
      });
      $.reset(div_2);
      $.append($$anchor2, div_2);
    };
    $.if(node_4, ($$render) => {
      if (controls()) $$render(consequent_2);
    });
  }
  var node_8 = $.sibling(node_4, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var p = root_4();
      $.append($$anchor2, p);
    };
    $.if(node_8, ($$render) => {
      if ($.get(overlays).bundleSkipped) $$render(consequent_3);
    });
  }
  var div_3 = $.sibling(node_8, 2);
  let styles;
  var div_4 = $.child(div_3);
  let classes;
  $.bind_this(div_4, ($$value) => engineHost = $$value, () => engineHost);
  var svg = $.sibling(div_4, 2);
  let classes_1;
  var title = $.child(svg);
  var text_4 = $.only_child(title, true);
  var g = $.sibling(title);
  $.each(g, 21, () => $.get(overlays).boxes, (box) => box.id, ($$anchor2, box) => {
    var rect = root_5();
    $.template_effect(
      ($0, $1, $2, $3) => {
        $.set_attribute(rect, "x", $0);
        $.set_attribute(rect, "y", $1);
        $.set_attribute(rect, "width", $2);
        $.set_attribute(rect, "height", $3);
        $.set_attribute(rect, "fill", $.get(box).color);
        $.set_attribute(rect, "stroke", $.get(box).color);
      },
      [
        () => svgX({ x: $.get(box).minX }),
        () => svgY({ y: $.get(box).minY }),
        () => svgX({ x: $.get(box).maxX }) - svgX({ x: $.get(box).minX }),
        () => svgY({ y: $.get(box).maxY }) - svgY({ y: $.get(box).minY })
      ]
    );
    $.append($$anchor2, rect);
  });
  $.reset(g);
  var node_9 = $.sibling(g);
  $.each(node_9, 17, () => $.get(focused).edges, (edge) => edge.id, ($$anchor2, edge) => {
    const source = $.derived(() => nodeById($.get(edge).source));
    const target = $.derived(() => nodeById($.get(edge).target));
    var g_1 = root_8();
    $.set_class(g_1, 0, $.clsx(GRAPH_FOCUS_OUTLINE));
    var node_10 = $.child(g_1);
    {
      var consequent_4 = ($$anchor3) => {
        var path = root_6();
        $.template_effect(
          ($0, $1) => {
            $.set_attribute(path, "d", $0);
            $.set_attribute(path, "stroke", $.get(edge).color);
            $.set_attribute(path, "stroke-width", $1);
          },
          [
            () => graphPath($.get(overlays).paths.get($.get(edge).id), (point) => ({ x: svgX(point), y: svgY(point) })),
            () => Math.max(1, $.get(edge).weight)
          ]
        );
        $.append($$anchor3, path);
      };
      var d = $.derived(() => $.get(overlays).paths.has($.get(edge).id));
      var alternate = ($$anchor3) => {
        var line = root_7();
        $.template_effect(
          ($0, $1, $2, $3, $4) => {
            $.set_attribute(line, "x1", $0);
            $.set_attribute(line, "y1", $1);
            $.set_attribute(line, "x2", $2);
            $.set_attribute(line, "y2", $3);
            $.set_attribute(line, "stroke", $.get(edge).color);
            $.set_attribute(line, "stroke-width", $4);
          },
          [
            () => svgX($.get(source)),
            () => svgY($.get(source)),
            () => svgX($.get(target)),
            () => svgY($.get(target)),
            () => Math.max(1, $.get(edge).weight)
          ]
        );
        $.append($$anchor3, line);
      };
      $.if(node_10, ($$render) => {
        if ($.get(d)) $$render(consequent_4);
        else $$render(alternate, -1);
      });
    }
    $.reset(g_1);
    $.template_effect(() => {
      $.set_attribute(g_1, "data-edge-id", $.get(edge).id);
      $.set_attribute(g_1, "aria-label", $.get(edge).label ?? `${$.get(source).label} to ${$.get(target).label}`);
    });
    $.delegated("click", g_1, (event) => handleEdgeClick(event, $.get(edge).id));
    $.event("focus", g_1, () => interaction("edge", "focus", $.get(edge).id));
    $.delegated("keydown", g_1, (event) => handleEdgeKeydown(event, $.get(edge).id));
    $.append($$anchor2, g_1);
  });
  var node_11 = $.sibling(node_9);
  $.each(node_11, 17, () => $.get(focused).nodes, (node) => node.id, ($$anchor2, node) => {
    var g_2 = root_9();
    var circle_1 = $.child(g_2);
    $.set_class(circle_1, 0, $.clsx(GRAPH_FOCUS_OUTLINE));
    $.reset(g_2);
    $.template_effect(
      ($0, $1) => {
        $.set_attribute(g_2, "data-focused", $.get(activeFocus) === $.get(node).id);
        $.set_attribute(circle_1, "data-node-id", $.get(node).id);
        $.set_attribute(circle_1, "data-supernode-community", $.get(node).collapsedCommunity);
        $.set_attribute(circle_1, "data-summary-subtree", $.get(node).collapsedSubtree);
        $.set_attribute(circle_1, "data-summary-member-count", $.get(node).collapsedSubtree ? $.get(node).memberIds?.length : void 0);
        $.set_attribute(circle_1, "data-focus-pulse", $.get(activeFocus) === $.get(node).id ? $.get(reducedMotion) ? "held" : "active" : "none");
        $.set_attribute(circle_1, "cx", $0);
        $.set_attribute(circle_1, "cy", $1);
        $.set_attribute(circle_1, "r", $.get(node).size * $.get(node).scale);
        $.set_attribute(circle_1, "fill", $.get(node).color);
        $.set_attribute(circle_1, "stroke", $.get(activeFocus) === $.get(node).id ? "var(--reddb-color-foreground)" : "var(--reddb-color-background)");
        $.set_attribute(circle_1, "stroke-width", $.get(activeFocus) === $.get(node).id ? 3 : 1);
        $.set_attribute(circle_1, "aria-label", `${$.get(node).label}, community ${$.get(node).community}`);
      },
      [() => svgX($.get(node)), () => svgY($.get(node))]
    );
    $.event("pointerenter", circle_1, () => $.set(hovered, $.get(node).id, true));
    $.event("pointerleave", circle_1, () => $.set(hovered, null));
    $.delegated("click", circle_1, (event) => handleNodeClick(event, $.get(node).id));
    $.event("focus", circle_1, () => handleNodeFocus($.get(node).id));
    $.delegated("keydown", circle_1, (event) => handleNodeKeydown(event, $.get(node).id));
    $.append($$anchor2, g_2);
  });
  var g_3 = $.sibling(node_11);
  $.each(g_3, 21, () => $.get(svgLabels), (label2) => label2.key, ($$anchor2, label2, $$index_4, $$array) => {
    var text_5 = root_10();
    $.set_style(text_5, "", {}, { "pointer-events": "bounding-box" });
    var text_6 = $.only_child(text_5, true);
    $.template_effect(() => {
      $.set_attribute(text_5, "data-graph-node-label", $.get(label2).nodeId);
      $.set_attribute(text_5, "data-graph-edge-label", $.get(label2).edgeId);
      $.set_attribute(text_5, "x", $.get(label2).x);
      $.set_attribute(text_5, "y", $.get(label2).y);
      $.set_text(text_6, $.get(label2).text);
    });
    $.append($$anchor2, text_5);
  });
  $.reset(g_3);
  $.reset(svg);
  $.bind_this(svg, ($$value) => svgRoot = $$value, () => svgRoot);
  $.reset(div_3);
  var ul = $.sibling(div_3, 2);
  $.each(ul, 21, () => $.get(communities), (community) => community.id, ($$anchor2, community) => {
    var li = root_11();
    var span_2 = $.child(li);
    let styles_1;
    var text_7 = $.sibling(span_2);
    $.reset(li);
    $.template_effect(() => {
      styles_1 = $.set_style(span_2, "", styles_1, { background: $.get(community).color });
      $.set_text(text_7, ` ${$.get(community).label ?? ""} (${$.get(community).nodes.length ?? ""})`);
    });
    $.append($$anchor2, li);
  });
  $.reset(ul);
  var node_12 = $.sibling(ul, 2);
  {
    var consequent_6 = ($$anchor2) => {
      var aside = root_14();
      var strong = $.child(aside);
      var text_8 = $.only_child(strong);
      var node_13 = $.sibling(strong, 2);
      {
        var consequent_5 = ($$anchor3) => {
          var pre = root_12();
          var text_9 = $.only_child(pre, true);
          $.template_effect(($0) => $.set_text(text_9, $0), [
            () => JSON.stringify($.get(selectedInteraction).metadata, null, 2)
          ]);
          $.append($$anchor3, pre);
        };
        var alternate_1 = ($$anchor3) => {
          var span_3 = root_13();
          $.append($$anchor3, span_3);
        };
        $.if(node_13, ($$render) => {
          if ($.get(selectedInteraction).metadata) $$render(consequent_5);
          else $$render(alternate_1, -1);
        });
      }
      $.reset(aside);
      $.template_effect(() => $.set_text(text_8, `${$.get(selectedInteraction).kind === "node" ? "Node" : "Edge"}
        ${$.get(selectedInteraction).id ?? ""}`));
      $.append($$anchor2, aside);
    };
    $.if(node_12, ($$render) => {
      if (showDetails() && $.get(selectedInteraction)) $$render(consequent_6);
    });
  }
  $.reset(section);
  $.bind_this(section, ($$value) => graphRoot = $$value, () => graphRoot);
  $.template_effect(
    ($0, $1) => {
      $.set_attribute(section, "data-graph-layout", layout());
      $.set_attribute(section, "data-node-limit", $.get(detail).nodeLimit);
      $.set_attribute(section, "data-visible-node-count", $.get(visible).nodes.length);
      $.set_attribute(section, "data-engine-state", $.get(engineState));
      $.set_attribute(section, "data-node-margin", $.get(nodeMargin));
      $.set_attribute(section, "aria-label", label());
      $.set_class(section, 1, $0);
      styles = $.set_style(div_3, "", styles, { height: `${height()}px` });
      $.set_attribute(div_4, "aria-hidden", $.get(engineState) !== "ready");
      classes = $.set_class(div_4, 1, "absolute inset-0", null, classes, { invisible: $.get(engineState) !== "ready" });
      $.set_attribute(svg, "aria-label", label());
      $.set_attribute(svg, "aria-hidden", $.get(engineState) === "ready");
      $.set_attribute(svg, "viewBox", $1);
      classes_1 = $.set_class(svg, 0, "h-full w-full touch-none bg-[var(--reddb-color-background)]", null, classes_1, { invisible: $.get(engineState) === "ready" });
      $.set_text(text_4, label());
    },
    [
      () => $.clsx(`relative w-full min-w-0 overflow-hidden rounded-lg border border-muted bg-transparent text-foreground ${className()}`.trim()),
      () => graphViewBox(width(), height(), { ratio: $.get(zoomRatio), ...$.get(pan) })
    ]
  );
  $.delegated("click", svg, () => focus(null));
  $.append($$anchor, section);
  $.pop();
}
$.delegate(["click", "keydown"]);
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
  Graph as default,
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
