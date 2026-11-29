import * as $ from "svelte/internal/server";
import { operationalView } from "./operational.variants.js";
import SceneViewport from "./SceneViewport.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import { operationalToneInk } from "./operational.js";
import { workflowLayout, workflowFocus, workflowNodeLabel } from "./workflow.js";
import { ink, mutedInk, surface, edge, seriesColor, short } from "./visualization.js";
function WorkflowDiagram($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    $$renderer2.push(`<div data-workflow-diagram=""${$.attr_class($.clsx(visual.scene({ class: className })))}><span aria-hidden="true"${$.attr_class($.clsx(visual.probe()))}></span> <p${$.attr_class($.clsx(visual.caption()))}>${$.escape(label)}</p> `);
    SceneViewport($$renderer2, {
      label,
      contentWidth: scene().width,
      contentHeight: scene().height,
      focus: focus(),
      size,
      children: ($$renderer3) => {
        $$renderer3.push(`<svg${$.attr("width", scene().width)}${$.attr("height", scene().height)} role="group"${$.attr("aria-label", label)}><title>${$.escape(label)}</title><!--[-->`);
        const each_array = $.ensure_array_like(scene().edges);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let channel = each_array[$$index];
          Mark($$renderer3, {
            id: channel.id,
            label: `${channel.label}: ${channel.source} \u2192 ${channel.target}`,
            selected: selected ?? void 0,
            onselect: interactive ? onselectedchange : void 0,
            children: ($$renderer4) => {
              $$renderer4.push(`<path${$.attr("d", channel.path)} fill="none"${$.attr("stroke", selected === channel.id ? ink : mutedInk)}${$.attr("stroke-width", selected === channel.id ? 2 : 1.25)}></path><path${$.attr("d", channel.arrow)} fill="none"${$.attr("stroke", selected === channel.id ? ink : mutedInk)}></path>`);
              if (channel.bus) {
                $$renderer4.push(`<!--[0--><text${$.attr("x", channel.labelX)}${$.attr("y", channel.labelY)} text-anchor="middle"${$.attr("fill", mutedInk)}${$.attr_class($.clsx(visual.nodeText()))}>${$.escape(channel.channel === 0 ? short(channel.bus, 9) : "")}</text>`);
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]-->`);
              if (channel.active && playing && allowed) {
                $$renderer4.push(`<!--[0--><g aria-hidden="true"><animateMotion dur="2s" repeatCount="indefinite"${$.attr("path", channel.path)}></animateMotion><circle r="3"${$.attr("fill", seriesColor(1))}></circle>`);
                if (channel.packetLabel) {
                  $$renderer4.push(`<!--[0--><text y="-8"${$.attr("fill", ink)}${$.attr_class($.clsx(visual.nodeText()))}>${$.escape(short(channel.packetLabel, 12))}</text>`);
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]--></g>`);
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]-->`);
            },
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
            children: ($$renderer4) => {
              $$renderer4.push(`<rect${$.attr("x", node.x)}${$.attr("y", node.y)}${$.attr("width", node.width)}${$.attr("height", node.height)}${$.attr("rx", node.paint.radius)}${$.attr("fill", surface)}${$.attr("stroke", selected === node.id ? ink : mutedInk)}${$.attr("stroke-width", selected === node.id ? 2 : 1)}></rect><text${$.attr("x", node.x + node.paint.inset)}${$.attr("y", node.y + node.paint.labelY)}${$.attr("fill", ink)}${$.attr_class($.clsx(visual.nodeTitle()))}>${$.escape(node.paint.label)}</text><text${$.attr("x", node.x + node.paint.inset)}${$.attr("y", node.y + node.paint.stateY)}${$.attr("fill", operationalToneInk(node.tone) ?? mutedInk)}${$.attr_class($.clsx(visual.nodeText()))}>${$.escape(short(node.state, 24))}</text>`);
              if (node.description) {
                $$renderer4.push(`<!--[0--><text${$.attr("x", node.x + node.paint.inset)}${$.attr("y", node.y + node.paint.descriptionY)}${$.attr("fill", mutedInk)}${$.attr_class($.clsx(visual.nodeText()))}>${$.escape(node.paint.description)}</text>`);
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]-->`);
              if (node.percent !== null) {
                $$renderer4.push(`<!--[0--><rect${$.attr("x", node.x + node.paint.inset)}${$.attr("y", node.y + node.paint.progressY)}${$.attr("width", node.width - node.paint.inset * 2)}${$.attr("height", node.paint.trackHeight)}${$.attr("fill", edge)}></rect><rect${$.attr("x", node.x + node.paint.inset)}${$.attr("y", node.y + node.paint.progressY)}${$.attr("width", (node.width - node.paint.inset * 2) * node.percent / 100)}${$.attr("height", node.paint.trackHeight)}${$.attr("fill", ink)}></rect>`);
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--><!--[-->`);
              const each_array_2 = $.ensure_array_like(node.portPositions);
              for (let $$index_1 = 0, $$length2 = each_array_2.length; $$index_1 < $$length2; $$index_1++) {
                let port = each_array_2[$$index_1];
                $$renderer4.push(`<circle${$.attr("cx", port.x)}${$.attr("cy", port.y)} r="3"${$.attr("fill", surface)}${$.attr("stroke", mutedInk)}><title>${$.escape(port.label)}</title></circle>`);
              }
              $$renderer4.push(`<!--]-->`);
            },
            $$slots: { default: true }
          });
        }
        $$renderer3.push(`<!--]--></svg>`);
      },
      $$slots: { default: true }
    });
    $$renderer2.push(`<!----> <ul${$.attr_class($.clsx(visual.srOnly()))}${$.attr("aria-label", `${label} tasks`)}><!--[-->`);
    const each_array_3 = $.ensure_array_like(data.nodes);
    for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
      let node = each_array_3[$$index_3];
      $$renderer2.push(`<li>${$.escape(node.label)}: ${$.escape(node.state)}${$.escape(node.progress == null ? "" : `, ${node.progress}%`)}</li>`);
    }
    $$renderer2.push(`<!--]--></ul></div>`);
  });
}
export {
  WorkflowDiagram as default
};
