#!/usr/bin/env python3
"""
Olist E-commerce – visualisation suite (10 charts).

Reads the output of olist_cleaning.py (olist_cleaned_final_v2.csv) and creates:
  * one PNG per chart            -> <out>/chart_01_*.png ... chart_10_*.png
  * one combined dashboard PNG   -> <out>/dashboard.png

Usage
-----
    python olist_visualizations.py --data olist_cleaned_final_v2.csv --out charts

Requires: pandas, numpy, matplotlib, seaborn
"""
from __future__ import annotations

import argparse
from pathlib import Path

import matplotlib
matplotlib.use("Agg")  # no display needed
import matplotlib.pyplot as plt
import matplotlib.ticker as mtick
import numpy as np
import pandas as pd
import seaborn as sns

PALETTE = {"main": "#2E6F95", "accent": "#E4572E", "good": "#3C9D6B", "grey": "#8D99AE", "warn": "#F2A541"}
sns.set_theme(style="whitegrid", context="notebook")
plt.rcParams.update({"axes.titleweight": "bold", "axes.titlesize": 12, "figure.dpi": 110})

DATE_COLS = ["order_purchase_timestamp", "order_approved_at", "order_delivered_carrier_date",
             "order_delivered_customer_date", "order_estimated_delivery_date", "shipping_limit_date"]


# --------------------------------------------------------------------------- #
# Data
# --------------------------------------------------------------------------- #
def load(path: Path) -> tuple[pd.DataFrame, pd.DataFrame]:
    """Return (item-level df, order-level df)."""
    df = pd.read_csv(path, parse_dates=DATE_COLS)
    df["is_late"] = df["is_late"].astype("boolean")
    df["revenue"] = df["price"]
    df["month"] = df["order_purchase_timestamp"].dt.to_period("M").dt.to_timestamp()
    orders = df.groupby("order_id").agg(
        month=("month", "first"),
        purchase=("order_purchase_timestamp", "first"),
        status=("order_status", "first"),
        customer_state=("customer_state", "first"),
        delivery_days=("delivery_days", "first"),
        delay_days=("delay_days", "first"),
        is_late=("is_late", "first"),
        revenue=("price", "sum"),
        freight=("freight_value", "sum"),
        n_items=("order_item_id", "count"),
        invalid_seq=("invalid_date_sequence", "first"),
    ).reset_index()
    return df, orders


# --------------------------------------------------------------------------- #
# Charts – each takes (ax, df, orders) so they work standalone or in the dashboard
# --------------------------------------------------------------------------- #
def c01_monthly_orders_revenue(ax, df, orders):
    m = orders.groupby("month").agg(orders=("order_id", "count"), revenue=("revenue", "sum"))
    m = m.iloc[1:-1] if len(m) > 6 else m  # first/last months are tiny, partial months
    ax.bar(m.index, m["orders"], width=22, color=PALETTE["main"], alpha=.85, label="Orders")
    ax.set_ylabel("Orders")
    ax2 = ax.twinx()
    ax2.plot(m.index, m["revenue"] / 1e3, color=PALETTE["accent"], marker="o", lw=2, label="Revenue (k BRL)")
    ax2.set_ylabel("Revenue (thousand BRL)")
    ax2.grid(False)
    ax.set_title("1. Monthly orders and revenue")
    h1, l1 = ax.get_legend_handles_labels(); h2, l2 = ax2.get_legend_handles_labels()
    ax.legend(h1 + h2, l1 + l2, loc="upper left", fontsize=8)
    ax.tick_params(axis="x", rotation=45)


def c02_order_status(ax, df, orders):
    s = orders["status"].value_counts()
    bars = ax.barh(s.index[::-1], s.values[::-1], color=PALETTE["main"])
    ax.set_xscale("log")
    ax.set_title("2. Orders by status (log scale)")
    ax.set_xlabel("Orders")
    for b, v in zip(bars, s.values[::-1]):
        ax.text(v * 1.1, b.get_y() + b.get_height() / 2, f"{v:,}", va="center", fontsize=8)
    ax.set_xlim(right=s.max() * 8)


def c03_top_categories(ax, df, orders):
    cat = df[df["product_category_name_english"] != "Unknown"].groupby("product_category_name_english")["revenue"].sum()
    top = cat.nlargest(10).sort_values()
    ax.barh(top.index.str.replace("_", " "), top.values / 1e3, color=PALETTE["good"])
    ax.set_title("3. Top 10 categories by revenue")
    ax.set_xlabel("Revenue (thousand BRL)")


def c04_delivery_days_hist(ax, df, orders):
    d = orders["delivery_days"].dropna()
    d = d[d <= d.quantile(.99)]
    ax.hist(d, bins=50, color=PALETTE["main"], alpha=.85)
    ax.axvline(d.median(), color=PALETTE["accent"], ls="--", lw=2, label=f"Median {d.median():.1f} d")
    ax.axvline(d.mean(), color=PALETTE["warn"], ls="--", lw=2, label=f"Mean {d.mean():.1f} d")
    ax.set_title("4. Delivery time distribution (valid dates, up to p99)")
    ax.set_xlabel("Days from purchase to delivery")
    ax.set_ylabel("Orders")
    ax.legend(fontsize=8)


def c05_late_rate_monthly(ax, df, orders):
    v = orders.dropna(subset=["is_late"]).copy()
    v["late"] = v["is_late"].astype(bool)
    m = v.groupby("month")["late"].agg(["mean", "count"])
    m = m[m["count"] >= 100]
    ax.plot(m.index, m["mean"], color=PALETTE["accent"], marker="o", lw=2)
    ax.fill_between(m.index, m["mean"], alpha=.15, color=PALETTE["accent"])
    ax.yaxis.set_major_formatter(mtick.PercentFormatter(1.0))
    ax.set_title("5. Late-delivery rate by month")
    ax.set_ylabel("% delivered after estimate")
    ax.tick_params(axis="x", rotation=45)


def c06_delivery_by_state(ax, df, orders):
    s = (orders.dropna(subset=["delivery_days"]).groupby("customer_state")["delivery_days"]
         .agg(["mean", "count"]))
    s = s[s["count"] >= 200].sort_values("mean")
    colors = [PALETTE["good"] if x < s["mean"].median() else PALETTE["accent"] for x in s["mean"]]
    ax.bar(s.index, s["mean"], color=colors)
    ax.axhline(orders["delivery_days"].mean(), color="black", ls=":", lw=1)
    ax.set_title("6. Average delivery days by customer state")
    ax.set_ylabel("Days")
    ax.tick_params(axis="x", rotation=90, labelsize=8)


def c07_price_vs_freight(ax, df, orders):
    s = df.sample(min(len(df), 8000), random_state=1)
    s = s[(s["price"] < s["price"].quantile(.99)) & (s["freight_value"] < s["freight_value"].quantile(.99))]
    ax.scatter(s["price"], s["freight_value"], s=6, alpha=.25, color=PALETTE["main"])
    z = np.polyfit(s["price"], s["freight_value"], 1)
    xs = np.linspace(s["price"].min(), s["price"].max(), 50)
    ax.plot(xs, np.polyval(z, xs), color=PALETTE["accent"], lw=2, label=f"Trend (slope {z[0]:.2f})")
    ax.set_title("7. Item price vs freight (sample, p99 trimmed)")
    ax.set_xlabel("Price (BRL)")
    ax.set_ylabel("Freight (BRL)")
    ax.legend(fontsize=8)


def c08_weekday_hour_heatmap(ax, df, orders):
    p = orders["purchase"]
    pivot = (pd.crosstab(p.dt.dayofweek, p.dt.hour)
             .reindex(range(7)).fillna(0))
    pivot.index = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    sns.heatmap(pivot, cmap="YlGnBu", ax=ax, cbar_kws={"label": "Orders"})
    ax.set_title("8. When customers buy (weekday × hour)")
    ax.set_xlabel("Hour of day")
    ax.set_ylabel("")


def c09_data_quality_flags(ax, df, orders):
    flags = {
        "Unknown category": df["unknown_category"].sum(),
        "Missing product text attrs": df["product_attributes_missing"].sum(),
        "Missing weight/dims": df["product_dims_missing"].sum(),
        "Zero freight": df["zero_freight"].sum(),
        "Missing carrier date": df["missing_carrier_date"].sum(),
        "Missing delivery date": df["missing_customer_delivery_date"].sum(),
        "Invalid date sequence": df["invalid_date_sequence"].sum(),
    }
    s = pd.Series(flags).sort_values()
    ax.barh(s.index, s.values / len(df), color=PALETTE["warn"])
    ax.xaxis.set_major_formatter(mtick.PercentFormatter(1.0))
    ax.set_title("9. Data-quality flags (share of item rows)")
    for i, v in enumerate(s.values):
        ax.text(v / len(df) + .002, i, f"{v:,}", va="center", fontsize=8)
    ax.set_xlim(right=(s.max() / len(df)) * 1.25)


def c10_date_anomalies(ax, df, orders):
    o = df.drop_duplicates("order_id")
    items = {
        "Carrier before approval": o["carrier_before_approval"].sum(),
        "Carrier before purchase": o["carrier_before_purchase"].sum(),
        "Delivery before carrier": o["customer_before_carrier"].sum(),
        "Canceled but has delivery": o["canceled_with_delivery_date"].sum(),
        "Delivered, no delivery date": ((o["order_status"] == "delivered") & o["missing_customer_delivery_date"]).sum(),
        "Delivered, no carrier date": ((o["order_status"] == "delivered") & o["missing_carrier_date"]).sum(),
    }
    s = pd.Series(items).sort_values()
    bars = ax.barh(s.index, s.values, color=PALETTE["accent"])
    ax.set_xscale("log")
    ax.set_title("10. Date / business-rule anomalies (orders, log scale)")
    for b, v in zip(bars, s.values):
        ax.text(max(v, 1) * 1.15, b.get_y() + b.get_height() / 2, f"{v:,}", va="center", fontsize=8)
    ax.set_xlim(right=s.max() * 6)


CHARTS = [
    ("chart_01_monthly_orders_revenue", c01_monthly_orders_revenue),
    ("chart_02_order_status", c02_order_status),
    ("chart_03_top_categories", c03_top_categories),
    ("chart_04_delivery_days_hist", c04_delivery_days_hist),
    ("chart_05_late_rate_monthly", c05_late_rate_monthly),
    ("chart_06_delivery_by_state", c06_delivery_by_state),
    ("chart_07_price_vs_freight", c07_price_vs_freight),
    ("chart_08_weekday_hour_heatmap", c08_weekday_hour_heatmap),
    ("chart_09_data_quality_flags", c09_data_quality_flags),
    ("chart_10_date_anomalies", c10_date_anomalies),
]


# --------------------------------------------------------------------------- #
# Main
# --------------------------------------------------------------------------- #
def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--data", default="olist_cleaned_final_v2.csv", help="Cleaned CSV from olist_cleaning.py")
    ap.add_argument("--out", default="charts", help="Output folder for PNG files")
    args = ap.parse_args()

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    df, orders = load(Path(args.data))
    print(f"Loaded {len(df):,} item rows / {len(orders):,} orders")

    # individual charts
    for name, fn in CHARTS:
        fig, ax = plt.subplots(figsize=(9, 5.5))
        fn(ax, df, orders)
        fig.tight_layout()
        fig.savefig(out / f"{name}.png", dpi=150)
        plt.close(fig)
        print("  saved", name)

    # combined dashboard (5 rows x 2 cols)
    fig, axes = plt.subplots(5, 2, figsize=(17, 24))
    for ax, (_, fn) in zip(axes.ravel(), CHARTS):
        fn(ax, df, orders)
    fig.suptitle("Olist E-commerce – Sales, Delivery and Data-Quality Dashboard", fontsize=20, fontweight="bold", y=0.995)
    fig.tight_layout(rect=(0, 0, 1, 0.985))
    fig.savefig(out / "dashboard.png", dpi=120)
    plt.close(fig)
    print(f"\nDone – {len(CHARTS)} charts + dashboard.png in {out.resolve()}")


if __name__ == "__main__":
    main()
