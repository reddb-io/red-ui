//! RedDB tokens, brand assets and application components for GPUI.

/// Scoped observation and input for opted-in GPUI windows.
#[cfg(feature = "test-support")]
pub mod automation;
/// Semantic controls and typography used by the App and Data kits.
pub mod base;
mod design_system;
include!("kits.rs");
/// Generated renderer-agnostic Component Specs.
pub mod specs;
mod tokens;

pub use design_system::{
    BrandAssets, DESIGN_SYSTEM_SCHEMA_VERSION, DesignSystemBundle, DesignSystemError, ThemeDirection,
    DesignSystemSource, WorkspaceColors,
};
/// GPUI and GPUI Kit types at the version used by this crate.
pub use gpui_kit as gpui;
pub use tokens::{Color, Density, MotionLevel, MotionSpec, Palette, Scheme, SeriesRole, Spacing, SpatialRoles};

use gpui_kit::component::{
    Icon, Selectable, Sizable, Size, WindowExt,
    button::{Button, ButtonRounded, ButtonVariants},
    input::{Editor, EditorState, GutterStyle, Input, InputState},
    theme::{Theme, ThemeConfig},
};
use gpui_kit::prelude::FluentBuilder as _;
use gpui_kit::{
    AnyElement, App, AssetSource, Div, ElementId, Entity, Focusable, FontWeight, Global, Image,
    InteractiveElement, IntoElement, ObjectFit, ParentElement, Pixels, Result as GpuiResult,
    SharedString, StatefulInteractiveElement as _, Styled, StyledImage, TestSupportExt, Window,
    div, img, px, transparent_black,
};
use std::{borrow::Cow, cell::Cell, rc::Rc, sync::Arc};

/// Inline-buffered child list avoiding heap allocation for containers with <= 4 children.
pub(crate) type Children = smallvec::SmallVec<[AnyElement; 4]>;

const BUNDLED_ICONS: &[(&str, &[u8])] = &[
    ("reddb/icons/check.svg", include_bytes!("../assets/icons/check.svg")),
    ("reddb/icons/chevron-down.svg", include_bytes!("../assets/icons/chevron-down.svg")),
    ("reddb/icons/chevron-left.svg", include_bytes!("../assets/icons/chevron-left.svg")),
    ("reddb/icons/chevron-right.svg", include_bytes!("../assets/icons/chevron-right.svg")),
    ("reddb/icons/chevron-up.svg", include_bytes!("../assets/icons/chevron-up.svg")),
    ("reddb/icons/code.svg", include_bytes!("../assets/icons/code.svg")),
    ("reddb/icons/database.svg", include_bytes!("../assets/icons/database.svg")),
    ("reddb/icons/eye.svg", include_bytes!("../assets/icons/eye.svg")),
    ("reddb/icons/funnel.svg", include_bytes!("../assets/icons/funnel.svg")),
    ("reddb/icons/funnel-x.svg", include_bytes!("../assets/icons/funnel-x.svg")),
    ("reddb/icons/loader.svg", include_bytes!("../assets/icons/loader.svg")),
    ("reddb/icons/pencil.svg", include_bytes!("../assets/icons/pencil.svg")),
    ("reddb/icons/play.svg", include_bytes!("../assets/icons/play.svg")),
    ("reddb/icons/plug.svg", include_bytes!("../assets/icons/plug.svg")),
    ("reddb/icons/trash.svg", include_bytes!("../assets/icons/trash.svg")),
    ("reddb/icons/plus.svg", include_bytes!("../assets/icons/plus.svg")),
    ("reddb/icons/search.svg", include_bytes!("../assets/icons/search.svg")),
    ("reddb/icons/sliders-horizontal.svg", include_bytes!("../assets/icons/sliders-horizontal.svg")),
    ("reddb/icons/x.svg", include_bytes!("../assets/icons/x.svg")),
    (
        "reddb/icons/window-minimize.svg",
        include_bytes!("../assets/icons/window-minimize.svg"),
    ),
    (
        "reddb/icons/window-maximize.svg",
        include_bytes!("../assets/icons/window-maximize.svg"),
    ),
    (
        "reddb/icons/window-restore.svg",
        include_bytes!("../assets/icons/window-restore.svg"),
    ),
];

/// Zero-allocation static `AssetSource` serving the RedDB Design System's bundled
/// icons (`reddb/icons/*.svg`) and delegating other paths to GPUI Kit on desktop.
///
/// Always prefer registering `reddb_design_system_gpui::Assets` (or wrapping your own
/// application icons with [`Assets::with_custom`]) over `Icon::default().data(bytes)`,
/// which copies bytes into an `Arc` and hashes the payload on every frame.
#[derive(Clone, Copy, Debug, Default)]
pub struct Assets;

impl Assets {
    /// Composes an application's own static `AssetSource` ahead of the Design System
    /// and GPUI Kit icons so every icon resolves via cached static paths.
    pub fn with_custom<A: AssetSource>(custom: A) -> CompositeAssets<A> {
        CompositeAssets { custom }
    }
}

impl AssetSource for Assets {
    fn load(&self, path: &str) -> GpuiResult<Option<Cow<'static, [u8]>>> {
        if let Some((_, bytes)) = BUNDLED_ICONS.iter().find(|(key, _)| *key == path) {
            return Ok(Some(Cow::Borrowed(bytes)));
        }
        // The kit's web fallback fetches loose icons over HTTP. The guide is a
        // self-contained build. Additional assets can still be supplied via with_custom.
        #[cfg(target_family = "wasm")]
        return Ok(None);
        #[cfg(not(target_family = "wasm"))]
        gpui::assets::Assets.load(path)
    }

    fn list(&self, path: &str) -> GpuiResult<Vec<SharedString>> {
        let out: Vec<SharedString> = BUNDLED_ICONS
            .iter()
            .filter_map(|(key, _)| key.starts_with(path).then(|| SharedString::from(*key)))
            .collect();
        #[cfg(not(target_family = "wasm"))]
        let mut out = out;
        #[cfg(not(target_family = "wasm"))]
        if let Ok(mut kit) = gpui::assets::Assets.list(path) {
            out.append(&mut kit);
        }
        Ok(out)
    }
}

/// An `AssetSource` that resolves application-provided assets first, then falls back
/// to [`Assets`] (RedDB bundled icons + GPUI Kit icons).
pub struct CompositeAssets<A: AssetSource> {
    custom: A,
}

impl<A: AssetSource> AssetSource for CompositeAssets<A> {
    fn load(&self, path: &str) -> GpuiResult<Option<Cow<'static, [u8]>>> {
        if let Ok(Some(bytes)) = self.custom.load(path) {
            return Ok(Some(bytes));
        }
        Assets.load(path)
    }

    fn list(&self, path: &str) -> GpuiResult<Vec<SharedString>> {
        let mut out = self.custom.list(path).unwrap_or_default();
        if let Ok(mut ds) = Assets.list(path) {
            out.append(&mut ds);
        }
        Ok(out)
    }
}

/// Runs a desktop application with the bundled Design System and GPUI Kit assets.
///
/// The launch callback receives the installed appearance before opening windows.
/// Use [Appearance::initialize] with a custom GPUI application builder when the
/// application supplies its own asset source (wrap it with [`Assets::with_custom`]).
#[cfg(not(any(target_os = "ios", target_os = "android")))]
pub fn run(initial_scheme: Scheme, launch: impl FnOnce(&mut App, Appearance) + 'static) {
    gpui::application()
        .with_assets(Assets)
        .run(move |cx| {
            let appearance = Appearance::initialize(cx, initial_scheme);
            launch(cx, appearance);
        });
}

struct DesignSystem {
    scheme: Cell<Scheme>,
    direction: Cell<ThemeDirection>,
    primary: design_system::ThemeProjection,
    alternate: Option<design_system::ThemeProjection>,
    marks: [Arc<Image>; 2],
}

// Retained controls and regional Appearance clones share the same selector.
// Both projections live for the whole application, including across a repaint.
impl std::ops::Deref for DesignSystem {
    type Target = design_system::ThemeProjection;
    fn deref(&self) -> &Self::Target {
        self.alternate.as_ref()
            .filter(|theme| theme.source.direction == self.direction.get())
            .unwrap_or(&self.primary)
    }
}

struct InstalledAppearance(Appearance);

impl Global for InstalledAppearance {}

/// Region chrome treatment for composed children.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum Chrome {
    /// Standalone component with its default outer boundary and inset.
    #[default]
    Default,
    /// Embedded inside a parent container (popover, card, toolbar) without duplicate outer chrome.
    Bare,
}

/// Surrounding elevation surface declared by an enclosing region.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum Surface {
    #[default]
    Base,
    Raised,
    Sunken,
    Overlay,
}

/// Inheritable control height step for controls composed inside a group or toolbar.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum ControlSize {
    Sm,
    #[default]
    Md,
    Lg,
}

/// An application-wide color scheme paired with density and composition context
/// scoped to the surface.
///
/// Clone it for another window, or use [Self::region] to override density for a
/// subtree. Every clone observes changes to the application color scheme.
#[derive(Clone)]
pub struct Appearance {
    system: Rc<DesignSystem>,
    /// The declared density. `None` follows the direction's starting density.
    density: Option<Density>,
    motion: MotionLevel,
    reduced_motion: bool,
    chrome: Chrome,
    surface: Surface,
    control_size: ControlSize,
    filter_controls: bool,
}

/// What a piece of text is. A role carries its size, line height, weight and family.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum TextRole {
    Body,
    Caption,
    /// Names a control or a reading.
    Label,
    Code,
    Heading,
    Title,
}

/// Applies a text role whole, so a size never travels without its line height.
/// `tests/foundation.rs` refuses a bare `.text_size()` in a component.
pub(crate) trait TypeRole: Styled + Sized {
    fn type_role(self, appearance: &Appearance, role: TextRole) -> Self {
        let mut el = self
            .text_size(appearance.text_size(role))
            .line_height(appearance.text_line_height(role));
        if let Some(weight) = appearance.text_weight(role) {
            el = el.font_weight(weight);
        }
        if matches!(role, TextRole::Code) {
            el = el.font_family(appearance.mono_family());
        }
        el
    }

    /// The role on one line inside a chip, a key or a menu row, as the web's `leading-tight`.
    fn type_role_tight(self, appearance: &Appearance, role: TextRole) -> Self {
        self.type_role(appearance, role)
            .line_height(appearance.text_size(role) * appearance.tight_line_height())
    }
}

impl<T: Styled> TypeRole for T {}

#[derive(Clone, Copy)]
pub enum ButtonStyle {
    Primary,
    Outline,
    Segment { selected: bool },
}

/// Bundled Lucide icons used by the RedDB components.
#[derive(Clone, Copy)]
pub enum IconName {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    Code,
    Database,
    Play,
    Plug,
}

impl IconName {
    fn check(size: Pixels) -> Icon {
        Icon::default()
            .path("reddb/icons/check.svg")
            .with_size(size)
    }

    pub(crate) fn eye() -> Icon {
        Icon::default().path("reddb/icons/eye.svg")
    }

    /// Static asset path registered by [`Assets`].
    pub const fn path(self) -> &'static str {
        match self {
            Self::ChevronDown => "reddb/icons/chevron-down.svg",
            Self::ChevronLeft => "reddb/icons/chevron-left.svg",
            Self::ChevronRight => "reddb/icons/chevron-right.svg",
            Self::ChevronUp => "reddb/icons/chevron-up.svg",
            Self::Code => "reddb/icons/code.svg",
            Self::Database => "reddb/icons/database.svg",
            Self::Play => "reddb/icons/play.svg",
            Self::Plug => "reddb/icons/plug.svg",
        }
    }

    pub fn render(self, size: Pixels) -> Icon {
        Icon::default().path(self.path()).with_size(size)
    }
}

impl Appearance {
    /// Installs GPUI Kit and the bundled Brand fonts before the first window.
    /// Subsequent calls return the existing application appearance.
    pub fn initialize(cx: &mut App, initial_scheme: Scheme) -> Self {
        if let Some(installed) = cx.try_global::<InstalledAppearance>() {
            return installed.0.for_app(cx);
        }
        Self::install(cx, initial_scheme, DesignSystemBundle::bundled())
            .expect("install embedded RedDB Design System")
    }

    /// Installs a selected export, GPUI Kit and the corresponding Brand assets.
    /// Call once before opening the first window. Use [Self::set_scheme] to change
    /// schemes and [Self::region] to change density while the app is running.
    pub fn install(
        cx: &mut App,
        initial_scheme: Scheme,
        bundle: DesignSystemBundle,
    ) -> Result<Self, DesignSystemError> {
        if cx.try_global::<InstalledAppearance>().is_some() {
            return Err(DesignSystemError::AlreadyInstalled);
        }
        let DesignSystemBundle { primary, alternate, brand } = bundle;
        let marks = brand.install(cx)?;
        gpui_kit::init(cx);
        let system = Rc::new(DesignSystem {
            scheme: Cell::new(initial_scheme),
            direction: Cell::new(primary.source.direction),
            primary,
            alternate,
            marks,
        });
        let appearance = Self {
            system,
            density: None,
            motion: MotionLevel::Tactile,
            reduced_motion: cx.reduce_motion(),
            chrome: Chrome::Default,
            surface: Surface::Base,
            control_size: ControlSize::Md,
            filter_controls: false,
        };
        appearance.apply_theme(cx);
        cx.set_global(InstalledAppearance(appearance.clone()));
        Ok(appearance)
    }

    pub fn source(&self) -> &DesignSystemSource {
        &self.system.source
    }

    /// The direction selected for all controls in this application.
    pub fn theme(&self) -> ThemeDirection {
        self.system.direction.get()
    }

    /// Switch direction without rebuilding the window or discarding input state.
    /// A direction excluded from the delivery leaves the active theme unchanged.
    pub fn set_theme(&self, direction: ThemeDirection, cx: &mut App) -> Result<(), DesignSystemError> {
        if self.theme() == direction {
            return Ok(());
        }
        if self.system.alternate.is_none() {
            return Err(DesignSystemError::InvalidContract(
                format!("{direction:?} was not included in the GPUI delivery"),
            ));
        }
        self.system.direction.set(direction);
        self.apply_theme(cx);
        Ok(())
    }

    /// Updates the color scheme of the application and its GPUI Kit controls.
    pub fn set_scheme(&self, scheme: Scheme, cx: &mut App) {
        if self.system.scheme.replace(scheme) != scheme {
            self.apply_theme(cx);
        }
    }

    fn apply_theme(&self, cx: &mut App) {
        Theme::update(cx, |theme| theme.apply_config(self.config()));
    }

    fn config(&self) -> &Rc<ThemeConfig> {
        match self.scheme() {
            Scheme::Light => &self.system.themes[0],
            Scheme::Dark => &self.system.themes[1],
        }
    }

    pub fn scheme(&self) -> Scheme {
        self.system.scheme.get()
    }

    /// The density of this region: the nearest declared one, or the density the
    /// direction starts at ([`ThemeDirection::default_density`]).
    pub fn density(&self) -> Density {
        self.density
            .unwrap_or_else(|| self.theme().default_density())
    }

    /// Pass this appearance to a child region. `None` inherits the current density.
    /// A declared density stays when the direction changes.
    pub fn region(&self, density: Option<Density>) -> Self {
        Self {
            density: density.or(self.density),
            ..self.clone()
        }
    }

    /// Declares whether children are rendered standalone or embedded without outer chrome.
    pub fn with_chrome(&self, chrome: Chrome) -> Self {
        Self {
            chrome,
            ..self.clone()
        }
    }

    /// Shorthand for `with_chrome(Chrome::Bare)` when embedding controls or charts inside a container.
    pub fn embedded(&self) -> Self {
        self.with_chrome(Chrome::Bare)
    }

    pub fn chrome(&self) -> Chrome {
        self.chrome
    }

    /// Declares the surrounding elevation surface for composed children.
    pub fn with_surface(&self, surface: Surface) -> Self {
        Self {
            surface,
            ..self.clone()
        }
    }

    pub fn surface(&self) -> Surface {
        self.surface
    }

    /// Declares the inherited control size for controls inside a toolbar or group.
    pub fn with_control_size(&self, control_size: ControlSize) -> Self {
        Self {
            control_size,
            ..self.clone()
        }
    }

    /// Filter fields share the caption role and small geometry in every density.
    pub fn filter_controls(&self) -> Self {
        Self { control_size: ControlSize::Sm, filter_controls: true, ..self.clone() }
    }

    /// Start a standard form or page action group inside a compact region.
    pub fn form_controls(&self) -> Self {
        Self { control_size: ControlSize::Md, filter_controls: false, ..self.clone() }
    }

    pub(crate) fn field_role(&self) -> TextRole {
        if self.filter_controls { TextRole::Caption } else { TextRole::Body }
    }

    pub fn control_size(&self) -> ControlSize {
        self.control_size
    }

    /// Declares the global motion expressiveness level for a window or subtree.
    pub fn with_motion(&self, motion: MotionLevel) -> Self {
        Self {
            motion,
            ..self.clone()
        }
    }

    /// Refresh the platform preference when rendering a retained appearance.
    /// Child regions preserve it while keeping their requested motion level.
    pub fn for_app(&self, cx: &App) -> Self {
        Self {
            reduced_motion: cx.reduce_motion(),
            ..self.clone()
        }
    }

    pub fn motion(&self) -> MotionLevel {
        self.motion.resolve(self.reduced_motion)
    }

    #[inline]
    pub fn motion_spec(&self) -> MotionSpec {
        self.system.tokens.motion_spec(self.motion())
    }

    /// Compatibility shim for callers older than the composition protocol.
    /// Under the unified global contract, Density affects spatial roles only.
    #[deprecated(note = "Returns the same Appearance: Density does not change typography. Use the Appearance as it is.")]
    #[inline]
    pub fn with_density_typography(&self) -> Self {
        self.clone()
    }

    #[inline]
    pub fn palette(&self) -> &Palette {
        self.system.tokens.palette(self.scheme())
    }

    /// Resolves a categorical series role against this appearance's Color Scheme.
    #[inline]
    pub fn series_color(&self, role: SeriesRole) -> Color {
        self.system.tokens.series_color(self.scheme(), role)
    }

    #[inline]
    pub fn workspace_colors(&self) -> &WorkspaceColors {
        match self.scheme() {
            Scheme::Light => &self.system.workspace.light,
            Scheme::Dark => &self.system.workspace.dark,
        }
    }

    /// Five older names for roles that [`Self::spatial`] already has, at the same values.
    #[deprecated(note = "Use spatial(): row is control_height_md, cell_inset is inset_md, gap is gap_md, layout_gap is layout_gap_sm and section_inset is layout_gap_md.")]
    #[inline]
    pub fn spacing(&self) -> Spacing {
        self.system.tokens.spacing(self.density())
    }

    /// All 23 canonical Density spatial roles, 1:1 with Web CSS.
    #[inline]
    pub fn spatial(&self) -> SpatialRoles {
        self.system.tokens.spatial_roles(self.density())
    }

    /// Control height resolved for `size` (or the inherited `control_size()` when `None`).
    pub fn control_height(&self, size: Option<ControlSize>) -> Pixels {
        let s = self.spatial();
        match size.unwrap_or(self.control_size) {
            ControlSize::Sm => s.control_height_sm(),
            ControlSize::Md => s.control_height_md(),
            ControlSize::Lg => s.control_height_lg(),
        }
    }

    /// Horizontal inset resolved for `size` (or the inherited `control_size()` when `None`).
    pub fn inset_for(&self, size: Option<ControlSize>) -> Pixels {
        let s = self.spatial();
        match size.unwrap_or(self.control_size) {
            ControlSize::Sm => s.inset_sm(),
            ControlSize::Md => s.inset_md(),
            ControlSize::Lg => s.inset_lg(),
        }
    }

    /// Horizontal inset for a control in this region.
    pub fn control_inset(&self) -> Pixels {
        self.system.tokens.control_inset(self.density())
    }

    /// The small gap role for this region.
    pub fn small_gap(&self) -> Pixels {
        px(self.system.tokens.choice_spacing(self.density()).gap)
    }

    pub fn radius(&self) -> Pixels {
        px(self.system.tokens.typography().radius)
    }

    pub fn panel_radius(&self) -> Pixels {
        px(self.system.tokens.typography().panel_radius)
    }

    pub fn text_size(&self, role: TextRole) -> Pixels {
        let typography = self.system.tokens.typography();
        let size = match role {
            TextRole::Body => typography.body,
            TextRole::Caption => typography.caption,
            TextRole::Label => typography.label.unwrap_or(typography.body),
            TextRole::Code => typography.code,
            TextRole::Heading => typography.heading,
            TextRole::Title => typography.title,
        };
        px(size * self.density_type_scale())
    }

    fn density_type_scale(&self) -> f32 {
        1.
    }

    /// Resolves the Theme's line-height ratio against the current size of the text role.
    pub fn text_line_height(&self, role: TextRole) -> Pixels {
        let heights = self.system.tokens.typography().line_heights;
        let ratio = match role {
            TextRole::Body => heights.map_or(1.5, |heights| heights.body),
            TextRole::Caption => heights.map_or(1.5, |heights| heights.caption),
            TextRole::Label => {
                heights.map_or(1.5, |heights| heights.label.unwrap_or(heights.body))
            }
            TextRole::Code => heights.map_or(1.5, |heights| heights.code),
            TextRole::Heading => heights.map_or(1.25, |heights| heights.heading),
            TextRole::Title => heights.map_or(1.25, |heights| heights.title),
        };
        self.text_size(role) * ratio
    }

    fn tight_line_height(&self) -> f32 {
        let heights = self.system.tokens.typography().line_heights;
        heights.and_then(|heights| heights.tight).unwrap_or(1.1)
    }

    /// The weight a role sets. A regular role sets none and inherits it, so a
    /// component can weigh a group of readings at once.
    pub fn text_weight(&self, role: TextRole) -> Option<FontWeight> {
        let weight = match (self.system.tokens.typography().weights, role) {
            (Some(weights), TextRole::Body) => weights.body,
            (Some(weights), TextRole::Caption) => weights.caption,
            (Some(weights), TextRole::Label) => weights.label,
            (Some(weights), TextRole::Code) => weights.code,
            (Some(weights), TextRole::Heading) => weights.heading,
            (Some(weights), TextRole::Title) => weights.title,
            (None, TextRole::Heading | TextRole::Title) => FontWeight::BOLD.0,
            (None, TextRole::Label) => FontWeight::MEDIUM.0,
            (None, _) => FontWeight::NORMAL.0,
        };
        (weight > FontWeight::NORMAL.0).then_some(FontWeight(weight))
    }

    /// The role of a control's label: a filter region writes it as a caption.
    pub(crate) fn label_role(&self) -> TextRole {
        if self.filter_controls { TextRole::Caption } else { TextRole::Label }
    }

    pub fn sans_family(&self) -> SharedString {
        self.config().font_family.clone().expect("RedDB sans font")
    }

    pub fn mono_family(&self) -> SharedString {
        self.config()
            .mono_font_family
            .clone()
            .expect("RedDB mono font")
    }

    pub fn text(&self, role: TextRole) -> Div {
        div().type_role(self, role)
    }

    pub fn canvas(&self) -> Div {
        self.text(TextRole::Body)
            .tab_group()
            .bg(self.palette().canvas.gpui())
            .text_color(self.palette().ink.gpui())
            .font_family(self.sans_family())
    }

    /// Renders the horizontal mark for the active scheme at its standard 64 × 16 size.
    pub fn brand_mark(&self) -> impl IntoElement {
        self.brand_mark_at(px(16.))
    }

    pub(crate) fn brand_mark_at(&self, symbol: Pixels) -> impl IntoElement {
        let mark = self.system.marks[usize::from(self.scheme() == Scheme::Dark)].clone();
        img(mark)
            .w(symbol * 4.)
            .h(symbol)
            .object_fit(ObjectFit::Contain)
    }

    pub fn panel(&self) -> Div {
        div()
            .flex()
            .flex_col()
            .overflow_hidden()
            .border_1()
            .border_color(self.palette().border.gpui())
            .rounded(self.panel_radius())
            .bg(self.palette().raised.gpui())
    }

    pub fn segments(&self) -> Div {
        div()
            .mt(px(1.))
            .flex()
            .items_center()
            .overflow_hidden()
            .border_1()
            .border_color(self.workspace_colors().edge.gpui())
            .rounded(self.panel_radius())
            .bg(self.palette().canvas.gpui())
    }

    pub fn button(
        &self,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        variant: ButtonStyle,
        icon: Option<Icon>,
    ) -> Button {
        let palette = self.palette();
        let label = label.into();
        let s = self.spatial();
        let height = self.control_height(None);
        let inset = self.control_inset();
        let role = if self.control_size == ControlSize::Sm { TextRole::Caption } else { TextRole::Label };
        let strong = matches!(
            variant,
            ButtonStyle::Primary | ButtonStyle::Segment { selected: true }
        );
        let motion = self.motion_spec();
        let tactile = motion.press_scale < 0.999;
        // Supply one content row aligned 1:1 with `base::Button` so GPUI Kit's default
        // label and icon sizing cannot drift from the Design System geometry.
        let content = div()
            .id("workspace-button-content")
            .test_support()
            .relative()
            .flex()
            .flex_none()
            .items_center()
            .gap(s.gap_sm())
            .when(tactile, |row| row.active(|style| style.top(px(1.))))
            .when(matches!(variant, ButtonStyle::Primary), |row| row.w_full())
            .when_some(icon, |row, icon| {
                row.child(
                    div()
                        .id("workspace-button-icon")
                        .test_support()
                        .flex_none()
                        .child(icon),
                )
            })
            .child(
                div()
                    .font_family(self.sans_family())
                    .type_role_tight(self, role)
                    .font_weight(if strong {
                        FontWeight::MEDIUM
                    } else {
                        FontWeight::NORMAL
                    })
                    .child(label.clone()),
            );
        let button = Button::new(id)
            .accessibility_label(label)
            .relative()
            .with_size(Size::Size(height))
            .h(height)
            .min_w(s.target_min())
            .px(inset)
            .rounded(self.radius())
            .child(content);
        match variant {
            ButtonStyle::Primary => button
                .primary()
                .border_1()
                .border_color(palette.primary.gpui())
                .bg(palette.primary.gpui())
                .text_color(palette.on_primary.gpui()),
            ButtonStyle::Outline => button
                .outline()
                .border_1()
                .bg(transparent_black())
                .border_color(self.workspace_colors().edge.gpui())
                .text_color(palette.ink.gpui()),
            ButtonStyle::Segment { selected } => button
                .ghost()
                .selected(selected)
                .toggled(selected)
                .rounded(ButtonRounded::None)
                .px((inset - s.gap_sm()).max(px(4.)))
                .border_b_2()
                .border_color(if selected {
                    palette.ink.gpui()
                } else {
                    transparent_black()
                })
                .when(selected, |button| button.bg(palette.selected.gpui())),
        }
    }

    pub fn field(
        &self,
        id: impl Into<ElementId>,
        state: &Entity<InputState>,
        label: impl Into<SharedString>,
    ) -> Input {
        let height = self.spatial().control_height_md();
        let field = Input::new(state)
            .id(id)
            .aria_label(label)
            .with_size(Size::Size(height))
            .w_full()
            .px(self.control_inset())
            .py_0()
            .font_family(self.mono_family())
            .type_role(self, TextRole::Caption)
            .bg(self.palette().canvas.gpui())
            .border_color(self.workspace_colors().edge.gpui())
            .rounded(self.radius());
        // The Input builder's own h() only sets height on multiline fields.
        Styled::h(field, height)
    }

    pub fn code_editor(
        &self,
        id: impl Into<ElementId>,
        state: &Entity<EditorState>,
        label: impl Into<SharedString>,
        height: Pixels,
        window: &Window,
        cx: &App,
    ) -> AnyElement {
        let palette = self.palette();
        let focused = state.read(cx).focus_handle(cx).is_focused(window);
        let outline = if focused {
            self.workspace_colors().focus.gpui()
        } else {
            self.workspace_colors().edge.gpui()
        };
        div()
            .id(id)
            .test_support()
            .overflow_hidden()
            .rounded(self.radius())
            .border_1()
            .border_color(outline)
            .bg(palette.canvas.gpui())
            .child(
                Editor::new(state)
                    .with_size(Size::Small)
                    .pl(px(3.))
                    .pr(px(1.))
                    .py(px(5.))
                    .aria_label(label)
                    .h(height)
                    .appearance(false)
                    .bordered(false)
                    .type_role(self, TextRole::Code)
                    .text_color(palette.ink.gpui())
                    .gutter_style(
                        GutterStyle::default()
                            .with_gap(px(0.))
                            .with_line_number_color(palette.muted.gpui())
                            .with_active_line_number_color(palette.ink.gpui()),
                    ),
            )
            .into_any_element()
    }

    pub fn open_dialog<E: IntoElement>(
        &self,
        window: &mut Window,
        cx: &mut App,
        title: impl Into<SharedString>,
        content: impl Fn(&Appearance) -> E + 'static,
    ) {
        let appearance = self.clone();
        let title = title.into();
        window.open_dialog(cx, move |dialog, _, _| {
            dialog
                .p(appearance.spatial().layout_gap_md())
                .rounded(appearance.panel_radius())
                .title(appearance.text(TextRole::Heading).child(title.clone()))
                .child(content(&appearance))
        });
    }
}
