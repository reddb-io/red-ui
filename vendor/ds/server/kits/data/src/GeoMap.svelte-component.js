import * as $ from "svelte/internal/server";
import { Button } from "@reddb-io/design-system/base";
import PanZoomViewport from "./PanZoomViewport.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import { geoData, geoLand, geoLabelIds, MAP_WIDTH, MAP_HEIGHT } from "./geo-map.js";
import { geoMap } from "./geo-map.variants.js";
import { edge, ink, mutedInk, surface, seriesColor } from "./visualization.js";
function GeoMap($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const id = $.props_id($$renderer2);
    let {
      label,
      description,
      points,
      routes = [],
      geography,
      selected = "",
      onselectedchange,
      interactive = true,
      size = "md",
      attribution,
      dataLabel = "Explore locations and routes",
      class: className
    } = $$props;
    const styles = geoMap();
    const data = $.derived(() => geoData(points, routes));
    const land = $.derived(() => geoLand(geography));
    let view = void 0;
    let glyphWidth = 0;
    let lineHeight = 0;
    const scale = $.derived(() => view?.scale ?? 1);
    const labels = $.derived(() => geoLabelIds(data().points, selected, scale(), glyphWidth || 8, lineHeight || 16));
    function select(id2) {
      selected = id2;
      onselectedchange?.(id2);
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<figure data-geo-map=""${$.attr_class($.clsx(styles.root({ class: className })))}${$.attr("aria-labelledby", `${id}-title`)}><figcaption><p${$.attr("id", `${id}-title`)}${$.attr_class($.clsx(styles.title()))}>${$.escape(label)}</p> `);
      if (description) {
        $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(styles.description()))}>${$.escape(description)}</p>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></figcaption> <span class="pointer-events-none invisible absolute font-mono text-caption" aria-hidden="true">M</span> `);
      PanZoomViewport($$renderer3, {
        label: `${label} map`,
        contentWidth: MAP_WIDTH,
        contentHeight: MAP_HEIGHT,
        aspectRatio: MAP_WIDTH / MAP_HEIGHT,
        size,
        get view() {
          return view;
        },
        set view($$value) {
          view = $$value;
          $$settled = false;
        },
        children: ($$renderer4) => {
          $$renderer4.push(`<svg xmlns="http://www.w3.org/2000/svg"${$.attr("viewBox", `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`)}${$.attr_class($.clsx(styles.svg()))} role="group"${$.attr("aria-label", label)}><defs><clipPath${$.attr("id", `${id}-clip`)}><rect${$.attr("width", MAP_WIDTH)}${$.attr("height", MAP_HEIGHT)}></rect></clipPath></defs><g${$.attr("clip-path", `url(#${id}-clip)`)}><rect${$.attr("width", MAP_WIDTH)}${$.attr("height", MAP_HEIGHT)}${$.attr("fill", surface)}></rect><!--[-->`);
          const each_array = $.ensure_array_like([-60, -30, 0, 30, 60]);
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let latitude = each_array[$$index];
            $$renderer4.push(`<path${$.attr("d", `M0,${(90 - latitude) / 180 * MAP_HEIGHT} H${MAP_WIDTH}`)}${$.attr("stroke", edge)} stroke-width="1" fill="none"></path>`);
          }
          $$renderer4.push(`<!--]--><!--[-->`);
          const each_array_1 = $.ensure_array_like([-120, -60, 0, 60, 120]);
          for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
            let longitude = each_array_1[$$index_1];
            $$renderer4.push(`<path${$.attr("d", `M${(longitude + 180) / 360 * MAP_WIDTH},0 V${MAP_HEIGHT}`)}${$.attr("stroke", edge)} stroke-width="1" fill="none"></path>`);
          }
          $$renderer4.push(`<!--]--><!--[-->`);
          const each_array_2 = $.ensure_array_like(land());
          for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
            let path = each_array_2[$$index_2];
            $$renderer4.push(`<path${$.attr("d", path)} fill="var(--reddb-color-muted)"${$.attr("stroke", edge)} stroke-width="1" fill-rule="evenodd"></path>`);
          }
          $$renderer4.push(`<!--]--><!--[-->`);
          const each_array_3 = $.ensure_array_like(data().routes);
          for (let $$index_4 = 0, $$length = each_array_3.length; $$index_4 < $$length; $$index_4++) {
            let route = each_array_3[$$index_4];
            $$renderer4.push(`<g role="group"${$.attr("aria-label", route.label)}><title>${$.escape(route.label)}</title><!--[-->`);
            const each_array_4 = $.ensure_array_like(route.paths);
            for (let $$index_3 = 0, $$length2 = each_array_4.length; $$index_3 < $$length2; $$index_3++) {
              let path = each_array_4[$$index_3];
              $$renderer4.push(`<path${$.attr("d", path)} fill="none"${$.attr("stroke", seriesColor(route.series))}${$.attr("stroke-width", 2 / scale())}></path>`);
            }
            $$renderer4.push(`<!--]--></g>`);
          }
          $$renderer4.push(`<!--]--><!--[-->`);
          const each_array_5 = $.ensure_array_like(data().points);
          for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
            let point = each_array_5[$$index_5];
            Mark($$renderer4, {
              id: point.id,
              label: point.description ? `${point.label}: ${point.description}` : point.label,
              selected,
              onselect: interactive ? select : void 0,
              children: ($$renderer5) => {
                $$renderer5.push(`<circle${$.attr("cx", point.position[0])}${$.attr("cy", point.position[1])}${$.attr("r", 22 / scale())} fill="transparent"></circle><circle${$.attr("cx", point.position[0])}${$.attr("cy", point.position[1])}${$.attr("r", (selected === point.id ? 6 : 4) / scale())}${$.attr("fill", seriesColor(point.series))}${$.attr("stroke", selected === point.id ? ink : surface)}${$.attr("stroke-width", 2 / scale())}></circle>`);
                if (labels().has(point.id)) {
                  $$renderer5.push(`<!--[0--><text${$.attr("x", point.position[0] + (point.position[0] > 800 ? -12 : 12) / scale())}${$.attr("y", point.position[1] - 10 / scale())}${$.attr("text-anchor", point.position[0] > 800 ? "end" : "start")}${$.attr("fill", selected === point.id ? ink : mutedInk)} class="font-mono"${$.attr_style("", {
                    "font-size": `calc(var(--reddb-type-caption-font-size) / ${scale()})`
                  })}>${$.escape(point.label)}</text>`);
                } else {
                  $$renderer5.push("<!--[-1-->");
                }
                $$renderer5.push(`<!--]-->`);
              },
              $$slots: { default: true }
            });
          }
          $$renderer4.push(`<!--]--></g></svg>`);
        },
        $$slots: { default: true }
      });
      $$renderer3.push(`<!----> `);
      if (attribution) {
        $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(styles.description()))}>${$.escape(attribution)}</p>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> <details${$.attr_class($.clsx(styles.data()))}><summary class="w-fit cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">${$.escape(dataLabel)} (${$.escape(points.length)})</summary> <ul${$.attr_class($.clsx(styles.list()))}${$.attr("aria-label", `${label} locations`)}><!--[-->`);
      const each_array_6 = $.ensure_array_like(points);
      for (let $$index_6 = 0, $$length = each_array_6.length; $$index_6 < $$length; $$index_6++) {
        let point = each_array_6[$$index_6];
        $$renderer3.push(`<li${$.attr_class($.clsx(styles.row()))}>`);
        if (interactive) {
          $$renderer3.push("<!--[0-->");
          Button($$renderer3, {
            variant: "ghost",
            size: "sm",
            "aria-pressed": selected === point.id,
            onclick: () => select(point.id),
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->${$.escape(point.label)}`);
            },
            $$slots: { default: true }
          });
        } else {
          $$renderer3.push(`<!--[-1--><span>${$.escape(point.label)}</span>`);
        }
        $$renderer3.push(`<!--]--> <span>${$.escape(point.latitude.toFixed(2))}\xB0, ${$.escape(point.longitude.toFixed(2))}\xB0${$.escape(point.description ? ` \xB7 ${point.description}` : "")}</span></li>`);
      }
      $$renderer3.push(`<!--]--></ul> `);
      if (routes.length) {
        $$renderer3.push(`<!--[0--><ul${$.attr_class($.clsx(styles.list()))}${$.attr("aria-label", `${label} routes`)}><!--[-->`);
        const each_array_7 = $.ensure_array_like(routes);
        for (let $$index_7 = 0, $$length = each_array_7.length; $$index_7 < $$length; $$index_7++) {
          let route = each_array_7[$$index_7];
          $$renderer3.push(`<li>${$.escape(route.label)}</li>`);
        }
        $$renderer3.push(`<!--]--></ul>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></details></figure>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
    $.bind_props($$props, { selected });
  });
}
export {
  GeoMap as default
};
