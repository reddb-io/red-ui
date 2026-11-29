ChangeReview[$.FILENAME] = "kits/app/src/composites/ChangeReview.svelte";
import * as $ from "svelte/internal/server";
import { Button, StatusIndicator } from "@reddb-io/design-system/base";
import { changeReview } from "../change-review.variants.js";
import { reviewChanges } from "../core/change-review.js";
function ChangeReview($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        title,
        items,
        applying = false,
        blockedReason,
        onapplyrequest,
        ondiscardrequest,
        beforeLabel = "Before",
        afterLabel = "After",
        applyLabel = "Apply changes",
        discardLabel = "Discard all",
        discardItemLabel = "Discard",
        emptyLabel = "No pending changes",
        pendingLabel = "Pending",
        applyingLabel = "Applying",
        appliedLabel = "Applied",
        failedLabel = "Failed",
        headingLevel = 2,
        class: className
      } = $$props;
      const s = changeReview();
      const review = $.derived(() => reviewChanges(items));
      const busy = $.derived(() => applying || review().applying);
      const states = $.derived(() => ({
        pending: pendingLabel,
        applying: applyingLabel,
        applied: appliedLabel,
        failed: failedLabel
      }));
      const $$tag = `h${headingLevel}`;
      $.validate_dynamic_element_tag(() => $$tag);
      $.validate_void_dynamic_element(() => $$tag);
      $$renderer2.push(`<section data-change-review=""${$.attr("aria-label", title)}${$.attr("aria-busy", busy())}${$.attr_class($.clsx(s.root({ class: className })))}>`);
      $.push_element($$renderer2, "section", 45, 0);
      $.push_element($$renderer2, $$tag, 51, 2);
      $.element(
        $$renderer2,
        $$tag,
        () => {
          $$renderer2.push(`${$.attr_class($.clsx(s.title()))}`);
        },
        () => {
          $$renderer2.push(`${$.escape(title)}`);
        }
      );
      $.pop_element();
      $$renderer2.push(` <ol${$.attr_class($.clsx(s.list()))}>`);
      $.push_element($$renderer2, "ol", 54, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(review().items);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let item = each_array[$$index];
        $$renderer2.push(`<li${$.attr("data-review-change", item.id)}${$.attr("data-state", item.state ?? "pending")}${$.attr_class($.clsx(s.item()))}>`);
        $.push_element($$renderer2, "li", 56, 6);
        $$renderer2.push(`<div${$.attr_class($.clsx(s.header()))}>`);
        $.push_element($$renderer2, "div", 61, 8);
        $$renderer2.push(`<span${$.attr_class($.clsx(s.name()))}>`);
        $.push_element($$renderer2, "span", 62, 10);
        $$renderer2.push(`${$.escape(item.label)}</span>`);
        $.pop_element();
        StatusIndicator($$renderer2, {
          label: states()[item.state ?? "pending"],
          tone: item.state === "failed" ? "danger" : item.state === "applied" ? "success" : "neutral"
        });
        $$renderer2.push(`<!----> `);
        if (ondiscardrequest && item.state !== "applied") {
          $$renderer2.push("<!--[0-->");
          Button($$renderer2, {
            variant: "ghost",
            size: "sm",
            disabled: busy(),
            "aria-label": `${discardItemLabel} ${item.label}`,
            onclick: () => ondiscardrequest?.([item.id]),
            children: $.prevent_snippet_stringification(($$renderer3) => {
              $$renderer3.push(`<!---->${$.escape(discardItemLabel)}`);
            }),
            $$slots: { default: true }
          });
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer2.push(` `);
        if (item.description) {
          $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.context()))}>`);
          $.push_element($$renderer2, "p", 79, 30);
          $$renderer2.push(`${$.escape(item.description)}</p>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <dl${$.attr_class($.clsx(s.comparison()))}>`);
        $.push_element($$renderer2, "dl", 80, 8);
        $$renderer2.push(`<div${$.attr_class($.clsx(s.pair()))}>`);
        $.push_element($$renderer2, "div", 81, 10);
        $$renderer2.push(`<dt${$.attr_class($.clsx(s.term()))}>`);
        $.push_element($$renderer2, "dt", 82, 12);
        $$renderer2.push(`${$.escape(beforeLabel)}</dt>`);
        $.pop_element();
        $$renderer2.push(` <dd${$.attr_class($.clsx(s.value()))}>`);
        $.push_element($$renderer2, "dd", 83, 12);
        $$renderer2.push(`${$.escape(item.before)}</dd>`);
        $.pop_element();
        $$renderer2.push(`</div>`);
        $.pop_element();
        $$renderer2.push(` <div${$.attr_class($.clsx(s.pair()))}>`);
        $.push_element($$renderer2, "div", 85, 10);
        $$renderer2.push(`<dt${$.attr_class($.clsx(s.term()))}>`);
        $.push_element($$renderer2, "dt", 86, 12);
        $$renderer2.push(`${$.escape(afterLabel)}</dt>`);
        $.pop_element();
        $$renderer2.push(` <dd${$.attr_class($.clsx(s.value()))}>`);
        $.push_element($$renderer2, "dd", 87, 12);
        $$renderer2.push(`${$.escape(item.after)}</dd>`);
        $.pop_element();
        $$renderer2.push(`</div>`);
        $.pop_element();
        $$renderer2.push(`</dl>`);
        $.pop_element();
        $$renderer2.push(` `);
        if (item.error) {
          $$renderer2.push(`<!--[0--><p role="alert"${$.attr_class($.clsx(s.error()))}>`);
          $.push_element($$renderer2, "p", 90, 24);
          $$renderer2.push(`${$.escape(item.error)}</p>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></li>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ol>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (!items.length) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.context()))}>`);
        $.push_element($$renderer2, "p", 94, 21);
        $$renderer2.push(`${$.escape(emptyLabel)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (blockedReason) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.context()))}>`);
        $.push_element($$renderer2, "p", 95, 21);
        $$renderer2.push(`${$.escape(blockedReason)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (onapplyrequest || ondiscardrequest) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(s.actions()))}>`);
        $.push_element($$renderer2, "div", 96, 42);
        if (ondiscardrequest) {
          $$renderer2.push("<!--[0-->");
          Button($$renderer2, {
            variant: "ghost",
            disabled: busy() || !review().actionable.length,
            onclick: () => ondiscardrequest?.([...review().actionable]),
            children: $.prevent_snippet_stringification(($$renderer3) => {
              $$renderer3.push(`<!---->${$.escape(discardLabel)}`);
            }),
            $$slots: { default: true }
          });
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> `);
        if (onapplyrequest) {
          $$renderer2.push("<!--[0-->");
          Button($$renderer2, {
            disabled: busy() || !!blockedReason || !review().actionable.length,
            loading: busy(),
            onclick: () => onapplyrequest?.([...review().actionable]),
            children: $.prevent_snippet_stringification(($$renderer3) => {
              $$renderer3.push(`<!---->${$.escape(applyLabel)}`);
            }),
            $$slots: { default: true }
          });
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></section>`);
      $.pop_element();
    },
    ChangeReview
  );
}
ChangeReview.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ChangeReview_default = ChangeReview;
export {
  ChangeReview_default as default
};
