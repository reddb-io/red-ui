import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Plot from "./internal/IntervalPlot.svelte-component.js";
function TraceWaterfall($$anchor, $$props) {
  $.push($$props, true);
  let label = $.prop($$props, "label", 3, "Request trace"), selected = $.prop($$props, "selected", 15, ""), interactive = $.prop($$props, "interactive", 3, true), className = $.prop($$props, "class", 3, ""), collapsed = $.prop($$props, "collapsed", 31, () => $.proxy([]));
  Plot($$anchor, {
    kind: "TraceWaterfall",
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
  TraceWaterfall as default
};
