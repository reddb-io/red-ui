GeoMap[$.FILENAME] = "kits/data/src/GeoMap.svelte";
import * as $ from "svelte/internal/server";
import { Button } from "@reddb-io/design-system/base";
import PanZoomViewport from "./PanZoomViewport.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import { geoData, geoLand, geoLabelIds, MAP_WIDTH, MAP_HEIGHT } from "./geo-map.js";
import { geoMap } from "./geo-map.variants.js";
import { edge, ink, mutedInk, surface, seriesColor } from "./visualization.js";
function GeoMap($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
        $$renderer3.push(`<figure data-geo-map=""${$.attr_class($.clsx(styles.root({ class: className })))}${$.attr("aria-labelledby", `${id}-title`)}>`);
        $.push_element($$renderer3, "figure", 32, 0);
        $$renderer3.push(`<figcaption>`);
        $.push_element($$renderer3, "figcaption", 33, 2);
        $$renderer3.push(`<p${$.attr("id", `${id}-title`)}${$.attr_class($.clsx(styles.title()))}>`);
        $.push_element($$renderer3, "p", 34, 4);
        $$renderer3.push(`${$.escape(label)}</p>`);
        $.pop_element();
        $$renderer3.push(` `);
        if (description) {
          $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(styles.description()))}>`);
          $.push_element($$renderer3, "p", 35, 21);
          $$renderer3.push(`${$.escape(description)}</p>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></figcaption>`);
        $.pop_element();
        $$renderer3.push(` <span class="pointer-events-none invisible absolute font-mono text-caption" aria-hidden="true">`);
        $.push_element($$renderer3, "span", 37, 2);
        $$renderer3.push(`M</span>`);
        $.pop_element();
        $$renderer3.push(` `);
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
          children: $.prevent_snippet_stringification(($$renderer4) => {
            $$renderer4.push(`<svg xmlns="http://www.w3.org/2000/svg"${$.attr("viewBox", `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`)}${$.attr_class($.clsx(styles.svg()))} role="group"${$.attr("aria-label", label)}>`);
            $.push_element($$renderer4, "svg", 39, 4);
            $$renderer4.push(`<defs>`);
            $.push_element($$renderer4, "defs", 40, 6);
            $$renderer4.push(`<clipPath${$.attr("id", `${id}-clip`)}>`);
            $.push_element($$renderer4, "clipPath", 40, 12);
            $$renderer4.push(`<rect${$.attr("width", MAP_WIDTH)}${$.attr("height", MAP_HEIGHT)}>`);
            $.push_element($$renderer4, "rect", 40, 40);
            $$renderer4.push(`</rect>`);
            $.pop_element();
            $$renderer4.push(`</clipPath>`);
            $.pop_element();
            $$renderer4.push(`</defs>`);
            $.pop_element();
            $$renderer4.push(`<g${$.attr("clip-path", `url(#${id}-clip)`)}>`);
            $.push_element($$renderer4, "g", 41, 6);
            $$renderer4.push(`<rect${$.attr("width", MAP_WIDTH)}${$.attr("height", MAP_HEIGHT)}${$.attr("fill", surface)}>`);
            $.push_element($$renderer4, "rect", 42, 8);
            $$renderer4.push(`</rect>`);
            $.pop_element();
            $$renderer4.push(`<!--[-->`);
            const each_array = $.ensure_array_like([-60, -30, 0, 30, 60]);
            for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
              let latitude = each_array[$$index];
              $$renderer4.push(`<path${$.attr("d", `M0,${(90 - latitude) / 180 * MAP_HEIGHT} H${MAP_WIDTH}`)}${$.attr("stroke", edge)} stroke-width="1" fill="none">`);
              $.push_element($$renderer4, "path", 43, 45);
              $$renderer4.push(`</path>`);
              $.pop_element();
            }
            $$renderer4.push(`<!--]--><!--[-->`);
            const each_array_1 = $.ensure_array_like([-120, -60, 0, 60, 120]);
            for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
              let longitude = each_array_1[$$index_1];
              $$renderer4.push(`<path${$.attr("d", `M${(longitude + 180) / 360 * MAP_WIDTH},0 V${MAP_HEIGHT}`)}${$.attr("stroke", edge)} stroke-width="1" fill="none">`);
              $.push_element($$renderer4, "path", 44, 48);
              $$renderer4.push(`</path>`);
              $.pop_element();
            }
            $$renderer4.push(`<!--]--><!--[-->`);
            const each_array_2 = $.ensure_array_like(land());
            for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
              let path = each_array_2[$$index_2];
              $$renderer4.push(`<path${$.attr("d", path)} fill="var(--reddb-color-muted)"${$.attr("stroke", edge)} stroke-width="1" fill-rule="evenodd">`);
              $.push_element($$renderer4, "path", 45, 28);
              $$renderer4.push(`</path>`);
              $.pop_element();
            }
            $$renderer4.push(`<!--]--><!--[-->`);
            const each_array_3 = $.ensure_array_like(data().routes);
            for (let $$index_4 = 0, $$length = each_array_3.length; $$index_4 < $$length; $$index_4++) {
              let route = each_array_3[$$index_4];
              $$renderer4.push(`<g role="group"${$.attr("aria-label", route.label)}>`);
              $.push_element($$renderer4, "g", 47, 10);
              $$renderer4.push(`<title>`);
              $.push_element($$renderer4, "title", 47, 51);
              $$renderer4.push(`${$.escape(route.label)}</title>`);
              $.pop_element();
              $$renderer4.push(`<!--[-->`);
              const each_array_4 = $.ensure_array_like(route.paths);
              for (let $$index_3 = 0, $$length2 = each_array_4.length; $$index_3 < $$length2; $$index_3++) {
                let path = each_array_4[$$index_3];
                $$renderer4.push(`<path${$.attr("d", path)} fill="none"${$.attr("stroke", seriesColor(route.series))}${$.attr("stroke-width", 2 / scale())}>`);
                $.push_element($$renderer4, "path", 48, 39);
                $$renderer4.push(`</path>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--></g>`);
              $.pop_element();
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
                children: $.prevent_snippet_stringification(($$renderer5) => {
                  $$renderer5.push(`<circle${$.attr("cx", point.position[0])}${$.attr("cy", point.position[1])}${$.attr("r", 22 / scale())} fill="transparent">`);
                  $.push_element($$renderer5, "circle", 53, 12);
                  $$renderer5.push(`</circle>`);
                  $.pop_element();
                  $$renderer5.push(`<circle${$.attr("cx", point.position[0])}${$.attr("cy", point.position[1])}${$.attr("r", (selected === point.id ? 6 : 4) / scale())}${$.attr("fill", seriesColor(point.series))}${$.attr("stroke", selected === point.id ? ink : surface)}${$.attr("stroke-width", 2 / scale())}>`);
                  $.push_element($$renderer5, "circle", 54, 12);
                  $$renderer5.push(`</circle>`);
                  $.pop_element();
                  if (labels().has(point.id)) {
                    $$renderer5.push(`<!--[0--><text${$.attr("x", point.position[0] + (point.position[0] > 800 ? -12 : 12) / scale())}${$.attr("y", point.position[1] - 10 / scale())}${$.attr("text-anchor", point.position[0] > 800 ? "end" : "start")}${$.attr("fill", selected === point.id ? ink : mutedInk)} class="font-mono"${$.attr_style("", {
                      "font-size": `calc(var(--reddb-type-caption-font-size) / ${scale()})`
                    })}>`);
                    $.push_element($$renderer5, "text", 56, 38);
                    $$renderer5.push(`${$.escape(point.label)}</text>`);
                    $.pop_element();
                  } else {
                    $$renderer5.push("<!--[-1-->");
                  }
                  $$renderer5.push(`<!--]-->`);
                }),
                $$slots: { default: true }
              });
            }
            $$renderer4.push(`<!--]--></g>`);
            $.pop_element();
            $$renderer4.push(`</svg>`);
            $.pop_element();
          }),
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----> `);
        if (attribution) {
          $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(styles.description()))}>`);
          $.push_element($$renderer3, "p", 64, 19);
          $$renderer3.push(`${$.escape(attribution)}</p>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> <details${$.attr_class($.clsx(styles.data()))}>`);
        $.push_element($$renderer3, "details", 65, 2);
        $$renderer3.push(`<summary class="w-fit cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">`);
        $.push_element($$renderer3, "summary", 66, 4);
        $$renderer3.push(`${$.escape(dataLabel)} (${$.escape(points.length)})</summary>`);
        $.pop_element();
        $$renderer3.push(` <ul${$.attr_class($.clsx(styles.list()))}${$.attr("aria-label", `${label} locations`)}>`);
        $.push_element($$renderer3, "ul", 67, 4);
        $$renderer3.push(`<!--[-->`);
        const each_array_6 = $.ensure_array_like(points);
        for (let $$index_6 = 0, $$length = each_array_6.length; $$index_6 < $$length; $$index_6++) {
          let point = each_array_6[$$index_6];
          $$renderer3.push(`<li${$.attr_class($.clsx(styles.row()))}>`);
          $.push_element($$renderer3, "li", 69, 8);
          if (interactive) {
            $$renderer3.push("<!--[0-->");
            Button($$renderer3, {
              variant: "ghost",
              size: "sm",
              "aria-pressed": selected === point.id,
              onclick: () => select(point.id),
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->${$.escape(point.label)}`);
              }),
              $$slots: { default: true }
            });
          } else {
            $$renderer3.push(`<!--[-1--><span>`);
            $.push_element($$renderer3, "span", 70, 156);
            $$renderer3.push(`${$.escape(point.label)}</span>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]--> <span>`);
          $.push_element($$renderer3, "span", 71, 10);
          $$renderer3.push(`${$.escape(point.latitude.toFixed(2))}\xB0, ${$.escape(point.longitude.toFixed(2))}\xB0${$.escape(point.description ? ` \xB7 ${point.description}` : "")}</span>`);
          $.pop_element();
          $$renderer3.push(`</li>`);
          $.pop_element();
        }
        $$renderer3.push(`<!--]--></ul>`);
        $.pop_element();
        $$renderer3.push(` `);
        if (routes.length) {
          $$renderer3.push(`<!--[0--><ul${$.attr_class($.clsx(styles.list()))}${$.attr("aria-label", `${label} routes`)}>`);
          $.push_element($$renderer3, "ul", 75, 23);
          $$renderer3.push(`<!--[-->`);
          const each_array_7 = $.ensure_array_like(routes);
          for (let $$index_7 = 0, $$length = each_array_7.length; $$index_7 < $$length; $$index_7++) {
            let route = each_array_7[$$index_7];
            $$renderer3.push(`<li>`);
            $.push_element($$renderer3, "li", 75, 114);
            $$renderer3.push(`${$.escape(route.label)}</li>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]--></ul>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></details>`);
        $.pop_element();
        $$renderer3.push(`</figure>`);
        $.pop_element();
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { selected });
    },
    GeoMap
  );
}
GeoMap.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var GeoMap_default = GeoMap;
export {
  GeoMap_default as default
};
