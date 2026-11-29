DeveloperRequestInspector[$.FILENAME] = "kits/data/src/DeveloperRequestInspector.svelte";
import * as $ from "svelte/internal/server";
import { Badge, Button, DescriptionList, Input, Tabs } from "@reddb-io/design-system/base";
import { ListRow, Toolbar } from "@reddb-io/design-system/app";
import {
  filterDeveloperRequests,
  formatRequestDuration,
  formatRequestDetails,
  developerRequestStatusTone
} from "./developer-panel.js";
import { developerPanelClasses as styles } from "./developer-panel.variants.js";
function DeveloperRequestInspector($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        requests,
        onrequestschange,
        requestActions,
        children: extraTools
      } = $$props;
      let filter = "";
      let selected = null;
      let copyMessage = "";
      let tab = "request";
      const tabItems = $.derived(() => [
        { value: "request", label: "Request" },
        { value: "response", label: "Response" },
        { value: "headers", label: "Headers" },
        { value: "timing", label: "Timing" },
        ...extraTools ? [{ value: "tools", label: "Tools" }] : []
      ]);
      const filtered = $.derived(() => filterDeveloperRequests([...requests].reverse(), filter));
      const active = $.derived(() => filtered().find((item) => item.id === selected) ?? filtered()[0]);
      function selectTab(value) {
        if (value === "request" || value === "response" || value === "headers" || value === "timing" || value === "tools") tab = value;
      }
      async function copyDetails() {
        if (!active() || tab === "tools") return;
        try {
          await navigator.clipboard.writeText(formatRequestDetails(active(), tab));
          copyMessage = "Copied.";
        } catch {
          copyMessage = "Copy failed.";
        }
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $$renderer3.push(`<div${$.attr_class(`${styles.content} h-full`)}>`);
        $.push_element($$renderer3, "div", 39, 4);
        $$renderer3.push(`<div${$.attr_class($.clsx(styles.list))} role="region" aria-label="Requests" tabindex="0">`);
        $.push_element($$renderer3, "div", 41, 6);
        $$renderer3.push(`<div${$.attr_class($.clsx(styles.listToolbar))}>`);
        $.push_element($$renderer3, "div", 42, 8);
        Input($$renderer3, {
          controlSize: "sm",
          type: "search",
          "aria-label": "Filter requests",
          placeholder: "Filter requests",
          get value() {
            return filter;
          },
          set value($$value) {
            filter = $$value;
            $$settled = false;
          }
        });
        $$renderer3.push(`<!---->`);
        if (onrequestschange) {
          $$renderer3.push("<!--[0-->");
          Button($$renderer3, {
            variant: "ghost",
            size: "sm",
            class: "shrink-0 whitespace-nowrap",
            "aria-label": "Clear requests",
            onclick: () => onrequestschange?.([]),
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->Clear`);
            }),
            $$slots: { default: true }
          });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer3.push(` <div${$.attr_class($.clsx(styles.listRows))} role="region" aria-label="Request list" tabindex="0">`);
        $.push_element($$renderer3, "div", 44, 8);
        if (filtered().length === 0) {
          $$renderer3.push(`<!--[0--><p${$.attr_class(`${styles.detail} ${styles.muted}`)}>`);
          $.push_element($$renderer3, "p", 45, 35);
          $$renderer3.push(`${$.escape(requests.length ? "No requests match the filter." : "No requests recorded.")}</p>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> <!--[-->`);
        const each_array = $.ensure_array_like(filtered());
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let item = each_array[$$index];
          {
            let leading = function($$renderer4) {
              $.validate_snippet_args($$renderer4);
              $$renderer4.push(`<span class="flex items-center gap-[var(--reddb-spatial-gap-sm)]">`);
              $.push_element($$renderer4, "span", 48, 32);
              if (item.timeLabel) {
                $$renderer4.push(`<!--[0--><span${$.attr_class(`${styles.muted} max-w-[10ch] shrink-0 truncate`)}${$.attr("title", item.timeLabel)}>`);
                $.push_element($$renderer4, "span", 48, 118);
                $$renderer4.push(`${$.escape(item.timeLabel)}</span>`);
                $.pop_element();
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]-->`);
              if (item.source) {
                $$renderer4.push(`<!--[0--><span${$.attr_class(`${styles.muted} max-w-[8ch] shrink-0 truncate`)}${$.attr("title", item.source)}>`);
                $.push_element($$renderer4, "span", 48, 249);
                $$renderer4.push(`${$.escape(item.source)}</span>`);
                $.pop_element();
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--></span>`);
              $.pop_element();
            }, children = function($$renderer4) {
              $.validate_snippet_args($$renderer4);
              $$renderer4.push(`<span class="flex min-w-0 items-center gap-[var(--reddb-spatial-gap-sm)]">`);
              $.push_element($$renderer4, "span", 49, 33);
              $$renderer4.push(`<span class="shrink-0">`);
              $.push_element($$renderer4, "span", 49, 107);
              $$renderer4.push(`${$.escape(item.method)}</span>`);
              $.pop_element();
              $$renderer4.push(`<span class="min-w-0 truncate">`);
              $.push_element($$renderer4, "span", 49, 150);
              $$renderer4.push(`${$.escape(item.target)}</span>`);
              $.pop_element();
              $$renderer4.push(`</span>`);
              $.pop_element();
            }, trailing = function($$renderer4) {
              $.validate_snippet_args($$renderer4);
              Badge($$renderer4, {
                tone: developerRequestStatusTone(item.status),
                children: $.prevent_snippet_stringification(($$renderer5) => {
                  $$renderer5.push(`<!---->${$.escape(item.status)}`);
                }),
                $$slots: { default: true }
              });
              $$renderer4.push(`<!----><span${$.attr_class($.clsx(styles.muted))}>`);
              $.push_element($$renderer4, "span", 50, 108);
              $$renderer4.push(`${$.escape(formatRequestDuration(item.durationMs))}</span>`);
              $.pop_element();
            };
            $.prevent_snippet_stringification(leading);
            $.prevent_snippet_stringification(children);
            $.prevent_snippet_stringification(trailing);
            ListRow($$renderer3, {
              size: "sm",
              selected: active()?.id === item.id,
              "aria-pressed": active()?.id === item.id,
              class: `${styles.row} py-0`,
              onclick: () => selected = item.id,
              leading,
              children,
              trailing,
              $$slots: { leading: true, default: true, trailing: true }
            });
          }
        }
        $$renderer3.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer3.push(`</div>`);
        $.pop_element();
        $$renderer3.push(` <div${$.attr_class($.clsx(styles.detail))} role="region" aria-label="Request details" tabindex="0">`);
        $.push_element($$renderer3, "div", 56, 6);
        if (active()) {
          $$renderer3.push(`<!--[0--><div data-developer-request-summary=""${$.attr_class($.clsx(styles.summary))}>`);
          $.push_element($$renderer3, "div", 57, 20);
          $$renderer3.push(`<span>`);
          $.push_element($$renderer3, "span", 57, 79);
          $$renderer3.push(`${$.escape(active().method)}</span>`);
          $.pop_element();
          $$renderer3.push(`<span${$.attr_class($.clsx(styles.summaryTarget))}${$.attr("title", active().target)}>`);
          $.push_element($$renderer3, "span", 57, 107);
          $$renderer3.push(`${$.escape(active().target)}</span>`);
          $.pop_element();
          Badge($$renderer3, {
            tone: developerRequestStatusTone(active().status),
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->${$.escape(active().status)}`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----><span${$.attr_class($.clsx(styles.muted))}>`);
          $.push_element($$renderer3, "span", 57, 265);
          $$renderer3.push(`${$.escape(formatRequestDuration(active().durationMs))}</span>`);
          $.pop_element();
          if (requestActions) {
            $$renderer3.push(`<!--[0--><div${$.attr_class($.clsx(styles.requestActions))}>`);
            $.push_element($$renderer3, "div", 57, 361);
            requestActions($$renderer3, active());
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        {
          let actions = function($$renderer4) {
            $.validate_snippet_args($$renderer4);
            if (active() && tab !== "tools") {
              $$renderer4.push("<!--[0-->");
              Toolbar($$renderer4, {
                label: "Request actions",
                size: "sm",
                class: styles.tabActions,
                items: [{ id: "copy", label: "Copy details", onselect: copyDetails }]
              });
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> <span class="sr-only" role="status">`);
            $.push_element($$renderer4, "span", 61, 12);
            $$renderer4.push(`${$.escape(copyMessage)}</span>`);
            $.pop_element();
          }, children = function($$renderer4, { value: panel }) {
            $.validate_snippet_args($$renderer4);
            if (panel === "tools" && extraTools) {
              $$renderer4.push("<!--[0-->");
              extraTools($$renderer4);
              $$renderer4.push(`<!---->`);
            } else if (!active()) {
              $$renderer4.push(`<!--[1--><p${$.attr_class($.clsx(styles.muted))}>`);
              $.push_element($$renderer4, "p", 67, 10);
              $$renderer4.push(`Select a request to inspect it.</p>`);
              $.pop_element();
            } else if (panel === "headers") {
              $$renderer4.push(`<!--[2--><div${$.attr_class($.clsx(styles.stack))}>`);
              $.push_element($$renderer4, "div", 69, 10);
              $$renderer4.push(`<div>`);
              $.push_element($$renderer4, "div", 70, 12);
              $$renderer4.push(`<p class="font-medium">`);
              $.push_element($$renderer4, "p", 70, 17);
              $$renderer4.push(`Response headers</p>`);
              $.pop_element();
              if (active().responseHeaders?.length) {
                $$renderer4.push("<!--[0-->");
                DescriptionList($$renderer4, {
                  gap: "sm",
                  items: active().responseHeaders.map(([term, detail]) => ({ term, detail }))
                });
              } else {
                $$renderer4.push(`<!--[-1--><p${$.attr_class($.clsx(styles.muted))}>`);
                $.push_element($$renderer4, "p", 70, 206);
                $$renderer4.push(`Not available.</p>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--></div>`);
              $.pop_element();
              $$renderer4.push(` <div>`);
              $.push_element($$renderer4, "div", 71, 12);
              $$renderer4.push(`<p class="font-medium">`);
              $.push_element($$renderer4, "p", 71, 17);
              $$renderer4.push(`Request headers</p>`);
              $.pop_element();
              if (active().requestHeaders?.length) {
                $$renderer4.push("<!--[0-->");
                DescriptionList($$renderer4, {
                  gap: "sm",
                  items: active().requestHeaders.map(([term, detail]) => ({ term, detail }))
                });
              } else {
                $$renderer4.push(`<!--[-1--><p${$.attr_class($.clsx(styles.muted))}>`);
                $.push_element($$renderer4, "p", 71, 203);
                $$renderer4.push(`Not available.</p>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--></div>`);
              $.pop_element();
              $$renderer4.push(`</div>`);
              $.pop_element();
            } else if (panel === "timing") {
              $$renderer4.push(`<!--[3--><div${$.attr_class($.clsx(styles.stack))}>`);
              $.push_element($$renderer4, "div", 74, 10);
              $$renderer4.push(`<p>`);
              $.push_element($$renderer4, "p", 75, 12);
              $$renderer4.push(`Total: ${$.escape(formatRequestDuration(active().durationMs))}</p>`);
              $.pop_element();
              $$renderer4.push(` `);
              if (active().phases?.length) {
                $$renderer4.push(`<!--[0--><table>`);
                $.push_element($$renderer4, "table", 77, 14);
                $$renderer4.push(`<caption class="sr-only">`);
                $.push_element($$renderer4, "caption", 77, 21);
                $$renderer4.push(`Measured phases</caption>`);
                $.pop_element();
                $$renderer4.push(`<thead>`);
                $.push_element($$renderer4, "thead", 77, 71);
                $$renderer4.push(`<tr>`);
                $.push_element($$renderer4, "tr", 77, 78);
                $$renderer4.push(`<th${$.attr_class($.clsx(styles.cell))}>`);
                $.push_element($$renderer4, "th", 77, 82);
                $$renderer4.push(`Phase</th>`);
                $.pop_element();
                $$renderer4.push(`<th${$.attr_class($.clsx(styles.cell))}>`);
                $.push_element($$renderer4, "th", 77, 116);
                $$renderer4.push(`Start</th>`);
                $.pop_element();
                $$renderer4.push(`<th${$.attr_class($.clsx(styles.cell))}>`);
                $.push_element($$renderer4, "th", 77, 150);
                $$renderer4.push(`Duration</th>`);
                $.pop_element();
                $$renderer4.push(`</tr>`);
                $.pop_element();
                $$renderer4.push(`</thead>`);
                $.pop_element();
                $$renderer4.push(`<tbody>`);
                $.push_element($$renderer4, "tbody", 77, 200);
                $$renderer4.push(`<!--[-->`);
                const each_array_1 = $.ensure_array_like(active().phases);
                for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                  let phase = each_array_1[$$index_1];
                  $$renderer4.push(`<tr>`);
                  $.push_element($$renderer4, "tr", 77, 237);
                  $$renderer4.push(`<th scope="row"${$.attr_class($.clsx(styles.cell))}>`);
                  $.push_element($$renderer4, "th", 77, 241);
                  $$renderer4.push(`${$.escape(phase.label)}</th>`);
                  $.pop_element();
                  $$renderer4.push(`<td${$.attr_class($.clsx(styles.cell))}>`);
                  $.push_element($$renderer4, "td", 77, 295);
                  $$renderer4.push(`${$.escape(formatRequestDuration(phase.startMs))}</td>`);
                  $.pop_element();
                  $$renderer4.push(`<td${$.attr_class($.clsx(styles.cell))}>`);
                  $.push_element($$renderer4, "td", 77, 362);
                  $$renderer4.push(`${$.escape(formatRequestDuration(phase.durationMs))}</td>`);
                  $.pop_element();
                  $$renderer4.push(`</tr>`);
                  $.pop_element();
                }
                $$renderer4.push(`<!--]--></tbody>`);
                $.pop_element();
                $$renderer4.push(`</table>`);
                $.pop_element();
              } else {
                $$renderer4.push(`<!--[-1--><p${$.attr_class($.clsx(styles.muted))}>`);
                $.push_element($$renderer4, "p", 78, 19);
                $$renderer4.push(`Timing phases not available.</p>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--> `);
              if (active().connection?.length) {
                $$renderer4.push(`<!--[0--><div>`);
                $.push_element($$renderer4, "div", 79, 43);
                $$renderer4.push(`<p class="font-medium">`);
                $.push_element($$renderer4, "p", 79, 48);
                $$renderer4.push(`Connection</p>`);
                $.pop_element();
                DescriptionList($$renderer4, {
                  gap: "sm",
                  items: active().connection.map(([term, detail]) => ({ term, detail }))
                });
                $$renderer4.push(`<!----></div>`);
                $.pop_element();
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--></div>`);
              $.pop_element();
            } else {
              $$renderer4.push("<!--[-1-->");
              const headers = panel === "request" ? active().requestHeaders : active().responseHeaders;
              const body = panel === "request" ? active().requestBody : active().responseBody;
              $$renderer4.push(`<div${$.attr_class($.clsx(styles.stack))}>`);
              $.push_element($$renderer4, "div", 84, 10);
              $$renderer4.push(`<p${$.attr_class($.clsx(styles.text))}>`);
              $.push_element($$renderer4, "p", 85, 12);
              $$renderer4.push(`${$.escape(active().method)} ${$.escape(active().target)} \xB7 ${$.escape(active().status)}</p>`);
              $.pop_element();
              $$renderer4.push(` `);
              if (active().error && panel === "response") {
                $$renderer4.push(`<!--[0--><p>`);
                $.push_element($$renderer4, "p", 86, 54);
                $$renderer4.push(`${$.escape(active().error)}</p>`);
                $.pop_element();
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--> <div>`);
              $.push_element($$renderer4, "div", 87, 12);
              $$renderer4.push(`<p class="font-medium">`);
              $.push_element($$renderer4, "p", 87, 17);
              $$renderer4.push(`Headers</p>`);
              $.pop_element();
              if (headers?.length) {
                $$renderer4.push("<!--[0-->");
                DescriptionList($$renderer4, {
                  gap: "sm",
                  items: headers.map(([term, detail]) => ({ term, detail }))
                });
              } else {
                $$renderer4.push(`<!--[-1--><p${$.attr_class($.clsx(styles.muted))}>`);
                $.push_element($$renderer4, "p", 87, 167);
                $$renderer4.push(`Not available.</p>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--></div>`);
              $.pop_element();
              $$renderer4.push(` <div>`);
              $.push_element($$renderer4, "div", 88, 12);
              $$renderer4.push(`<p class="font-medium">`);
              $.push_element($$renderer4, "p", 88, 17);
              $$renderer4.push(`Body</p>`);
              $.pop_element();
              if (body !== void 0) {
                $$renderer4.push(`<!--[0--><pre${$.attr_class($.clsx(styles.text))}>`);
                $.push_element($$renderer4, "pre", 88, 72);
                $$renderer4.push(`${$.escape(body)}</pre>`);
                $.pop_element();
              } else {
                $$renderer4.push(`<!--[-1--><p${$.attr_class($.clsx(styles.muted))}>`);
                $.push_element($$renderer4, "p", 88, 116);
                $$renderer4.push(`Not available.</p>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--></div>`);
              $.pop_element();
              $$renderer4.push(`</div>`);
              $.pop_element();
            }
            $$renderer4.push(`<!--]-->`);
          };
          $.prevent_snippet_stringification(actions);
          $.prevent_snippet_stringification(children);
          Tabs($$renderer3, {
            label: "Request views",
            items: tabItems(),
            triggerClass: "text-caption",
            value: tab,
            onvaluechange: selectTab,
            class: styles.tabs,
            contentClass: styles.detailBody,
            actions,
            children,
            $$slots: { actions: true, default: true }
          });
        }
        $$renderer3.push(`<!----></div>`);
        $.pop_element();
        $$renderer3.push(`</div>`);
        $.pop_element();
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
    },
    DeveloperRequestInspector
  );
}
DeveloperRequestInspector.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var DeveloperRequestInspector_default = DeveloperRequestInspector;
export {
  DeveloperRequestInspector_default as default
};
