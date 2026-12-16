
import pandas as pd
from pathlib import Path

# ==========================================
# 1. LOAD DATASETS
# ==========================================

BASE_DIR = Path(__file__).resolve().parent
REPORT_DIR = BASE_DIR / "data_quality_reports"
REPORT_DIR.mkdir(exist_ok=True)

reviews = pd.read_csv(BASE_DIR / "data" / "olist_order_reviews_dataset.csv")
products = pd.read_csv(BASE_DIR / "data" / "olist_products_dataset.csv")
translation = pd.read_csv(BASE_DIR / "data" / "product_category_name_translation.csv")

print("\n========== DATA QUALITY INVESTIGATION ==========")


# ==========================================
# 2. INVESTIGATE DUPLICATE REVIEW IDs
# ==========================================

print("\n========== 1. REVIEWS DUPLICATE INVESTIGATION ==========")

duplicate_reviews = reviews[
    reviews.duplicated(subset=["review_id"], keep=False)
].sort_values("review_id")

duplicate_count = reviews.duplicated(
    subset=["review_id"], keep="first"
).sum()

exact_duplicates = reviews.duplicated(keep="first").sum()

review_groups = duplicate_reviews.groupby("review_id")

duplicate_summary = review_groups.agg(
    row_count=("review_id", "size"),
    unique_orders=("order_id", "nunique"),
    unique_scores=("review_score", "nunique"),
    unique_titles=("review_comment_title", "nunique"),
    unique_comments=("review_comment_message", "nunique")
).reset_index()

print(f"Duplicate review IDs: {duplicate_count}")
print(f"Rows involved in duplicate IDs: {len(duplicate_reviews)}")
print(f"Exact duplicate rows: {exact_duplicates}")
print(
    "Duplicate IDs linked to multiple orders:",
    (duplicate_summary["unique_orders"] > 1).sum()
)
print(
    "Duplicate IDs with different review scores:",
    (duplicate_summary["unique_scores"] > 1).sum()
)

print("\nSample duplicate review IDs:")
print(duplicate_summary.head(10).to_string(index=False))

duplicate_reviews.to_csv(
    REPORT_DIR / "duplicate_reviews_details.csv",
    index=False
)

duplicate_summary.to_csv(
    REPORT_DIR / "duplicate_reviews_summary.csv",
    index=False
)


# ==========================================
# 3. INVESTIGATE UNMATCHED PRODUCT CATEGORIES
# ==========================================

print("\n========== 2. PRODUCT CATEGORY INVESTIGATION ==========")

product_categories = set(
    products["product_category_name"].dropna().unique()
)

translated_categories = set(
    translation["product_category_name"].dropna().unique()
)

unmatched_categories = product_categories - translated_categories

unmatched_products = products[
    products["product_category_name"].isin(unmatched_categories)
].copy()

missing_categories = products[
    products["product_category_name"].isna()
]

print(f"Unique product categories: {len(product_categories)}")
print(f"Translated categories: {len(translated_categories)}")
print(f"Unmatched unique categories: {len(unmatched_categories)}")
print(f"Products with unmatched categories: {len(unmatched_products)}")
print(f"Products with missing categories: {len(missing_categories)}")

print("\nUnmatched category names:")
for category in sorted(unmatched_categories):
    count = (products["product_category_name"] == category).sum()
    print(f"{category}: {count} products")

unmatched_products.to_csv(
    REPORT_DIR / "unmatched_products.csv",
    index=False
)

missing_categories.to_csv(
    REPORT_DIR / "missing_product_categories.csv",
    index=False
)


# ==========================================
# 4. INVESTIGATE ORDERS WITH MULTIPLE REVIEWS
# ==========================================

print("\n========== 3. MULTIPLE REVIEWS INVESTIGATION ==========")

reviews_per_order = reviews.groupby("order_id").agg(
    review_count=("review_id", "size"),
    unique_review_ids=("review_id", "nunique"),
    unique_scores=("review_score", "nunique")
).reset_index()

multiple_reviews = reviews_per_order[
    reviews_per_order["review_count"] > 1
].copy()

multiple_review_orders = reviews[
    reviews["order_id"].isin(multiple_reviews["order_id"])
].sort_values("order_id")

print(f"Orders with multiple review rows: {len(multiple_reviews)}")

print(
    "Orders with multiple distinct review IDs:",
    (multiple_reviews["unique_review_ids"] > 1).sum()
)

print(
    "Orders with different review scores:",
    (multiple_reviews["unique_scores"] > 1).sum()
)

print("\nSample orders with multiple reviews:")
print(multiple_reviews.head(10).to_string(index=False))

multiple_reviews.to_csv(
    REPORT_DIR / "multiple_reviews_per_order.csv",
    index=False
)

multiple_review_orders.to_csv(
    REPORT_DIR / "multiple_review_rows_details.csv",
    index=False
)


# ==========================================
# 5. FINAL SUMMARY
# ==========================================

print("\n========== INVESTIGATION SUMMARY ==========")

print(f"Duplicate review IDs: {duplicate_count}")
print(f"Exact duplicate rows: {exact_duplicates}")
print(f"Unmatched product categories: {len(unmatched_categories)}")
print(f"Products with unmatched categories: {len(unmatched_products)}")
print(f"Products with missing categories: {len(missing_categories)}")
print(f"Orders with multiple reviews: {len(multiple_reviews)}")

print("\nInvestigation completed successfully!")
print(f"Reports saved in: {REPORT_DIR}")
