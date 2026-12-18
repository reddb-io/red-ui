use super::primitives::Pill;
use crate::base::{
    Badge, Button, ButtonVariant, Card, CollectionFeedback, Rating, Text, Tone,
};
use crate::{Appearance, ControlSize, IconName, TextRole};
use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, InteractiveElement as _, IntoElement, ParentElement,
    RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window, div, px,
};
use std::rc::Rc;

/// Storefront top navigation bar pairing brand title, links, and cart badge.
#[derive(IntoElement)]
pub struct StoreNavigation {
    appearance: Appearance,
    id: ElementId,
    brand: SharedString,
    cart_count: usize,
    children: crate::Children,
}

impl StoreNavigation {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        brand: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            brand: brand.into(),
            cart_count: 0,
            children: crate::Children::new(),
        }
    }

    pub fn cart_count(mut self, count: usize) -> Self {
        self.cart_count = count;
        self
    }
}

impl ParentElement for StoreNavigation {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for StoreNavigation {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Navigation)
            .w_full()
            .px(s.inset_lg())
            .py(s.inset_sm())
            .bg(a.palette().raised.gpui())
            .border_b_1()
            .border_color(a.palette().border.gpui())
            .flex()
            .flex_row()
            .items_center()
            .justify_between()
            .gap(s.gap_md())
            .child(Text::new(a, self.brand).role(TextRole::Heading).medium(true))
            .child(
                div()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_md())
                    .children(self.children),
            )
            .child(Badge::new(
                a,
                (self.id, "cart"),
                format!("Cart ({})", self.cart_count),
            ))
    }
}

/// Visual category preview tile with title, description, and item count.
#[derive(IntoElement)]
pub struct CategoryPreview {
    appearance: Appearance,
    id: ElementId,
    title: SharedString,
    description: Option<SharedString>,
    item_count: Option<usize>,
}

impl CategoryPreview {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        title: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: title.into(),
            description: None,
            item_count: None,
        }
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn item_count(mut self, count: usize) -> Self {
        self.item_count = Some(count);
        self
    }
}

impl RenderOnce for CategoryPreview {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div()
            .w_full()
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .child(Text::new(a, self.title).role(TextRole::Heading).medium(true));
        if let Some(desc) = self.description {
            col = col.child(Text::new(a, desc).role(TextRole::Caption).muted(true));
        }
        if let Some(count) = self.item_count {
            col = col.child(Badge::new(a, (self.id, "count"), format!("{count} items")));
        }
        Card::new(a).child(col)
    }
}

/// Responsive storefront product list container.
#[derive(IntoElement)]
pub struct ProductList {
    appearance: Appearance,
    feedback: CollectionFeedback,
    children: crate::Children,
}

impl ProductList {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            feedback: CollectionFeedback::ready(),
            children: crate::Children::new(),
        }
    }

    /// Binds the collection request state without affecting surrounding controls.
    pub fn collection(mut self, feedback: CollectionFeedback) -> Self {
        self.feedback = feedback;
        self
    }
}

impl ParentElement for ProductList {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for ProductList {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let s = self.appearance.spatial();
        let count = self.children.len();
        let grid = div()
            .w_full()
            .flex()
            .flex_row()
            .flex_wrap()
            .gap(s.gap_md())
            .children(self.children);
        self.feedback
            .body(&self.appearance, count, "No products available.", grid)
    }
}

/// Detailed product overview card with price, rating, description, and add-to-cart action.
#[derive(IntoElement)]
pub struct ProductOverview {
    appearance: Appearance,
    id: ElementId,
    title: SharedString,
    price: SharedString,
    description: SharedString,
    rating: Option<u8>,
    on_add: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl ProductOverview {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        title: impl Into<SharedString>,
        price: impl Into<SharedString>,
        description: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: title.into(),
            price: price.into(),
            description: description.into(),
            rating: None,
            on_add: None,
        }
    }

    pub fn rating(mut self, rating: u8) -> Self {
        self.rating = Some(rating);
        self
    }

    pub fn on_add(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_add = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for ProductOverview {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div()
            .w_full()
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .items_baseline()
                    .justify_between()
                    .child(Text::new(a, self.title).role(TextRole::Title).medium(true))
                    .child(Text::new(a, self.price).role(TextRole::Heading).medium(true)),
            );
        if let Some(rating) = self.rating {
            col = col.child(Rating::new(a, (self.id.clone(), "rating"), rating));
        }
        col = col.child(Text::new(a, self.description).role(TextRole::Body).muted(true));
        let mut add =
            Button::new(a, (self.id, "add"), "Add to cart").variant(ButtonVariant::Primary);
        if let Some(cb) = self.on_add {
            add = add.on_click(move |ev, win, cx| cb(ev, win, cx));
        }
        col = col.child(add);
        Card::new(a).child(col)
    }
}

/// Product specification & feature highlight list.
#[derive(IntoElement)]
pub struct ProductFeature {
    appearance: Appearance,
    title: SharedString,
    specs: Vec<(SharedString, SharedString)>,
}

impl ProductFeature {
    pub fn new(appearance: &Appearance, title: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            title: title.into(),
            specs: Vec::new(),
        }
    }

    pub fn spec(mut self, name: impl Into<SharedString>, detail: impl Into<SharedString>) -> Self {
        self.specs.push((name.into(), detail.into()));
        self
    }
}

impl RenderOnce for ProductFeature {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut list = div()
            .w_full()
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .child(Text::new(a, self.title).role(TextRole::Heading).medium(true));
        for (name, detail) in self.specs {
            list = list.child(
                div()
                    .w_full()
                    .pt(s.gap_sm())
                    .border_t_1()
                    .border_color(a.palette().border.gpui())
                    .flex()
                    .flex_col()
                    .gap(px(2.))
                    .child(Text::new(a, name).role(TextRole::Body).medium(true))
                    .child(Text::new(a, detail).role(TextRole::Caption).muted(true)),
            );
        }
        list
    }
}

/// Compact quickview summary surface for a catalog product.
#[derive(IntoElement)]
pub struct ProductQuickview {
    appearance: Appearance,
    id: ElementId,
    title: SharedString,
    price: SharedString,
    summary: SharedString,
}

impl ProductQuickview {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        title: impl Into<SharedString>,
        price: impl Into<SharedString>,
        summary: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: title.into(),
            price: price.into(),
            summary: summary.into(),
        }
    }
}

impl RenderOnce for ProductQuickview {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        Card::new(a).child(
            div()
                .id(self.id)
                .test_support()
                .role(Role::Dialog)
                .aria_label(self.title.clone())
                .flex()
                .flex_col()
                .gap(s.gap_sm())
                .child(Text::new(a, self.title).role(TextRole::Heading).medium(true))
                .child(Text::new(a, self.price).role(TextRole::Code))
                .child(Text::new(a, self.summary).role(TextRole::Body).muted(true)),
        )
    }
}

/// Customer/user review block with author, rating, and commentary.
#[derive(IntoElement)]
pub struct Review {
    appearance: Appearance,
    id: ElementId,
    author: SharedString,
    rating: u8,
    body: SharedString,
    date: Option<SharedString>,
}

impl Review {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        author: impl Into<SharedString>,
        rating: u8,
        body: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            author: author.into(),
            rating,
            body: body.into(),
            date: None,
        }
    }

    pub fn date(mut self, date: impl Into<SharedString>) -> Self {
        self.date = Some(date.into());
        self
    }
}

impl RenderOnce for Review {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let mut header = div()
            .w_full()
            .flex()
            .flex_row()
            .items_center()
            .justify_between()
            .child(Text::new(a, self.author).role(TextRole::Body).medium(true));
        if let Some(date) = self.date {
            header = header.child(Text::new(a, date).role(TextRole::Caption).muted(true));
        }
        Card::new(a)
            .child(header)
            .child(Rating::new(a, self.id, self.rating))
            .child(Text::new(a, self.body).role(TextRole::Body))
    }
}

/// Storefront trust / value proposition incentive block.
#[derive(IntoElement)]
pub struct Incentive {
    appearance: Appearance,
    icon: IconName,
    title: SharedString,
    description: SharedString,
}

impl Incentive {
    pub fn new(
        appearance: &Appearance,
        title: impl Into<SharedString>,
        description: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            icon: IconName::Database,
            title: title.into(),
            description: description.into(),
        }
    }

    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = icon;
        self
    }
}

impl RenderOnce for Incentive {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        div()
            .p(s.inset_md())
            .rounded(a.panel_radius())
            .border_1()
            .border_color(a.palette().border.gpui())
            .bg(a.palette().sunken.gpui())
            .flex()
            .flex_row()
            .items_start()
            .gap(s.gap_sm())
            .child(self.icon.render(s.icon_size_md()))
            .child(
                div()
                    .flex_1()
                    .min_w_0()
                    .flex()
                    .flex_col()
                    .gap(px(2.))
                    .child(Text::new(a, self.title).role(TextRole::Body).medium(true))
                    .child(Text::new(a, self.description).role(TextRole::Caption).muted(true)),
            )
    }
}

/// Shopping cart line-item list with total and checkout button.
#[derive(IntoElement)]
pub struct ShoppingCart {
    appearance: Appearance,
    id: ElementId,
    items: Vec<(SharedString, usize, SharedString)>,
    total: SharedString,
    on_checkout: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl ShoppingCart {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        total: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            items: Vec::new(),
            total: total.into(),
            on_checkout: None,
        }
    }

    pub fn item(
        mut self,
        name: impl Into<SharedString>,
        qty: usize,
        price: impl Into<SharedString>,
    ) -> Self {
        self.items.push((name.into(), qty, price.into()));
        self
    }

    pub fn on_checkout(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_checkout = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for ShoppingCart {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut list = div().w_full().flex().flex_col().gap(s.gap_sm());
        for (name, qty, price) in self.items {
            list = list.child(
                div()
                    .w_full()
                    .py(px(4.))
                    .border_b_1()
                    .border_color(a.palette().border.gpui())
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .child(Text::new(a, format!("{name} × {qty}")).role(TextRole::Body))
                    .child(Text::new(a, price).role(TextRole::Code)),
            );
        }
        let mut checkout = Button::new(a, (self.id, "checkout"), "Checkout")
            .variant(ButtonVariant::Primary)
            .size(ControlSize::Md);
        if let Some(cb) = self.on_checkout {
            checkout = checkout.on_click(move |ev, win, cx| cb(ev, win, cx));
        }
        Card::new(a)
            .child(list)
            .child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .child(Text::new(a, "Total").role(TextRole::Heading).medium(true))
                    .child(Text::new(a, self.total).role(TextRole::Heading).medium(true)),
            )
            .child(checkout)
    }
}

/// Financial order breakdown ledger (subtotal, shipping, tax, total).
#[derive(IntoElement)]
pub struct OrderSummary {
    appearance: Appearance,
    rows: Vec<(SharedString, SharedString)>,
    total: SharedString,
}

impl OrderSummary {
    pub fn new(appearance: &Appearance, total: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            rows: Vec::new(),
            total: total.into(),
        }
    }

    pub fn line(mut self, label: impl Into<SharedString>, amount: impl Into<SharedString>) -> Self {
        self.rows.push((label.into(), amount.into()));
        self
    }
}

impl RenderOnce for OrderSummary {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        for (label, amount) in self.rows {
            col = col.child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .justify_between()
                    .child(Text::new(a, label).role(TextRole::Caption).muted(true))
                    .child(Text::new(a, amount).role(TextRole::Code)),
            );
        }
        col = col.child(
            div()
                .w_full()
                .pt(s.gap_sm())
                .border_t_1()
                .border_color(a.palette().border.gpui())
                .flex()
                .flex_row()
                .justify_between()
                .child(Text::new(a, "Order total").role(TextRole::Body).medium(true))
                .child(Text::new(a, self.total).role(TextRole::Body).medium(true)),
        );
        Card::new(a).child(col)
    }
}

/// Structured checkout form container composing shipping/payment slots and submit action.
#[derive(IntoElement)]
pub struct CheckoutForm {
    appearance: Appearance,
    id: ElementId,
    submit_label: SharedString,
    children: crate::Children,
    on_submit: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl CheckoutForm {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            submit_label: "Complete order".into(),
            children: crate::Children::new(),
            on_submit: None,
        }
    }

    pub fn submit_label(mut self, label: impl Into<SharedString>) -> Self {
        self.submit_label = label.into();
        self
    }

    pub fn on_submit(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_submit = Some(Rc::new(handler));
        self
    }
}

impl ParentElement for CheckoutForm {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for CheckoutForm {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut submit =
            Button::new(a, (self.id, "submit"), self.submit_label).variant(ButtonVariant::Primary);
        if let Some(cb) = self.on_submit {
            submit = submit.on_click(move |ev, win, cx| cb(ev, win, cx));
        }
        Card::new(a).child(
            div()
                .w_full()
                .flex()
                .flex_col()
                .gap(s.gap_md())
                .children(self.children)
                .child(submit),
        )
    }
}

/// Chronological order history cards showing order ID, status tone, and total.
#[derive(IntoElement)]
pub struct OrderHistory {
    appearance: Appearance,
    orders: Vec<(SharedString, SharedString, Tone, SharedString)>,
}

impl OrderHistory {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            orders: Vec::new(),
        }
    }

    pub fn order(
        mut self,
        order_id: impl Into<SharedString>,
        status: impl Into<SharedString>,
        tone: Tone,
        total: impl Into<SharedString>,
    ) -> Self {
        self.orders
            .push((order_id.into(), status.into(), tone, total.into()));
        self
    }
}

impl RenderOnce for OrderHistory {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        for (order_id, status, tone, total) in self.orders {
            col = col.child(
                Card::new(a).child(
                    div()
                        .w_full()
                        .flex()
                        .flex_row()
                        .items_center()
                        .justify_between()
                        .gap(s.gap_md())
                        .child(Text::new(a, order_id).role(TextRole::Code))
                        .child(Pill::new(a, status).tone(tone))
                        .child(Text::new(a, total).role(TextRole::Body).medium(true)),
                ),
            );
        }
        col
    }
}
