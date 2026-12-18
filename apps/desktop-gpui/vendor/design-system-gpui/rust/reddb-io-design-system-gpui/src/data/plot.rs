use crate::{Appearance, TextRole};
use gpui_kit::{
    Bounds, Hsla, IntoElement, ParentElement as _, PathBuilder, Pixels, Point, Styled, Window,
    canvas, div, fill, point, px, size,
};

#[derive(Clone, Copy, Debug, PartialEq)]
pub(super) struct Range {
    pub min: f64,
    pub max: f64,
}

impl Range {
    pub fn from_values(values: impl IntoIterator<Item = f64>) -> Option<Self> {
        let mut values = values.into_iter().filter(|value| value.is_finite());
        let first = values.next()?;
        Some(values.fold(
            Self {
                min: first,
                max: first,
            },
            |range, value| Self {
                min: range.min.min(value),
                max: range.max.max(value),
            },
        ))
    }

    pub fn include_zero(self) -> Self {
        Self {
            min: self.min.min(0.),
            max: self.max.max(0.),
        }
    }

    pub fn fraction(self, value: f64) -> f32 {
        let span = self.max - self.min;
        if span == 0. {
            return 0.5;
        }
        let fraction = if span.is_finite() {
            (value - self.min) / span
        } else {
            (value / 2. - self.min / 2.) / (self.max / 2. - self.min / 2.)
        };
        fraction.clamp(0., 1.) as f32
    }

    pub fn summary(self) -> String {
        format!("Minimum {}, maximum {}", number(self.min), number(self.max))
    }
}

pub(super) fn number(value: f64) -> String {
    let magnitude = value.abs();
    if magnitude >= 1_000_000. || (magnitude > 0. && magnitude < 0.01) {
        format!("{value:.2e}")
    } else {
        format!("{value:.2}")
            .trim_end_matches('0')
            .trim_end_matches('.')
            .to_owned()
    }
}

pub(super) struct Trace {
    pub shape: Option<ChartCurve>,
    pub dashed: bool,
    pub color: Hsla,
    pub points: Vec<Option<(f32, f32)>>,
}

/// Interpolation for line and area plots.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum ChartCurve {
    /// Monotone curves through the samples, with no overshoot between neighbours.
    #[default]
    Smooth,
    /// Straight segments between samples.
    Linear,
    /// Hold the current value until the next measurement.
    Step,
}

pub(super) enum Marks {
    Traces {
        traces: Vec<Trace>,
        area_baseline: Option<f32>,
        curve: ChartCurve,
    },
    Bars {
        contiguous: bool,
        values: Vec<Option<f32>>,
        baseline: f32,
        color: Hsla,
    },
}

pub(super) fn drawing(
    appearance: &Appearance,
    grid: bool,
    marks: Marks,
) -> impl IntoElement + Styled + use<> {
    let grid_color = appearance.palette().border.gpui();
    let baseline_color = appearance.palette().muted.gpui();
    canvas(
        |_, _, _| (),
        move |bounds, (), window, _| {
            if bounds.size.width <= px(0.) || bounds.size.height <= px(0.) {
                return;
            }
            if grid {
                for fraction in [0., 0.5, 1.] {
                    let start = project(bounds, 0., fraction);
                    window.paint_quad(fill(
                        Bounds::new(
                            point(start.x, (start.y - px(0.5)).max(bounds.top())),
                            size(bounds.size.width, px(1.)),
                        ),
                        grid_color,
                    ));
                }
            }
            match marks {
                Marks::Traces {
                    traces,
                    area_baseline,
                    curve,
                } => {
                    let plot = bounds.inset(
                        px(2.)
                            .min(bounds.size.width / 2.)
                            .min(bounds.size.height / 2.),
                    );
                    for trace in traces {
                        for segment in trace
                            .points
                            .split(Option::is_none)
                            .filter(|segment| !segment.is_empty())
                        {
                            let points =
                                segment.iter().flatten().map(|&(x, y)| project(plot, x, y));
                            paint_trace(
                                window,
                                points,
                                area_baseline.map(|y| project(plot, 0., y).y),
                                trace.color,
                                trace.shape.unwrap_or(curve),
                                trace.dashed,
                            );
                        }
                    }
                }
                Marks::Bars {
                    contiguous,
                    values,
                    baseline,
                    color,
                } => {
                    let slot = bounds.size.width / values.len().max(1) as f32;
                    let width = if contiguous { slot } else { slot * 0.65 };
                    let zero = project(bounds, 0., baseline).y;
                    if grid && baseline > 0. && baseline < 1. {
                        window.paint_quad(fill(
                            Bounds::new(
                                point(bounds.left(), zero - px(0.5)),
                                size(bounds.size.width, px(1.)),
                            ),
                            baseline_color,
                        ));
                    }
                    for (index, value) in values.into_iter().enumerate() {
                        let Some(value) = value else { continue };
                        let y = project(bounds, 0., value).y;
                        if y != zero {
                            window.paint_quad(fill(
                                Bounds::new(
                                    point(
                                        bounds.left() + slot * index as f32 + (slot - width) / 2.,
                                        y.min(zero),
                                    ),
                                    size(width, (y - zero).abs()),
                                ),
                                color,
                            ));
                        }
                    }
                }
            }
        },
    )
    .w_full()
}

fn project(bounds: Bounds<Pixels>, x: f32, y: f32) -> Point<Pixels> {
    point(
        bounds.left() + bounds.size.width * x,
        bounds.bottom() - bounds.size.height * y,
    )
}

fn paint_trace(
    window: &mut Window,
    mut points: impl Iterator<Item = Point<Pixels>>,
    baseline: Option<Pixels>,
    color: Hsla,
    curve: ChartCurve,
    dashed: bool,
) {
    let Some(first) = points.next() else { return };
    let Some(second) = points.next() else {
        window.paint_quad(fill(
            Bounds::new(
                point(first.x - px(1.5), first.y - px(1.5)),
                size(px(3.), px(3.)),
            ),
            color,
        ));
        return;
    };
    let mut line = PathBuilder::stroke(px(2.));
    if dashed {
        line = line.dash_array(&[px(4.), px(3.)]);
    }
    let mut area = baseline.map(|y| {
        let mut path = PathBuilder::fill();
        path.move_to(point(first.x, y));
        path
    });
    line.move_to(first);
    if let Some(area) = area.as_mut() {
        area.line_to(first);
    }
    let mut previous = None;
    let mut last = first;
    let mut points = std::iter::once(second).chain(points).peekable();
    while let Some(current) = points.next() {
        let controls = match curve {
            ChartCurve::Smooth => curve_controls(previous, last, current, points.peek().copied()),
            ChartCurve::Linear | ChartCurve::Step => None,
        };
        for path in std::iter::once(&mut line).chain(area.as_mut()) {
            if let Some((a, b)) = controls {
                path.cubic_bezier_to(current, a, b);
            } else {
                if curve == ChartCurve::Step {
                    path.line_to(point(current.x, last.y));
                }
                path.line_to(current);
            }
        }
        previous = Some(last);
        last = current;
    }
    if let Some((mut area, y)) = area.zip(baseline) {
        area.line_to(point(last.x, y));
        area.close();
        if let Ok(path) = area.build() {
            window.paint_path(path, color.opacity(0.18));
        }
    }
    if let Ok(path) = line.build() {
        window.paint_path(path, color);
    }
}

fn curve_controls(
    previous: Option<Point<Pixels>>,
    start: Point<Pixels>,
    end: Point<Pixels>,
    next: Option<Point<Pixels>>,
) -> Option<(Point<Pixels>, Point<Pixels>)> {
    let width = (end.x - start.x).as_f32() as f64;
    if width <= 0. {
        return None;
    }
    let rise = (end.y - start.y).as_f32() as f64;
    let slope = rise / width;
    let left = previous.map(|point| tangent(point, start, end));
    let right = next.map(|point| tangent(start, end, point));
    let left = left.unwrap_or_else(|| (3. * slope - right.unwrap_or(slope)) / 2.);
    let right = right.unwrap_or((3. * slope - left) / 2.);
    let step = width / 3.;
    let low = start.y.min(end.y);
    let high = start.y.max(end.y);
    Some((
        point(
            start.x + px(step as f32),
            (start.y + px((left * step) as f32)).clamp(low, high),
        ),
        point(
            end.x - px(step as f32),
            (end.y - px((right * step) as f32)).clamp(low, high),
        ),
    ))
}

// Steffen's monotone tangent, weighted by the adjacent time intervals.
fn tangent(before: Point<Pixels>, at: Point<Pixels>, after: Point<Pixels>) -> f64 {
    let left_width = (at.x - before.x).as_f32() as f64;
    let right_width = (after.x - at.x).as_f32() as f64;
    if left_width <= 0. || right_width <= 0. {
        return 0.;
    }
    let left = (at.y - before.y).as_f32() as f64 / left_width;
    let right = (after.y - at.y).as_f32() as f64 / right_width;
    if left * right <= 0. {
        return 0.;
    }
    let weighted = (left * right_width + right * left_width) / (left_width + right_width);
    left.signum() * (2. * left.abs().min(right.abs())).min(weighted.abs())
}

pub(super) fn empty(appearance: &Appearance) -> impl IntoElement + Styled + use<> {
    div().w_full().flex().items_center().justify_center().child(
        appearance
            .text(TextRole::Caption)
            .text_color(appearance.palette().muted.gpui())
            .child("No samples"),
    )
}

pub(super) fn axis(appearance: &Appearance, range: Range) -> impl IntoElement + Styled + use<> {
    div()
        .flex()
        .flex_col()
        .justify_between()
        .items_end()
        .children(
            [range.max, range.min.midpoint(range.max), range.min].map(|value| {
                appearance
                    .text(TextRole::Caption)
                    .text_color(appearance.palette().muted.gpui())
                    .child(number(value))
            }),
        )
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn smooth_curve_preserves_local_extrema_with_irregular_and_duplicate_times() {
        let samples = [(0., 2.), (8., 5.), (9., 12.), (17., 12.), (22., 4.)]
            .map(|(x, y)| point(px(x), px(y)));
        for (index, segment) in samples.windows(2).enumerate() {
            let [start, end] = [segment[0], segment[1]];
            let previous = index.checked_sub(1).map(|index| samples[index]);
            let next = samples.get(index + 2).copied();
            let (a, b) = curve_controls(previous, start, end, next).unwrap();
            assert!(start.x < a.x && a.x < b.x && b.x < end.x);
            let range = start.y.min(end.y)..=start.y.max(end.y);
            assert!(range.contains(&a.y) && range.contains(&b.y));
        }
        let (a, b) =
            curve_controls(Some(samples[1]), samples[2], samples[3], Some(samples[4])).unwrap();
        assert_eq!(a.y, samples[2].y);
        assert_eq!(b.y, samples[3].y);
        let same_time = point(samples[2].x, samples[4].y);
        assert!(curve_controls(None, samples[2], same_time, None).is_none());
        let (a, _) = curve_controls(Some(same_time), samples[2], samples[3], None).unwrap();
        assert_eq!(a.y, samples[2].y);
    }

    #[test]
    fn domains_ignore_missing_samples_and_handle_signed_and_extreme_values() {
        assert!(Range::from_values([f64::NAN, f64::INFINITY]).is_none());
        let signed = Range::from_values([-8., 4., f64::NAN])
            .unwrap()
            .include_zero();
        assert_eq!(signed.fraction(0.), 2. / 3.);
        assert_eq!(Range::from_values([3., 3.]).unwrap().fraction(3.), 0.5);
        let extremes = Range::from_values([-f64::MAX, f64::MAX]).unwrap();
        assert_eq!(extremes.fraction(-f64::MAX), 0.);
        assert_eq!(extremes.fraction(0.), 0.5);
        assert_eq!(extremes.fraction(f64::MAX), 1.);
        assert_eq!(number(12.5), "12.5");
    }
}
