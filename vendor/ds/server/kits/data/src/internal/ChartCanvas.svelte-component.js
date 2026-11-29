import { ChartCore as Chart, Svg } from "layerchart/svg";
function ChartCanvas($$renderer, $$props) {
  let { width, height, label, data = [], padding = 0, children } = $$props;
  Chart($$renderer, {
    ssr: true,
    width,
    height,
    data,
    padding,
    axis: false,
    grid: false,
    rule: false,
    highlight: false,
    tooltipContext: false,
    children: ($$renderer2) => {
      Svg($$renderer2, {
        title: label,
        role: "group",
        "aria-label": label,
        children: ($$renderer3) => {
          children($$renderer3);
          $$renderer3.push(`<!---->`);
        },
        $$slots: { default: true }
      });
    },
    $$slots: { default: true }
  });
}
export {
  ChartCanvas as default
};
