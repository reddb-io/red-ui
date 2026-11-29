import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { table as tableAppearance } from "./table.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "caption",
  "columns",
  "rows",
  "rowHeader",
  "cell",
  "class",
  "containerClass",
  "captionClass",
  "headerClass",
  "rowClass",
  "headClass",
  "cellClass"
]);
var root = $.from_html(`<th scope="col"> </th>`);
var root_1 = $.from_html(`<th scope="row"><!></th>`);
var root_2 = $.from_html(`<td><!></td>`);
var root_3 = $.from_html(`<tr></tr>`);
var root_4 = $.from_html(`<div data-table-scroll="" role="region" tabindex="0"><table><caption> </caption><thead><tr></tr></thead><tbody></tbody></table></div>`);
function Table($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  let rowHeader = $.prop($$props, "rowHeader", 19, () => $$props.columns[0]?.key), rest = $.rest_props($$props, rest_excludes);
  const captionId = `${uid}-caption`;
  const styles = tableAppearance();
  var div = root_4();
  var table = $.child(div);
  $.attribute_effect(table, ($0) => ({ ...rest, "data-table": true, class: $0 }), [() => styles.table({ class: $$props.class })]);
  var caption_1 = $.child(table);
  var text = $.only_child(caption_1, true);
  var thead = $.sibling(caption_1);
  var tr = $.child(thead);
  $.each(tr, 21, () => $$props.columns, (column) => column.key, ($$anchor2, column) => {
    var th = root();
    var text_1 = $.only_child(th, true);
    $.template_effect(
      ($0) => {
        $.set_class(th, 1, $0);
        $.set_text(text_1, $.get(column).header);
      },
      [() => $.clsx(styles.head({ class: $$props.headClass }))]
    );
    $.append($$anchor2, th);
  });
  $.reset(tr);
  $.reset(thead);
  var tbody = $.sibling(thead);
  $.each(tbody, 21, () => $$props.rows, $.index, ($$anchor2, row, rowIndex) => {
    var tr_1 = root_3();
    $.each(tr_1, 21, () => $$props.columns, (column) => column.key, ($$anchor3, column) => {
      const value = $.derived(() => $.get(row)[$.get(column).key]);
      var fragment = $.comment();
      var node = $.first_child(fragment);
      {
        var consequent_1 = ($$anchor4) => {
          var th_1 = root_1();
          var node_1 = $.child(th_1);
          {
            var consequent = ($$anchor5) => {
              var fragment_1 = $.comment();
              var node_2 = $.first_child(fragment_1);
              $.snippet(node_2, () => $$props.cell, () => ({
                column: $.get(column),
                row: $.get(row),
                value: $.get(value),
                rowIndex
              }));
              $.append($$anchor5, fragment_1);
            };
            var alternate = ($$anchor5) => {
              var text_2 = $.text();
              $.template_effect(() => $.set_text(text_2, $.get(value)));
              $.append($$anchor5, text_2);
            };
            $.if(node_1, ($$render) => {
              if ($$props.cell) $$render(consequent);
              else $$render(alternate, -1);
            });
          }
          $.reset(th_1);
          $.template_effect(($0) => $.set_class(th_1, 1, $0), [() => $.clsx(styles.cell({ class: $$props.cellClass }))]);
          $.append($$anchor4, th_1);
        };
        var alternate_2 = ($$anchor4) => {
          var td = root_2();
          var node_3 = $.child(td);
          {
            var consequent_2 = ($$anchor5) => {
              var fragment_3 = $.comment();
              var node_4 = $.first_child(fragment_3);
              $.snippet(node_4, () => $$props.cell, () => ({
                column: $.get(column),
                row: $.get(row),
                value: $.get(value),
                rowIndex
              }));
              $.append($$anchor5, fragment_3);
            };
            var alternate_1 = ($$anchor5) => {
              var text_3 = $.text();
              $.template_effect(() => $.set_text(text_3, $.get(value)));
              $.append($$anchor5, text_3);
            };
            $.if(node_3, ($$render) => {
              if ($$props.cell) $$render(consequent_2);
              else $$render(alternate_1, -1);
            });
          }
          $.reset(td);
          $.template_effect(($0) => $.set_class(td, 1, $0), [() => $.clsx(styles.cell({ class: $$props.cellClass }))]);
          $.append($$anchor4, td);
        };
        $.if(node, ($$render) => {
          if ($.get(column).key === rowHeader()) $$render(consequent_1);
          else $$render(alternate_2, -1);
        });
      }
      $.append($$anchor3, fragment);
    });
    $.reset(tr_1);
    $.template_effect(($0) => $.set_class(tr_1, 1, $0), [() => $.clsx(styles.row({ class: $$props.rowClass }))]);
    $.append($$anchor2, tr_1);
  });
  $.reset(tbody);
  $.reset(table);
  $.reset(div);
  $.template_effect(
    ($0, $1, $2, $3) => {
      $.set_attribute(div, "aria-labelledby", captionId);
      $.set_class(div, 1, $0);
      $.set_attribute(caption_1, "id", captionId);
      $.set_class(caption_1, 1, $1);
      $.set_text(text, $$props.caption);
      $.set_class(thead, 1, $2);
      $.set_class(tr, 1, $3);
    },
    [
      () => $.clsx(styles.root({ class: $$props.containerClass })),
      () => $.clsx(styles.caption({ class: $$props.captionClass })),
      () => $.clsx(styles.header({ class: $$props.headerClass })),
      () => $.clsx(styles.row({ class: $$props.rowClass }))
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  Table as default
};
