use super::{EmptyState, LoadingIndicator, Tone, feedback, typography::Text};
use crate::{Appearance, IconName, TextRole, TypeRole as _};
use gpui_kit::{
    AnyElement, App, ElementId, FontWeight, Image as GpuiImage, InteractiveElement as _,
    IntoElement, ObjectFit, ParentElement, Pixels, RenderOnce, Role, SharedString,
    StatefulInteractiveElement as _, Styled as _, StyledImage as _, TestSupportExt as _, Window,
    div, img, px,
};
use std::sync::Arc;

/// Canonical icon size vocabulary matching Web `Icon`.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum IconSize {
    Sm,
    #[default]
    Md,
    Lg,
    Text,
}

/// Canonical Design System Icon wrapper over bundled Lucide glyphs.
#[derive(IntoElement)]
pub struct Icon {
    appearance: Appearance,
    name: IconName,
    size: IconSize,
}

impl Icon {
    pub fn new(appearance: &Appearance, name: IconName) -> Self {
        Self {
            appearance: appearance.clone(),
            name,
            size: IconSize::Md,
        }
    }

    pub fn size(mut self, size: IconSize) -> Self {
        self.size = size;
        self
    }

    fn pixels(&self) -> Pixels {
        let s = self.appearance.spatial();
        match self.size {
            IconSize::Sm => s.icon_size_sm(),
            IconSize::Md => s.icon_size_md(),
            IconSize::Lg => s.icon_size_lg(),
            IconSize::Text => self.appearance.text_size(TextRole::Body),
        }
    }
}

impl RenderOnce for Icon {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        self.name.render(self.pixels())
    }
}

/// Brand Logo placement respecting unaltered Brand Marks.
#[derive(IntoElement)]
pub struct Logo {
    appearance: Appearance,
    height: Pixels,
}

impl Logo {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            height: px(16.),
        }
    }

    pub fn height(mut self, height: Pixels) -> Self {
        self.height = height;
        self
    }
}

impl RenderOnce for Logo {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        // The web Logo keeps the same clearance around the Mark.
        div()
            .p(self.appearance.spatial().gap_sm())
            .child(self.appearance.brand_mark_at(self.height).into_any_element())
    }
}

/// Accessible image container with fit and explicit aspect-ratio reservation.
#[derive(IntoElement)]
pub struct Image {
    source: Arc<GpuiImage>,
    alt: SharedString,
    decorative: bool,
    fit: ObjectFit,
    width: Option<Pixels>,
    height: Option<Pixels>,
}

impl Image {
    pub fn new(source: Arc<GpuiImage>, alt: impl Into<SharedString>) -> Self {
        Self {
            source,
            alt: alt.into(),
            decorative: false,
            fit: ObjectFit::Cover,
            width: None,
            height: None,
        }
    }

    pub fn decorative(mut self, decorative: bool) -> Self {
        self.decorative = decorative;
        self
    }

    pub fn fit(mut self, fit: ObjectFit) -> Self {
        self.fit = fit;
        self
    }

    pub fn size(mut self, width: Pixels, height: Pixels) -> Self {
        self.width = Some(width);
        self.height = Some(height);
        self
    }
}

impl RenderOnce for Image {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let mut el = img(self.source).object_fit(self.fit);
        if let Some(w) = self.width {
            el = el.w(w);
        }
        if let Some(h) = self.height {
            el = el.h(h);
        }
        let box_el = div().overflow_hidden().child(el);
        if !self.decorative && !self.alt.is_empty() {
            box_el
                .id(SharedString::from(format!("image:{}", self.alt)))
                .test_support()
                .aria_label(self.alt)
                .into_any_element()
        } else {
            box_el.into_any_element()
        }
    }
}

/// Anchors a status dot or counter marker on the corner of a child element.
#[derive(IntoElement)]
pub struct Indicator {
    appearance: Appearance,
    tone: Tone,
    label: Option<SharedString>,
    children: crate::Children,
}

impl Indicator {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            tone: Tone::Info,
            label: None,
            children: crate::Children::new(),
        }
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }
}

impl ParentElement for Indicator {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Indicator {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let c = feedback::colors(a, self.tone);
        let marker = if let Some(label) = self.label {
            div()
                .absolute()
                .top(px(-4.))
                .right(px(-4.))
                .px(a.spatial().gap_sm())
                .rounded(px(9999.))
                .bg(c.foreground.gpui())
                .text_color(a.palette().on_primary.gpui())
                .type_role_tight(a, TextRole::Caption)
                .child(label)
        } else {
            div()
                .absolute()
                .top(px(-2.))
                .right(px(-2.))
                .w(px(8.))
                .h(px(8.))
                .rounded(px(9999.))
                .bg(c.foreground.gpui())
        };
        div()
            .relative()
            .flex()
            .items_center()
            .justify_center()
            .children(self.children)
            .child(marker)
    }
}

/// Inline status dot paired with a readable label using Feedback Roles.
#[derive(IntoElement)]
pub struct StatusIndicator {
    appearance: Appearance,
    tone: Tone,
    label: SharedString,
}

impl StatusIndicator {
    pub fn new(appearance: &Appearance, label: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            tone: Tone::Neutral,
            label: label.into(),
        }
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }
}

/// The dot alone, for a composite that writes the label itself.
pub(crate) fn status_dot(appearance: &Appearance, tone: Tone) -> impl IntoElement + use<> {
    div()
        .flex_none()
        .w(px(8.))
        .h(px(8.))
        .rounded(px(9999.))
        .bg(feedback::colors(appearance, tone).foreground.gpui())
}

impl RenderOnce for StatusIndicator {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        div()
            .flex()
            .flex_row()
            .items_center()
            .gap(a.spatial().gap_sm())
            .child(status_dot(a, self.tone))
            .child(Text::new(a, self.label).role(TextRole::Caption))
    }
}

/// Standalone metric readout with label, prominent figure, and optional supporting caption.
#[derive(IntoElement)]
pub struct Statistic {
    appearance: Appearance,
    label: SharedString,
    value: SharedString,
    caption: Option<SharedString>,
}

impl Statistic {
    pub fn new(
        appearance: &Appearance,
        label: impl Into<SharedString>,
        value: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            label: label.into(),
            value: value.into(),
            caption: None,
        }
    }

    pub fn caption(mut self, caption: impl Into<SharedString>) -> Self {
        self.caption = Some(caption.into());
        self
    }
}

impl RenderOnce for Statistic {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let mut col = div()
            .min_w_0()
            .flex()
            .flex_col()
            .gap(a.spatial().gap_sm())
            .child(Text::new(a, self.label).role(TextRole::Caption).muted(true))
            .child(
                a.text(TextRole::Title)
                    .font_family(a.sans_family())
                    .text_color(a.palette().ink.gpui())
                    .child(self.value),
            );
        if let Some(caption) = self.caption {
            col = col.child(Text::new(a, caption).role(TextRole::Caption).muted(true));
        }
        col
    }
}

/// Centered label/value block inside a radial gauge or donut chart center.
#[derive(IntoElement)]
pub struct RadialContent {
    appearance: Appearance,
    value: SharedString,
    label: Option<SharedString>,
}

impl RadialContent {
    pub fn new(appearance: &Appearance, value: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            value: value.into(),
            label: None,
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }
}

impl RenderOnce for RadialContent {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let mut center = div()
            .flex()
            .flex_col()
            .items_center()
            .justify_center()
            .child(
                a.text(TextRole::Heading)
                    .font_family(a.sans_family())
                    .text_color(a.palette().ink.gpui())
                    .child(self.value),
            );
        if let Some(label) = self.label {
            center = center.child(Text::new(a, label).role(TextRole::Caption).muted(true));
        }
        center
    }
}

/// Collection state machine shared across views.
#[derive(Clone, Debug, Default, Eq, PartialEq)]
pub enum ContentStateKind {
    Loading,
    Empty,
    Error(SharedString),
    #[default]
    Ready,
}

/// Renders loading, empty, error, or ready content using canonical DS primitives.
#[derive(IntoElement)]
pub struct ContentState {
    appearance: Appearance,
    id: ElementId,
    state: ContentStateKind,
    empty_title: SharedString,
    loading_label: SharedString,
    children: crate::Children,
}

impl ContentState {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, state: ContentStateKind) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            state,
            empty_title: "No items".into(),
            loading_label: "Loading".into(),
            children: crate::Children::new(),
        }
    }

    pub fn empty_title(mut self, title: impl Into<SharedString>) -> Self {
        self.empty_title = title.into();
        self
    }

    pub fn loading_label(mut self, label: impl Into<SharedString>) -> Self {
        self.loading_label = label.into();
        self
    }
}

impl ParentElement for ContentState {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for ContentState {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        match self.state {
            ContentStateKind::Loading => div()
                .w_full()
                .p(a.spatial().inset_md())
                .flex()
                .justify_center()
                .child(LoadingIndicator::new(a, self.id, self.loading_label))
                .into_any_element(),
            ContentStateKind::Empty => EmptyState::new(a, self.id, self.empty_title).into_any_element(),
            ContentStateKind::Error(message) => {
                super::Alert::new(a, self.id, message)
                    .tone(Tone::Danger)
                    .into_any_element()
            }
            ContentStateKind::Ready => div()
                .w_full()
                .min_w_0()
                .flex()
                .flex_col()
                .children(self.children)
                .into_any_element(),
        }
    }
}

/// Passive token-colored graphic for empty, error, search, or offline states.
#[derive(IntoElement)]
pub struct StateIllustration {
    appearance: Appearance,
    kind: SharedString,
}

impl StateIllustration {
    pub fn new(appearance: &Appearance, kind: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            kind: kind.into(),
        }
    }
}

impl RenderOnce for StateIllustration {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let p = a.palette();
        div()
            .id(SharedString::from(format!("state-illustration:{}", self.kind)))
            .test_support()
            .w(px(64.))
            .h(px(64.))
            .rounded(a.panel_radius())
            .border_1()
            .border_color(p.border.gpui())
            .bg(p.sunken.gpui())
            .flex()
            .items_center()
            .justify_center()
            .child(Icon::new(a, IconName::Database).size(IconSize::Lg))
            .aria_label(self.kind)
    }
}

/// Clips overflowing content at a bounded max height.
#[derive(IntoElement)]
pub struct ContentMask {
    max_height: Pixels,
    children: crate::Children,
}

impl ContentMask {
    pub fn new(max_height: Pixels) -> Self {
        Self {
            max_height,
            children: crate::Children::new(),
        }
    }
}

impl ParentElement for ContentMask {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for ContentMask {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        div()
            .w_full()
            .min_w_0()
            .max_h(self.max_height)
            .overflow_hidden()
            .children(self.children)
    }
}

/// Monospaced code presentation block with optional language label and sunken elevation.
#[derive(IntoElement)]
pub struct CodeBlock {
    appearance: Appearance,
    id: ElementId,
    code: SharedString,
    language: Option<SharedString>,
}

impl CodeBlock {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        code: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            code: code.into(),
            language: None,
        }
    }

    pub fn language(mut self, language: impl Into<SharedString>) -> Self {
        self.language = Some(language.into());
        self
    }
}

impl RenderOnce for CodeBlock {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let mut root = div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .w_full()
            .min_w_0()
            .overflow_hidden()
            .rounded(a.panel_radius())
            .border_1()
            .border_color(p.border.gpui())
            .bg(p.sunken.gpui())
            .flex()
            .flex_col();
        if let Some(lang) = self.language {
            root = root.child(
                div()
                    .px(s.inset_sm())
                    .py(s.gap_sm())
                    .border_b_1()
                    .border_color(p.border.gpui())
                    .child(Text::new(a, lang).role(TextRole::Caption).muted(true)),
            );
        }
        root.child(
            div()
                .p(s.inset_md())
                .child(a.text(TextRole::Code).text_color(p.ink.gpui()).child(self.code)),
        )
    }
}

/// Mathematical expression rendered in the canonical mono/formula style.
#[derive(IntoElement)]
pub struct MathExpression {
    appearance: Appearance,
    expression: SharedString,
    display: bool,
}

impl MathExpression {
    pub fn new(appearance: &Appearance, expression: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            expression: expression.into(),
            display: false,
        }
    }

    pub fn display(mut self, display: bool) -> Self {
        self.display = display;
        self
    }
}

impl RenderOnce for MathExpression {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let el = a
            .text(TextRole::Code)
            .text_color(a.palette().ink.gpui())
            .child(self.expression);
        if self.display {
            div()
                .w_full()
                .py(a.spatial().inset_sm())
                .flex()
                .justify_center()
                .child(el)
        } else {
            el
        }
    }
}

/// One event item in a Base `Timeline`.
pub struct TimelineItem {
    pub title: SharedString,
    pub timestamp: Option<SharedString>,
    pub description: Option<SharedString>,
    pub tone: Tone,
}

impl TimelineItem {
    pub fn new(title: impl Into<SharedString>) -> Self {
        Self {
            title: title.into(),
            timestamp: None,
            description: None,
            tone: Tone::Neutral,
        }
    }

    pub fn timestamp(mut self, ts: impl Into<SharedString>) -> Self {
        self.timestamp = Some(ts.into());
        self
    }

    pub fn description(mut self, desc: impl Into<SharedString>) -> Self {
        self.description = Some(desc.into());
        self
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }
}

/// Vertical sequence of timestamped events with semantic markers.
#[derive(IntoElement)]
pub struct Timeline {
    appearance: Appearance,
    items: Vec<TimelineItem>,
}

impl Timeline {
    pub fn new(appearance: &Appearance, items: Vec<TimelineItem>) -> Self {
        Self {
            appearance: appearance.clone(),
            items,
        }
    }
}

impl RenderOnce for Timeline {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let border = a.palette().border.gpui();
        let total = self.items.len();
        let mut root = div().w_full().min_w_0().flex().flex_col();
        for (idx, item) in self.items.into_iter().enumerate() {
            let marker_color = feedback::colors(a, item.tone).foreground.gpui();
            let mut rail = div()
                .flex()
                .flex_col()
                .items_center()
                .child(div().mt(px(4.)).w(px(8.)).h(px(8.)).rounded(px(9999.)).bg(marker_color));
            if idx + 1 < total {
                rail = rail.child(div().flex_1().w(px(1.)).bg(border));
            }
            let mut body = div()
                .flex_1()
                .min_w_0()
                .pb(s.layout_gap_sm())
                .flex()
                .flex_col()
                .gap(s.gap_sm())
                .child(Text::new(a, item.title).medium(true));
            if let Some(ts) = item.timestamp {
                body = body.child(Text::new(a, ts).role(TextRole::Caption).muted(true));
            }
            if let Some(desc) = item.description {
                body = body.child(Text::new(a, desc).muted(true));
            }
            root = root.child(div().flex().flex_row().gap(s.gap_md()).child(rail).child(body));
        }
        root
    }
}

/// Base semantic content table matching Web `kits/base/src/Table.svelte`.
#[derive(IntoElement)]
pub struct Table {
    appearance: Appearance,
    headers: Vec<SharedString>,
    rows: Vec<Vec<SharedString>>,
    striped: bool,
}

impl Table {
    pub fn new(
        appearance: &Appearance,
        headers: impl IntoIterator<Item = impl Into<SharedString>>,
        rows: Vec<Vec<SharedString>>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            headers: headers.into_iter().map(Into::into).collect(),
            rows,
            striped: false,
        }
    }

    pub fn striped(mut self, striped: bool) -> Self {
        self.striped = striped;
        self
    }
}

impl RenderOnce for Table {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let mut root = div()
            .w_full()
            .min_w_0()
            .overflow_hidden()
            .rounded(a.panel_radius())
            .border_1()
            .border_color(p.border.gpui())
            .flex()
            .flex_col();

        if !self.headers.is_empty() {
            let mut header_row = div()
                .w_full()
                .flex()
                .flex_row()
                .bg(p.sunken.gpui())
                .border_b_1()
                .border_color(p.border.gpui());
            for col in self.headers {
                header_row = header_row.child(
                    div()
                        .flex_1()
                        .min_w_0()
                        .px(s.inset_sm())
                        .py(s.gap_sm())
                        .child(
                            a.text(TextRole::Caption)
                                .font_weight(FontWeight::MEDIUM)
                                .text_color(p.muted.gpui())
                                .child(col),
                        ),
                );
            }
            root = root.child(header_row);
        }

        for (idx, row_cells) in self.rows.into_iter().enumerate() {
            let mut row = div().w_full().flex().flex_row();
            if idx > 0 {
                row = row.border_t_1().border_color(p.border.gpui());
            }
            if self.striped && idx % 2 == 1 {
                row = row.bg(p.sunken.gpui());
            }
            for cell in row_cells {
                row = row.child(
                    div()
                        .flex_1()
                        .min_w_0()
                        .px(s.inset_sm())
                        .py(s.gap_sm())
                        .child(Text::new(a, cell)),
                );
            }
            root = root.child(row);
        }
        root
    }
}
