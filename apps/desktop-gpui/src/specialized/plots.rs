use gpui_kit::{IntoElement, PathBuilder, Styled, canvas, point, px};
use reddb_gpui::Appearance;

pub(super) fn line(a: &Appearance, series: Vec<Vec<(f64, f64)>>) -> impl IntoElement {
    let palette = [
        a.palette().primary.gpui(),
        a.palette().success.gpui(),
        a.palette().muted.gpui(),
    ];
    canvas(
        |_, _, _| (),
        move |bounds, _, window, _| {
            let (mut min_x, mut max_x, mut min_y, mut max_y) = (
                f64::INFINITY,
                f64::NEG_INFINITY,
                f64::INFINITY,
                f64::NEG_INFINITY,
            );
            for &(x, y) in series.iter().flatten() {
                min_x = min_x.min(x);
                max_x = max_x.max(x);
                min_y = min_y.min(y);
                max_y = max_y.max(y);
            }
            let inset = px(12.);
            let width = (bounds.size.width - inset * 2.).max(px(0.));
            let height = (bounds.size.height - inset * 2.).max(px(0.));
            let scale = |value: f64, low: f64, high: f64| {
                if high == low {
                    0.5
                } else {
                    ((value - low) / (high - low)) as f32
                }
            };
            for (index, points) in series.iter().enumerate() {
                let mut line = PathBuilder::stroke(px(2.));
                for (i, &(x, y)) in points.iter().enumerate() {
                    let p = point(
                        bounds.left() + inset + width * scale(x, min_x, max_x),
                        bounds.bottom() - inset - height * scale(y, min_y, max_y),
                    );
                    if i == 0 {
                        line.move_to(p);
                    } else {
                        line.line_to(p);
                    }
                    if points.len() == 1 {
                        line.line_to(point(p.x + px(5.), p.y));
                    }
                }
                if let Ok(path) = line.build() {
                    window.paint_path(path, palette[index % palette.len()]);
                }
            }
        },
    )
    .w_full()
    .h(px(168.))
}
