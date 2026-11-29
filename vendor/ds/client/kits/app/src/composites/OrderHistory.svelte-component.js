import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { SectionHeading, Table } from "@reddb-io/design-system/base";
import { DEFAULT_ORDER_HISTORY_LABELS, orderHistory } from "./order-history.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "level",
  "caption",
  "orders",
  "labels",
  "class"
]);
var root = $.from_html(`<time> </time>`);
var root_1 = $.from_html(`<section><!> <!></section>`);
function OrderHistory($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  const cell = ($$anchor2, $$arg0) => {
    let column = () => ($$arg0?.()).column;
    let value = () => ($$arg0?.()).value;
    let rowIndex = () => ($$arg0?.()).rowIndex;
    var fragment = $.comment();
    var node = $.first_child(fragment);
    {
      var consequent = ($$anchor3) => {
        var time = root();
        var text = $.only_child(time, true);
        $.template_effect(() => {
          $.set_attribute(time, "datetime", $$props.orders[rowIndex()]?.placedAt);
          $.set_text(text, value());
        });
        $.append($$anchor3, time);
      };
      var alternate = ($$anchor3) => {
        var text_1 = $.text();
        $.template_effect(() => $.set_text(text_1, value()));
        $.append($$anchor3, text_1);
      };
      $.if(node, ($$render) => {
        if (column().key === "placed") $$render(consequent);
        else $$render(alternate, -1);
      });
    }
    $.append($$anchor2, fragment);
  };
  const level = $.prop($$props, "level", 3, 2), labels = $.prop($$props, "labels", 19, () => ({})), rest = $.rest_props($$props, rest_excludes);
  const titleId = `${uid}-title`;
  const vocabulary = $.derived(() => ({ ...DEFAULT_ORDER_HISTORY_LABELS, ...labels() }));
  const columns = $.derived(() => [
    { key: "order", header: $.get(vocabulary).order },
    { key: "placed", header: $.get(vocabulary).placed },
    { key: "status", header: $.get(vocabulary).status },
    { key: "total", header: $.get(vocabulary).total }
  ]);
  const rows = $.derived(() => $$props.orders.map((order) => ({
    order: order.id,
    placed: order.placed,
    status: order.status,
    total: order.total
  })));
  const styles = orderHistory();
  var section = root_1();
  $.attribute_effect(
    section,
    ($0) => ({
      ...rest,
      "data-order-history": true,
      "aria-labelledby": rest["aria-label"] ? void 0 : titleId,
      class: $0
    }),
    [() => styles.root({ class: $$props.class })]
  );
  var node_1 = $.child(section);
  {
    let $0 = $.derived(() => styles.heading());
    SectionHeading(node_1, {
      get id() {
        return titleId;
      },
      get title() {
        return $$props.title;
      },
      get level() {
        return level();
      },
      rule: false,
      get class() {
        return $.get($0);
      }
    });
  }
  var node_2 = $.sibling(node_1, 2);
  Table(node_2, {
    get caption() {
      return $$props.caption;
    },
    get columns() {
      return $.get(columns);
    },
    get rows() {
      return $.get(rows);
    },
    rowHeader: "order",
    get cell() {
      return cell;
    }
  });
  $.reset(section);
  $.append($$anchor, section);
  $.pop();
}
export {
  OrderHistory as default
};
