WorkflowDiagram[$.FILENAME] = "kits/data/src/WorkflowDiagram.svelte";
import * as $ from "svelte/internal/server";
import { operationalView } from "./operational.variants.js";
import SceneViewport from "./SceneViewport.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import { operationalToneInk } from "./operational.js";
import { workflowLayout, workflowFocus, workflowNodeLabel } from "./workflow.js";
import { ink, mutedInk, surface, edge, seriesColor, short } from "./visualization.js";
function WorkflowDiagram($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        data,
        direction = "right",
        selected = null,
        focused = null,
        interactive = false,
        playing = false,
        size = "md",
        onselectedchange,
        class: className
      } = $$props;
      let host = void 0;
      let allowed = false;
      let unit = 0;
      const scene = $.derived(() => workflowLayout(data, direction, unit || 32));
      const focus = $.derived(() => workflowFocus(scene(), focused));
      const visual = operationalView();
      $$renderer2.push(`<div data-workflow-diagram=""${$.attr_class($.clsx(visual.scene({ class: className })))}>`);
      $.push_element($$renderer2, "div", 54, 0);
      $$renderer2.push(`<span aria-hidden="true"${$.attr_class($.clsx(visual.probe()))}>`);
      $.push_element($$renderer2, "span", 59, 2);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(` <p${$.attr_class($.clsx(visual.caption()))}>`);
      $.push_element($$renderer2, "p", 61, 2);
      $$renderer2.push(`${$.escape(label)}</p>`);
      $.pop_element();
      $$renderer2.push(` `);
      SceneViewport($$renderer2, {
        label,
        contentWidth: scene().width,
        contentHeight: scene().height,
        focus: focus(),
        size,
        children: $.prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<svg${$.attr("width", scene().width)}${$.attr("height", scene().height)} role="group"${$.attr("aria-label", label)}>`);
          $.push_element($$renderer3, "svg", 68, 5);
          $$renderer3.push(`<title>`);
          $.push_element($$renderer3, "title", 73, 7);
          $$renderer3.push(`${$.escape(label)}</title>`);
          $.pop_element();
          $$renderer3.push(`<!--[-->`);
          const each_array = $.ensure_array_like(scene().edges);
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let channel = each_array[$$index];
            Mark($$renderer3, {
              id: channel.id,
              label: `${channel.label}: ${channel.source} \u2192 ${channel.target}`,
              selected: selected ?? void 0,
              onselect: interactive ? onselectedchange : void 0,
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<path${$.attr("d", channel.path)} fill="none"${$.attr("stroke", selected === channel.id ? ink : mutedInk)}${$.attr("stroke-width", selected === channel.id ? 2 : 1.25)}>`);
                $.push_element($$renderer4, "path", 78, 11);
                $$renderer4.push(`</path>`);
                $.pop_element();
                $$renderer4.push(`<path${$.attr("d", channel.arrow)} fill="none"${$.attr("stroke", selected === channel.id ? ink : mutedInk)}>`);
                $.push_element($$renderer4, "path", 83, 12);
                $$renderer4.push(`</path>`);
                $.pop_element();
                if (channel.bus) {
                  $$renderer4.push(`<!--[0--><text${$.attr("x", channel.labelX)}${$.attr("y", channel.labelY)} text-anchor="middle"${$.attr("fill", mutedInk)}${$.attr_class($.clsx(visual.nodeText()))}>`);
                  $.push_element($$renderer4, "text", 87, 29);
                  $$renderer4.push(`${$.escape(channel.channel === 0 ? short(channel.bus, 9) : "")}</text>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]-->`);
                if (channel.active && playing && allowed) {
                  $$renderer4.push(`<!--[0--><g aria-hidden="true">`);
                  $.push_element($$renderer4, "g", 94, 60);
                  $$renderer4.push(`<animateMotion dur="2s" repeatCount="indefinite"${$.attr("path", channel.path)}>`);
                  $.push_element($$renderer4, "animateMotion", 96, 15);
                  $$renderer4.push(`</animateMotion>`);
                  $.pop_element();
                  $$renderer4.push(`<circle r="3"${$.attr("fill", seriesColor(1))}>`);
                  $.push_element($$renderer4, "circle", 100, 16);
                  $$renderer4.push(`</circle>`);
                  $.pop_element();
                  if (channel.packetLabel) {
                    $$renderer4.push(`<!--[0--><text y="-8"${$.attr("fill", ink)}${$.attr_class($.clsx(visual.nodeText()))}>`);
                    $.push_element($$renderer4, "text", 103, 41);
                    $$renderer4.push(`${$.escape(short(channel.packetLabel, 12))}</text>`);
                    $.pop_element();
                  } else {
                    $$renderer4.push("<!--[-1-->");
                  }
                  $$renderer4.push(`<!--]--></g>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]-->`);
              }),
              $$slots: { default: true }
            });
          }
          $$renderer3.push(`<!--]--><!--[-->`);
          const each_array_1 = $.ensure_array_like(scene().nodes);
          for (let $$index_2 = 0, $$length = each_array_1.length; $$index_2 < $$length; $$index_2++) {
            let node = each_array_1[$$index_2];
            Mark($$renderer3, {
              id: node.id,
              label: workflowNodeLabel(node),
              selected: selected ?? void 0,
              onselect: interactive ? onselectedchange : void 0,
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<rect${$.attr("x", node.x)}${$.attr("y", node.y)}${$.attr("width", node.width)}${$.attr("height", node.height)}${$.attr("rx", node.paint.radius)}${$.attr("fill", surface)}${$.attr("stroke", selected === node.id ? ink : mutedInk)}${$.attr("stroke-width", selected === node.id ? 2 : 1)}>`);
                $.push_element($$renderer4, "rect", 115, 11);
                $$renderer4.push(`</rect>`);
                $.pop_element();
                $$renderer4.push(`<text${$.attr("x", node.x + node.paint.inset)}${$.attr("y", node.y + node.paint.labelY)}${$.attr("fill", ink)}${$.attr_class($.clsx(visual.nodeTitle()))}>`);
                $.push_element($$renderer4, "text", 124, 12);
                $$renderer4.push(`${$.escape(node.paint.label)}</text>`);
                $.pop_element();
                $$renderer4.push(`<text${$.attr("x", node.x + node.paint.inset)}${$.attr("y", node.y + node.paint.stateY)}${$.attr("fill", operationalToneInk(node.tone) ?? mutedInk)}${$.attr_class($.clsx(visual.nodeText()))}>`);
                $.push_element($$renderer4, "text", 129, 11);
                $$renderer4.push(`${$.escape(short(node.state, 24))}</text>`);
                $.pop_element();
                if (node.description) {
                  $$renderer4.push(`<!--[0--><text${$.attr("x", node.x + node.paint.inset)}${$.attr("y", node.y + node.paint.descriptionY)}${$.attr("fill", mutedInk)}${$.attr_class($.clsx(visual.nodeText()))}>`);
                  $.push_element($$renderer4, "text", 134, 33);
                  $$renderer4.push(`${$.escape(node.paint.description)}</text>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]-->`);
                if (node.percent !== null) {
                  $$renderer4.push(`<!--[0--><rect${$.attr("x", node.x + node.paint.inset)}${$.attr("y", node.y + node.paint.progressY)}${$.attr("width", node.width - node.paint.inset * 2)}${$.attr("height", node.paint.trackHeight)}${$.attr("fill", edge)}>`);
                  $.push_element($$renderer4, "rect", 139, 45);
                  $$renderer4.push(`</rect>`);
                  $.pop_element();
                  $$renderer4.push(`<rect${$.attr("x", node.x + node.paint.inset)}${$.attr("y", node.y + node.paint.progressY)}${$.attr("width", (node.width - node.paint.inset * 2) * node.percent / 100)}${$.attr("height", node.paint.trackHeight)}${$.attr("fill", ink)}>`);
                  $.push_element($$renderer4, "rect", 145, 14);
                  $$renderer4.push(`</rect>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]--><!--[-->`);
                const each_array_2 = $.ensure_array_like(node.portPositions);
                for (let $$index_1 = 0, $$length2 = each_array_2.length; $$index_1 < $$length2; $$index_1++) {
                  let port = each_array_2[$$index_1];
                  $$renderer4.push(`<circle${$.attr("cx", port.x)}${$.attr("cy", port.y)} r="3"${$.attr("fill", surface)}${$.attr("stroke", mutedInk)}>`);
                  $.push_element($$renderer4, "circle", 151, 63);
                  $$renderer4.push(`<title>`);
                  $.push_element($$renderer4, "title", 156, 32);
                  $$renderer4.push(`${$.escape(port.label)}</title>`);
                  $.pop_element();
                  $$renderer4.push(`</circle>`);
                  $.pop_element();
                }
                $$renderer4.push(`<!--]-->`);
              }),
              $$slots: { default: true }
            });
          }
          $$renderer3.push(`<!--]--></svg>`);
          $.pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> <ul${$.attr_class($.clsx(visual.srOnly()))}${$.attr("aria-label", `${label} tasks`)}>`);
      $.push_element($$renderer2, "ul", 161, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array_3 = $.ensure_array_like(data.nodes);
      for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
        let node = each_array_3[$$index_3];
        $$renderer2.push(`<li>`);
        $.push_element($$renderer2, "li", 162, 40);
        $$renderer2.push(`${$.escape(node.label)}: ${$.escape(node.state)}${$.escape(node.progress == null ? "" : `, ${node.progress}%`)}</li>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ul>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
    },
    WorkflowDiagram
  );
}
WorkflowDiagram.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var WorkflowDiagram_default = WorkflowDiagram;
export {
  WorkflowDiagram_default as default
};
