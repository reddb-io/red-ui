import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Plot from "./internal/IntervalPlot.svelte-component.js";
function Gantt($$anchor, $$props) {
  $.push($$props, true);
  let label = $.prop($$props, "label", 3, "Schedule"), selected = $.prop($$props, "selected", 15, ""), interactive = $.prop($$props, "interactive", 3, true), className = $.prop($$props, "class", 3, ""), collapsed = $.prop($$props, "collapsed", 31, () => $.proxy([])), markers = $.prop($$props, "markers", 19, () => []), windows = $.prop($$props, "windows", 19, () => []), showDetails = $.prop($$props, "showDetails", 3, true);
  Plot($$anchor, {
    kind: "Gantt",
    get data() {
      return $$props.data;
    },
    get label() {
      return label();
    },
    get description() {
      return $$props.description;
    },
    get width() {
      return $$props.width;
    },
    get height() {
      return $$props.height;
    },
    get size() {
      return $$props.size;
    },
    get onselectedchange() {
      return $$props.onselectedchange;
    },
    get interactive() {
      return interactive();
    },
    get detailHref() {
      return $$props.detailHref;
    },
    get class() {
      return className();
    },
    get timeDomain() {
      return $$props.timeDomain;
    },
    get formatTime() {
      return $$props.formatTime;
    },
    get formatDuration() {
      return $$props.formatDuration;
    },
    get oncollapsedchange() {
      return $$props.oncollapsedchange;
    },
    get markers() {
      return markers();
    },
    get windows() {
      return windows();
    },
    get showDetails() {
      return showDetails();
    },
    get selected() {
      return selected();
    },
    set selected($$value) {
      selected($$value);
    },
    get collapsed() {
      return collapsed();
    },
    set collapsed($$value) {
      collapsed($$value);
    }
  });
  $.pop();
}
export {
  Gantt as default
};
