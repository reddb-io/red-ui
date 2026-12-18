//! Reproducible `--release` GPUI frame-time and heap-allocation budget benchmark.
//!
//! Run with:
//! `cargo run --release --features "gpui-fast,test-support" --example perf_budget`
//!
//! Measures wall-clock frame time (median & p95 over 60 frames after 5 warmup frames)
//! and exact heap allocations / bytes allocated per frame via a counting global allocator.

use gpui_kit::test::TestWindowExt;
use gpui_kit::{
    AppContext, Bounds, Context, HeadlessAppContext, IntoElement, ParentElement, Render,
    SharedString, Styled, Window, WindowBounds, WindowOptions, div, point, px, size,
};
use reddb_design_system_gpui::gpui as gpui_kit;
use reddb_design_system_gpui::{
    Assets,
    app::{ApplicationShell, PageFrame, SidebarPanel, SidebarRail, SidebarRailItem},
    base::{
        Appearance, Badge, BadgeVariant, Button, ButtonVariant, Card, ControlGroup, Density,
        IconButton, IconName, Scheme, Stack, StackGap, TextRole, Tone,
    },
    data::{DataColumn, DataTable, GaugeChart, KpiCard, Sparkline},
};
use std::{
    alloc::{GlobalAlloc, Layout, System},
    sync::{
        Arc,
        atomic::{AtomicBool, AtomicUsize, Ordering},
    },
    time::Instant,
};

struct CountingAlloc;

static COUNTING: AtomicBool = AtomicBool::new(false);
static ALLOC_COUNT: AtomicUsize = AtomicUsize::new(0);
static ALLOC_BYTES: AtomicUsize = AtomicUsize::new(0);

unsafe impl GlobalAlloc for CountingAlloc {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        if COUNTING.load(Ordering::Relaxed) {
            ALLOC_COUNT.fetch_add(1, Ordering::Relaxed);
            ALLOC_BYTES.fetch_add(layout.size(), Ordering::Relaxed);
        }
        unsafe { System.alloc(layout) }
    }

    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        unsafe { System.dealloc(ptr, layout) }
    }

    unsafe fn realloc(&self, ptr: *mut u8, layout: Layout, new_size: usize) -> *mut u8 {
        if COUNTING.load(Ordering::Relaxed) {
            ALLOC_COUNT.fetch_add(1, Ordering::Relaxed);
            ALLOC_BYTES.fetch_add(new_size, Ordering::Relaxed);
        }
        unsafe { System.realloc(ptr, layout, new_size) }
    }
}

#[global_allocator]
static GLOBAL: CountingAlloc = CountingAlloc;

fn reset_alloc_counters() {
    ALLOC_COUNT.store(0, Ordering::SeqCst);
    ALLOC_BYTES.store(0, Ordering::SeqCst);
}

fn new_headless_app() -> HeadlessAppContext {
    let text = gpui_kit::platform::current_platform(true).text_system();
    HeadlessAppContext::with_asset_source(text, Arc::new(Assets))
}

fn window_options() -> WindowOptions {
    WindowOptions {
        window_bounds: Some(WindowBounds::Windowed(Bounds::new(
            point(px(0.), px(0.)),
            size(px(1440.), px(900.)),
        ))),
        ..Default::default()
    }
}

struct CardGrid100 {
    appearance: Appearance,
    titles: Vec<SharedString>,
}

impl Render for CardGrid100 {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let mut root = Stack::new(a).gap(StackGap::Sm);
        for (i, title) in self.titles.iter().enumerate() {
            let card = Card::new(a)
                .title(title.clone())
                .description("Replica shard healthy · 1.2ms p99")
                .header_actions_with(|ca| {
                    ControlGroup::new(ca, ("hdr", i), "Node actions")
                        .child(
                            Badge::new(ca, ("badge", i), "Live")
                                .variant(BadgeVariant::Tinted)
                                .tone(Tone::Success),
                        )
                        .child(IconButton::new(
                            ca,
                            ("inspect", i),
                            "Inspect node",
                            IconName::Play.render(px(14.)),
                        ))
                })
                .child(
                    Stack::new(a)
                        .row()
                        .gap(StackGap::Sm)
                        .child(a.text(TextRole::Body).child("Region: us-east-1"))
                        .child(a.text(TextRole::Caption).child("v2026.12")),
                )
                .footer_with(|ca| {
                    ControlGroup::new(ca, ("ftr", i), "Card footer")
                        .child(
                            Button::new(ca, ("restart", i), "Restart")
                                .variant(ButtonVariant::Ghost),
                        )
                        .child(
                            Button::new(ca, ("open", i), "Open").variant(ButtonVariant::Primary),
                        )
                });
            root = root.child(card);
        }
        a.canvas().size_full().child(root)
    }
}

struct DataTable10k {
    appearance: Appearance,
    grid: DataTable,
}

impl Render for DataTable10k {
    fn render(&mut self, window: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        a.canvas().size_full().child(
            PageFrame::new(a, "Clusters")
                .child(self.grid.render(a, "No clusters", window, |_, _, _| {})),
        )
    }
}

struct WorkspaceShellScene {
    appearance: Appearance,
    rail: SidebarRail,
    items: Vec<SharedString>,
}

impl Render for WorkspaceShellScene {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let rail_items: Vec<SidebarRailItem> = (0..12)
            .map(|i| {
                let icon = if i % 2 == 0 {
                    IconName::Database.render(px(16.))
                } else {
                    IconName::Code.render(px(16.))
                };
                let mut item = SidebarRailItem::new(i, self.items[i].clone(), icon);
                if i == 2 {
                    item = item.badge(14, "14 alerts");
                }
                item
            })
            .collect();
        let rail = self
            .rail
            .render(a, rail_items, Some(0), |_, _, _| {}, cx);
        let panel = SidebarPanel::new(
            "nav-panel",
            "Databases",
            div().child(a.text(TextRole::Body).child("50 items")),
        )
        .virtualized(true)
        .header(a.text(TextRole::Heading).child("Databases"))
        .footer_with(a, |fa| {
            Button::new(fa, "new-db", "New DB").variant(ButtonVariant::Primary)
        })
        .render(a);
        let mut page = PageFrame::new(a, "Production Overview");
        for i in 0..12 {
            page = page.child(
                Card::new(a)
                    .title(self.items[i].clone())
                    .child(a.text(TextRole::Body).child("Primary writer online · 48k ops/s")),
            );
        }
        ApplicationShell::new(a)
            .sidebar(div().flex().flex_row().h_full().child(rail).child(panel))
            .child(page)
    }
}

struct NocDashboardScene {
    appearance: Appearance,
    series: Vec<f64>,
}

impl Render for NocDashboardScene {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let mut kpis = div().flex().flex_row().flex_wrap().gap(px(8.));
        for i in 0usize..8 {
            kpis = kpis.child(
                KpiCard::new(a, ("kpi", i), "Throughput", "49.5k/s")
                    .compact(true)
                    .delta(4.2, "vs 1h")
                    .sparkline(Sparkline::new(
                        a,
                        ("spark", i),
                        "Throughput",
                        self.series.iter().copied(),
                    )),
            );
        }
        let mut gauges = div().flex().flex_row().gap(px(8.));
        for i in 0usize..4 {
            gauges = gauges.child(
                GaugeChart::new(a, ("gauge", i), "CPU Sat.", 68.5 + (i as f64) * 5.0)
                    .compact(true),
            );
        }
        a.canvas().size_full().child(
            Stack::new(a)
                .gap(StackGap::Md)
                .child(kpis)
                .child(gauges),
        )
    }
}

fn bench_scene<V: Render + 'static>(
    name: &str,
    frames: usize,
    build: impl FnOnce(Appearance, &mut Context<V>) -> V + 'static,
) {
    let mut app = new_headless_app();
    let (handle, view) = app.update(|cx| {
        let appearance =
            Appearance::initialize(cx, Scheme::Dark).region(Some(Density::Compact));
        gpui_kit::open_window(window_options(), cx, |_, cx| {
            cx.new(|view_cx| build(appearance, view_cx))
        })
        .expect("open headless benchmark window")
    });

    app.update_window(handle, |_, window, cx| {
        // Warmup 5 frames
        for _ in 0..5 {
            view.update(cx, |_, cx| cx.notify());
            window.render_frame(cx);
        }

        let mut samples_ms = Vec::with_capacity(frames);
        reset_alloc_counters();
        COUNTING.store(true, Ordering::SeqCst);

        for _ in 0..frames {
            let t0 = Instant::now();
            view.update(cx, |_, cx| cx.notify());
            window.render_frame(cx);
            samples_ms.push(t0.elapsed().as_secs_f64() * 1_000.0);
        }

        COUNTING.store(false, Ordering::SeqCst);
        let total_allocs = ALLOC_COUNT.load(Ordering::SeqCst);
        let total_bytes = ALLOC_BYTES.load(Ordering::SeqCst);

        samples_ms.sort_by(|a, b| a.total_cmp(b));
        let median = samples_ms[samples_ms.len() / 2];
        let p95 = samples_ms[(samples_ms.len() * 95) / 100];
        let allocs_per_frame = total_allocs / frames;
        let kb_per_frame = (total_bytes as f64) / (frames as f64) / 1024.0;

        println!(
            "{name:<22} median={median:>7.3} ms  p95={p95:>7.3} ms  allocs/frame={allocs_per_frame:>7}  KB/frame={kb_per_frame:>8.1}"
        );
    })
    .expect("run benchmark window");
}

fn main() {
    let mode = if cfg!(feature = "gpui-fast") {
        "gpui-fast"
    } else {
        "default (gpui-pre)"
    };
    println!("=== RedDB GPUI Perf Budget ({mode}, --release, 60 frames) ===");

    bench_scene("card_grid_100", 60, |a, _| CardGrid100 {
        appearance: a,
        titles: (0..100)
            .map(|i| SharedString::from(format!("Shard #{i:03}")))
            .collect(),
    });

    bench_scene("data_table_10k", 60, |a, cx| {
        let cols = vec![
            DataColumn::new("Cluster"),
            DataColumn::new("Region"),
            DataColumn::new("Engine"),
            DataColumn::new("Nodes").numeric(),
            DataColumn::new("Ops/s").numeric(),
            DataColumn::new("Status"),
        ];
        let rows: Vec<Vec<SharedString>> = (0..10_000)
            .map(|i| {
                vec![
                    SharedString::from(format!("reddb-prod-{i:05}")),
                    SharedString::from("us-east-1"),
                    SharedString::from("v2026.12"),
                    SharedString::from("3"),
                    SharedString::from("48,210"),
                    SharedString::from("Healthy"),
                ]
            })
            .collect();
        let grid = DataTable::new("bench-table", "Clusters", cols, rows, cx).expect("table");
        DataTable10k {
            appearance: a,
            grid,
        }
    });

    bench_scene("workspace_shell", 60, |a, _| WorkspaceShellScene {
        appearance: a,
        rail: SidebarRail::new("bench-rail", "Primary", px(72.)),
        items: (0..12)
            .map(|i| SharedString::from(format!("Workspace {i}")))
            .collect(),
    });

    bench_scene("noc_dashboard", 60, |a, _| NocDashboardScene {
        appearance: a,
        series: (0..48)
            .map(|i| 40.0 + ((i as f64) * 0.35).sin() * 18.0)
            .collect(),
    });
}
