VisualizationFrame[$.FILENAME] = "kits/data/src/internal/VisualizationFrame.svelte";
import * as $ from "svelte/internal/server";
import { quietControl } from "@reddb-io/design-system/base";
import { visualizationControls } from "../visualization-controls.variants.js";
import { seriesColor } from "../visualization.js";
function VisualizationFrame($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const controls = visualizationControls();
      let {
        label,
        description,
        kind,
        width,
        height,
        widthUnits,
        heightUnits,
        size = "lg",
        rows = [],
        legend = [],
        selected,
        onselect,
        detailHref,
        class: className = "",
        children
      } = $$props;
      const count = { sm: 6, md: 10, lg: 14 };
      let spatialUnit = 0;
      let measuredWidth = 0;
      let measuredHeight = 0;
      const w = $.derived(() => width ?? Math.max(widthUnits === void 0 ? 480 : widthUnits * (spatialUnit || 32), measuredWidth || 800));
      const h = $.derived(() => height ?? (measuredHeight || (heightUnits ?? count[size]) * 32));
      $$renderer2.push(`<figure${$.attr("data-visualization", kind)}${$.attr_class(`relative m-0 flex w-full min-w-0 flex-col gap-[var(--reddb-spatial-gap-md)] text-foreground ${className}`)}>`);
      $.push_element($$renderer2, "figure", 33, 0);
      $$renderer2.push(`<figcaption class="flex flex-wrap items-start justify-between gap-[var(--reddb-spatial-gap-sm)]">`);
      $.push_element($$renderer2, "figcaption", 34, 2);
      $$renderer2.push(`<div class="min-w-0">`);
      $.push_element($$renderer2, "div", 35, 4);
      $$renderer2.push(`<p class="m-0 text-sm font-medium">`);
      $.push_element($$renderer2, "p", 36, 6);
      $$renderer2.push(`${$.escape(label)}</p>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (description) {
        $$renderer2.push(`<!--[0--><p class="m-0 mt-[var(--reddb-spatial-gap-sm)] max-w-prose text-xs text-ink-muted">`);
        $.push_element($$renderer2, "p", 37, 23);
        $$renderer2.push(`${$.escape(description)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (detailHref) {
        $$renderer2.push(`<!--[0--><a${$.attr("href", detailHref)}${$.attr_class($.clsx(quietControl({
          class: "text-xs text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        })))}>`);
        $.push_element($$renderer2, "a", 39, 20);
        $$renderer2.push(`Explore</a>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></figcaption>`);
      $.pop_element();
      $$renderer2.push(` <span aria-hidden="true" class="pointer-events-none invisible absolute h-[var(--reddb-spatial-control-height-md)] w-[var(--reddb-spatial-inset-sm)]">`);
      $.push_element($$renderer2, "span", 41, 2);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(` <div class="min-w-0 overflow-x-auto" tabindex="0" role="region"${$.attr("aria-label", `${label} visualization`)}>`);
      $.push_element($$renderer2, "div", 44, 2);
      $$renderer2.push(`<div class="min-w-[calc(var(--reddb-spatial-control-height-md)*15)]"${$.attr_style("", {
        "min-width": widthUnits === void 0 ? void 0 : `calc(var(--reddb-spatial-control-height-md) * ${widthUnits})`,
        width: width === void 0 ? void 0 : `${width}px`,
        height: height === void 0 ? `calc(var(--reddb-spatial-control-height-md) * ${heightUnits ?? count[size]})` : `${height}px`
      })}>`);
      $.push_element($$renderer2, "div", 45, 4);
      children($$renderer2, { width: w(), height: h(), unit: spatialUnit || 32 });
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (legend.length) {
        $$renderer2.push(`<!--[0--><ul${$.attr("aria-label", `${label} legend`)} class="m-0 flex list-none flex-wrap gap-[var(--reddb-spatial-gap-md)] p-0 text-xs">`);
        $.push_element($$renderer2, "ul", 54, 4);
        $$renderer2.push(`<!--[-->`);
        const each_array = $.ensure_array_like(legend);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let item = each_array[$$index];
          $$renderer2.push(`<li class="flex items-center gap-[var(--reddb-spatial-gap-sm)]">`);
          $.push_element($$renderer2, "li", 56, 8);
          $$renderer2.push(`<span aria-hidden="true" class="inline-block h-[var(--reddb-spatial-icon-size-sm)] w-[var(--reddb-spatial-icon-size-sm)] rounded-full"${$.attr_style("", { background: seriesColor(item.series, item.color) })}>`);
          $.push_element($$renderer2, "span", 57, 10);
          $$renderer2.push(`</span>`);
          $.pop_element();
          $$renderer2.push(` `);
          if (onselect) {
            $$renderer2.push(`<!--[0--><button type="button"${$.attr_class($.clsx(quietControl({ class: controls.action({ class: "cursor-pointer" }) })))}${$.attr("aria-pressed", selected === item.id)}>`);
            $.push_element($$renderer2, "button", 58, 24);
            $$renderer2.push(`${$.escape(item.label)}</button>`);
            $.pop_element();
          } else {
            $$renderer2.push(`<!--[-1-->${$.escape(item.label)}`);
          }
          $$renderer2.push(`<!--]--></li>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></ul>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (rows.length) {
        $$renderer2.push(`<!--[0--><details class="text-xs">`);
        $.push_element($$renderer2, "details", 64, 4);
        $$renderer2.push(`<summary${$.attr_class($.clsx(controls.summary({
          class: "w-fit cursor-pointer text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        })))}>`);
        $.push_element($$renderer2, "summary", 65, 6);
        $$renderer2.push(`Explore data (${$.escape(rows.length)})</summary>`);
        $.pop_element();
        $$renderer2.push(` <div class="mt-[var(--reddb-spatial-gap-sm)] overflow-auto"${$.attr_style("", {
          "max-height": "calc(var(--reddb-spatial-control-height-md) * 8)"
        })}>`);
        $.push_element($$renderer2, "div", 66, 6);
        $$renderer2.push(`<table class="w-full border-collapse text-start text-xs">`);
        $.push_element($$renderer2, "table", 67, 8);
        $$renderer2.push(`<caption class="sr-only">`);
        $.push_element($$renderer2, "caption", 68, 10);
        $$renderer2.push(`${$.escape(label)} data</caption>`);
        $.pop_element();
        $$renderer2.push(`<thead>`);
        $.push_element($$renderer2, "thead", 69, 10);
        $$renderer2.push(`<tr class="border-b border-muted text-ink-muted">`);
        $.push_element($$renderer2, "tr", 69, 17);
        $$renderer2.push(`<th scope="col" class="p-[var(--reddb-spatial-inset-sm)] text-start font-medium">`);
        $.push_element($$renderer2, "th", 69, 66);
        $$renderer2.push(`Item</th>`);
        $.pop_element();
        $$renderer2.push(`<th scope="col" class="p-[var(--reddb-spatial-inset-sm)] text-end font-medium">`);
        $.push_element($$renderer2, "th", 69, 156);
        $$renderer2.push(`Value</th>`);
        $.pop_element();
        $$renderer2.push(`</tr>`);
        $.pop_element();
        $$renderer2.push(`</thead>`);
        $.pop_element();
        $$renderer2.push(`<tbody>`);
        $.push_element($$renderer2, "tbody", 70, 10);
        $$renderer2.push(`<!--[-->`);
        const each_array_1 = $.ensure_array_like(rows);
        for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
          let row = each_array_1[$$index_1];
          $$renderer2.push(`<tr class="border-b border-muted"${$.attr("data-selected", selected === row.id ? "" : void 0)}>`);
          $.push_element($$renderer2, "tr", 71, 12);
          $$renderer2.push(`<th scope="row" class="p-[var(--reddb-spatial-inset-sm)] text-start font-regular">`);
          $.push_element($$renderer2, "th", 72, 14);
          if (row.href) {
            $$renderer2.push(`<!--[0--><a${$.attr("href", row.href)}${$.attr_class($.clsx(quietControl({
              class: controls.action({
                class: "underline focus-visible:outline-2 focus-visible:outline-focus"
              })
            })))}>`);
            $.push_element($$renderer2, "a", 73, 30);
            $$renderer2.push(`${$.escape(row.label)}</a>`);
            $.pop_element();
          } else if (onselect) {
            $$renderer2.push(`<!--[1--><button type="button"${$.attr("aria-pressed", selected === row.id)}${$.attr_class($.clsx(quietControl({
              class: controls.action({
                class: "cursor-pointer text-start underline focus-visible:outline-2 focus-visible:outline-focus"
              })
            })))}>`);
            $.push_element($$renderer2, "button", 74, 35);
            $$renderer2.push(`${$.escape(row.label)}</button>`);
            $.pop_element();
          } else {
            $$renderer2.push(`<!--[-1-->${$.escape(row.label)}`);
          }
          $$renderer2.push(`<!--]--> `);
          if (row.description) {
            $$renderer2.push(`<!--[0--><span class="block text-ink-muted">`);
            $.push_element($$renderer2, "span", 76, 37);
            $$renderer2.push(`${$.escape(row.description)}</span>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--></th>`);
          $.pop_element();
          $$renderer2.push(`<td class="p-[var(--reddb-spatial-inset-sm)] text-end font-mono tabular-nums">`);
          $.push_element($$renderer2, "td", 78, 14);
          $$renderer2.push(`${$.escape(row.value)}</td>`);
          $.pop_element();
          $$renderer2.push(`</tr>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></tbody>`);
        $.pop_element();
        $$renderer2.push(`</table>`);
        $.pop_element();
        $$renderer2.push(`</div>`);
        $.pop_element();
        $$renderer2.push(`</details>`);
        $.pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><p class="m-0 text-xs text-ink-muted">`);
        $.push_element($$renderer2, "p", 84, 9);
        $$renderer2.push(`No data available.</p>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></figure>`);
      $.pop_element();
    },
    VisualizationFrame
  );
}
VisualizationFrame.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var VisualizationFrame_default = VisualizationFrame;
export {
  VisualizationFrame_default as default
};
