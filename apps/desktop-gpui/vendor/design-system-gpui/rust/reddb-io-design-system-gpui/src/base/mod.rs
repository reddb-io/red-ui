mod accordion;
mod avatar;
mod breadcrumbs;
mod calendar;
mod choice;
mod date_picker;
mod description_list;
mod dialog;
mod disclosure;
mod divider;
mod empty_state;
mod feedback;
mod fieldset;
mod kbd;
mod link;
mod loading_indicator;
mod meter;
mod navbar;
mod navigation;
mod number_field;
mod overlays;
mod progress;
pub(crate) mod roving;
mod scroll_area;
mod selection;
mod skeleton;
mod slider;
mod steps;
mod toggle;

pub use crate::{
    Appearance, ButtonStyle, Color, Density, IconName, Palette, Scheme, Spacing, TextRole,
};
pub use accordion::{Accordion, AccordionItem};
pub use avatar::{Avatar, AvatarSize};
pub use breadcrumbs::{BreadcrumbItem, BreadcrumbOverflow, Breadcrumbs};
pub use calendar::{
    Calendar, CalendarLabels, CalendarOptions, Date, DateRange, RangeCalendar, Weekday,
};
pub use choice::{Checkbox, CheckboxState, RadioGroup, RadioOption, Switch};
pub use date_picker::DatePicker;
pub use description_list::{DescriptionList, DescriptionListGap, DescriptionListItem};
pub use dialog::{Dialog, DialogPanel, DialogSize, Drawer, DrawerSide};
pub use disclosure::Disclosure;
pub use divider::{Divider, DividerOrientation};
pub use empty_state::{EmptyState, EmptyStateSize};
pub use feedback::{Alert, Badge, BadgeVariant};
pub use fieldset::{Fieldset, FieldsetContext};
pub use gpui_kit::base::{Align, Placement};
pub use kbd::{Kbd, KbdSize};
pub use link::{Link, LinkPreview};
pub use loading_indicator::{LoadingIndicator, LoadingIndicatorSize};
pub use meter::{Meter, MeterLayout};
pub use navbar::Navbar;
pub use navigation::{Pagination, TabItem, Tabs};
pub use number_field::{NumberField, NumberFieldOptions, NumberFieldState};
pub use overlays::{Popover, PopoverPanel, Tooltip};
pub use progress::{Progress, RadialProgress, Tone};
pub use scroll_area::{ScrollArea, ScrollAreaOrientation, ScrollAreaVariant};
pub use selection::{Combobox, Select, SelectOption, Selection, SelectionField};
pub use skeleton::{Skeleton, SkeletonShape};
pub use slider::{Slider, SliderEvent, SliderState, SliderValue};
pub use steps::{StepItem, StepLabels, StepState, Steps};
pub use toggle::{ToggleButton, ToggleGroup, ToggleOption};

fn label_size(appearance: &Appearance) -> gpui_kit::Pixels {
    appearance
        .system
        .tokens
        .typography()
        .label
        .map_or_else(|| appearance.text_size(TextRole::Body), gpui_kit::px)
}
