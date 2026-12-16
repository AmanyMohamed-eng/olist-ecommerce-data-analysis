
import pandas as pd
from pathlib import Path

DATA = Path("data")

def load(name):
    return pd.read_csv(DATA / name)

customers = load("olist_customers_dataset.csv")
orders = load("olist_orders_dataset.csv")
items = load("olist_order_items_dataset.csv")
payments = load("olist_order_payments_dataset.csv")
reviews = load("olist_order_reviews_dataset.csv")
products = load("olist_products_dataset.csv")
sellers = load("olist_sellers_dataset.csv")
geo = load("olist_geolocation_dataset.csv")
translation = load("product_category_name_translation.csv")


def check_unique(df, columns, table):
    duplicates = df.duplicated(subset=columns).sum()
    print(f"{table} | {columns}")
    print("Duplicate keys:", duplicates)
    print("Unique key:", duplicates == 0)
    print("-" * 50)


def check_fk(child, child_col, parent, parent_col, relation):
    missing = (~child[child_col].isin(parent[parent_col])).sum()
    print(relation)
    print("Unmatched foreign keys:", missing)
    print("-" * 50)


print("\n========== PRIMARY KEY VALIDATION ==========\n")

check_unique(customers, ["customer_id"], "Customers")
check_unique(orders, ["order_id"], "Orders")
check_unique(items, ["order_id", "order_item_id"], "Order Items")
check_unique(payments, ["order_id", "payment_sequential"], "Payments")
check_unique(reviews, ["review_id"], "Reviews")
check_unique(products, ["product_id"], "Products")
check_unique(sellers, ["seller_id"], "Sellers")
check_unique(translation, ["product_category_name"], "Translation")

print("\n========== RELATIONSHIP VALIDATION ==========\n")

check_unique(orders, ["customer_id"], "Orders customer_id")

check_fk(
    orders, "customer_id",
    customers, "customer_id",
    "Orders -> Customers"
)

check_fk(
    items, "order_id",
    orders, "order_id",
    "Order Items -> Orders"
)

check_fk(
    items, "product_id",
    products, "product_id",
    "Order Items -> Products"
)

check_fk(
    items, "seller_id",
    sellers, "seller_id",
    "Order Items -> Sellers"
)

check_fk(
    payments, "order_id",
    orders, "order_id",
    "Payments -> Orders"
)

check_fk(
    reviews, "order_id",
    orders, "order_id",
    "Reviews -> Orders"
)

check_fk(
    products, "product_category_name",
    translation, "product_category_name",
    "Products -> Translation"
)

print("\n========== ADDITIONAL CHECKS ==========\n")

print("Unique customer IDs:",
      customers["customer_unique_id"].nunique())

print("Repeated customer_unique_id records:",
      customers["customer_unique_id"].duplicated().sum())

print("Orders with multiple reviews:",
      (reviews.groupby("order_id").size() > 1).sum())

print("Unique geolocation ZIP codes:",
      geo["geolocation_zip_code_prefix"].nunique())

print("\nValidation completed!")
