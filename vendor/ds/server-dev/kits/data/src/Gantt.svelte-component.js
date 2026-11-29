Gantt[$.FILENAME] = "kits/data/src/Gantt.svelte";
import * as $ from "svelte/internal/server";
import Plot from "./internal/IntervalPlot.svelte-component.js";
function Gantt($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        data,
        label = "Schedule",
        description,
        width,
        height,
        size,
        selected = "",
        onselectedchange,
        interactive = true,
        detailHref,
        class: className = "",
        timeDomain,
        formatTime,
        formatDuration,
        collapsed = [],
        oncollapsedchange,
        markers = [],
        windows = [],
        showDetails = true
      } = $$props;
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        Plot($$renderer3, {
          kind: "Gantt",
          data,
          label,
          description,
          width,
          height,
          size,
          onselectedchange,
          interactive,
          detailHref,
          class: className,
          timeDomain,
          formatTime,
          formatDuration,
          oncollapsedchange,
          markers,
          windows,
          showDetails,
          get selected() {
            return selected;
          },
          set selected($$value) {
            selected = $$value;
            $$settled = false;
          },
          get collapsed() {
            return collapsed;
          },
          set collapsed($$value) {
            collapsed = $$value;
            $$settled = false;
          }
        });
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { selected, collapsed });
    },
    Gantt
  );
}
Gantt.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Gantt_default = Gantt;
export {
  Gantt_default as default
};
