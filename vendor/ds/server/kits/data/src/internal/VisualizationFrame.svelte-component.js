import * as $ from "svelte/internal/server";
import { quietControl } from "@reddb-io/design-system/base";
import { visualizationControls } from "../visualization-controls.variants.js";
import { seriesColor } from "../visualization.js";
function VisualizationFrame($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    $$renderer2.push(`<figure${$.attr("data-visualization", kind)}${$.attr_class(`relative m-0 flex w-full min-w-0 flex-col gap-[var(--reddb-spatial-gap-md)] text-foreground ${className}`)}><figcaption class="flex flex-wrap items-start justify-between gap-[var(--reddb-spatial-gap-sm)]"><div class="min-w-0"><p class="m-0 text-sm font-medium">${$.escape(label)}</p> `);
    if (description) {
      $$renderer2.push(`<!--[0--><p class="m-0 mt-[var(--reddb-spatial-gap-sm)] max-w-prose text-xs text-ink-muted">${$.escape(description)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (detailHref) {
      $$renderer2.push(`<!--[0--><a${$.attr("href", detailHref)}${$.attr_class($.clsx(quietControl({
        class: "text-xs text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      })))}>Explore</a>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></figcaption> <span aria-hidden="true" class="pointer-events-none invisible absolute h-[var(--reddb-spatial-control-height-md)] w-[var(--reddb-spatial-inset-sm)]"></span> <div class="min-w-0 overflow-x-auto" tabindex="0" role="region"${$.attr("aria-label", `${label} visualization`)}><div class="min-w-[calc(var(--reddb-spatial-control-height-md)*15)]"${$.attr_style("", {
      "min-width": widthUnits === void 0 ? void 0 : `calc(var(--reddb-spatial-control-height-md) * ${widthUnits})`,
      width: width === void 0 ? void 0 : `${width}px`,
      height: height === void 0 ? `calc(var(--reddb-spatial-control-height-md) * ${heightUnits ?? count[size]})` : `${height}px`
    })}>`);
    children($$renderer2, { width: w(), height: h(), unit: spatialUnit || 32 });
    $$renderer2.push(`<!----></div></div> `);
    if (legend.length) {
      $$renderer2.push(`<!--[0--><ul${$.attr("aria-label", `${label} legend`)} class="m-0 flex list-none flex-wrap gap-[var(--reddb-spatial-gap-md)] p-0 text-xs"><!--[-->`);
      const each_array = $.ensure_array_like(legend);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let item = each_array[$$index];
        $$renderer2.push(`<li class="flex items-center gap-[var(--reddb-spatial-gap-sm)]"><span aria-hidden="true" class="inline-block h-[var(--reddb-spatial-icon-size-sm)] w-[var(--reddb-spatial-icon-size-sm)] rounded-full"${$.attr_style("", { background: seriesColor(item.series, item.color) })}></span> `);
        if (onselect) {
          $$renderer2.push(`<!--[0--><button type="button"${$.attr_class($.clsx(quietControl({ class: controls.action({ class: "cursor-pointer" }) })))}${$.attr("aria-pressed", selected === item.id)}>${$.escape(item.label)}</button>`);
        } else {
          $$renderer2.push(`<!--[-1-->${$.escape(item.label)}`);
        }
        $$renderer2.push(`<!--]--></li>`);
      }
      $$renderer2.push(`<!--]--></ul>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (rows.length) {
      $$renderer2.push(`<!--[0--><details class="text-xs"><summary${$.attr_class($.clsx(controls.summary({
        class: "w-fit cursor-pointer text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      })))}>Explore data (${$.escape(rows.length)})</summary> <div class="mt-[var(--reddb-spatial-gap-sm)] overflow-auto"${$.attr_style("", {
        "max-height": "calc(var(--reddb-spatial-control-height-md) * 8)"
      })}><table class="w-full border-collapse text-start text-xs"><caption class="sr-only">${$.escape(label)} data</caption><thead><tr class="border-b border-muted text-ink-muted"><th scope="col" class="p-[var(--reddb-spatial-inset-sm)] text-start font-medium">Item</th><th scope="col" class="p-[var(--reddb-spatial-inset-sm)] text-end font-medium">Value</th></tr></thead><tbody><!--[-->`);
      const each_array_1 = $.ensure_array_like(rows);
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let row = each_array_1[$$index_1];
        $$renderer2.push(`<tr class="border-b border-muted"${$.attr("data-selected", selected === row.id ? "" : void 0)}><th scope="row" class="p-[var(--reddb-spatial-inset-sm)] text-start font-regular">`);
        if (row.href) {
          $$renderer2.push(`<!--[0--><a${$.attr("href", row.href)}${$.attr_class($.clsx(quietControl({
            class: controls.action({
              class: "underline focus-visible:outline-2 focus-visible:outline-focus"
            })
          })))}>${$.escape(row.label)}</a>`);
        } else if (onselect) {
          $$renderer2.push(`<!--[1--><button type="button"${$.attr("aria-pressed", selected === row.id)}${$.attr_class($.clsx(quietControl({
            class: controls.action({
              class: "cursor-pointer text-start underline focus-visible:outline-2 focus-visible:outline-focus"
            })
          })))}>${$.escape(row.label)}</button>`);
        } else {
          $$renderer2.push(`<!--[-1-->${$.escape(row.label)}`);
        }
        $$renderer2.push(`<!--]--> `);
        if (row.description) {
          $$renderer2.push(`<!--[0--><span class="block text-ink-muted">${$.escape(row.description)}</span>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></th><td class="p-[var(--reddb-spatial-inset-sm)] text-end font-mono tabular-nums">${$.escape(row.value)}</td></tr>`);
      }
      $$renderer2.push(`<!--]--></tbody></table></div></details>`);
    } else {
      $$renderer2.push(`<!--[-1--><p class="m-0 text-xs text-ink-muted">No data available.</p>`);
    }
    $$renderer2.push(`<!--]--></figure>`);
  });
}
export {
  VisualizationFrame as default
};
