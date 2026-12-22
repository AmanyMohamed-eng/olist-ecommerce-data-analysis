# Data dictionary
Files supplied: `olist_cleaned_final_v2.csv` (denormalised, 112,650 rows × 57 cols) and `olist_order_reviews_dataset.csv` (99,224 rows × 7). **Not supplied:** payments, standalone orders/customers/products/sellers, category translation (the English name is already inside the cleaned file). No payment metrics are therefore produced.

## Grain & keys
- Cleaned file = one row per **order item** (`order_id` + `order_item_id`, no duplicates). 98,666 orders · 95,420 `customer_unique_id` · 3,095 sellers · 32,951 products · 74 categories · 27 customer states.
- `customer_id` is unique **per order**; use `customer_unique_id` for people.
- Order-level fields repeat on every item row (status, dates, delivery columns) — never SUM them across items.
- Reviews: 1 row per review; 547 orders have 2–3 reviews, 814 `review_id`s repeat, 749 orders have no review, 759 reviews reference orders absent from the cleaned file.
- Join: `reviews.order_id → items.order_id` (many→one after de-duplication to the latest review per order).

## Columns used
| Column | Type | Notes |
|---|---|---|
| price, freight_value | number | Item level. Revenue = Σprice. 383 rows have zero freight (kept). |
| order_status | text | delivered 96,478 · shipped 1,106 · canceled 461 · invoiced 312 · processing 301 · unavailable 6 · approved 2 (orders) |
| order_purchase_timestamp | datetime | 2016-09-04 → 2018-09-03. Only 6 orders in 2016-09 and 1 in 2016-12, and 1 in 2018-09 (partial months). |
| order_estimated_delivery_date | date | Used for estimate days = estimate − purchase |
| delivery_days, delay_days, is_late | number/bool | Pre-computed in the cleaned file; null unless delivered with valid timestamps (2,511 rows null). delay = actual − estimated |
| approval_hours, carrier_handling_days, transit_days | number | Lifecycle stage durations |
| product_category_name_english | text | 1,603 rows are `unknown_category` — kept as their own value, not dropped |
| customer_state, seller_state | text | Geography (zip/city also present, unused) |
| review_score | int 1–5 | From reviews file, latest `review_answer_timestamp` per order |

## Cleaning decisions
No rows removed. Reviews de-duplicated to one per order (latest). Canceled/unavailable orders excluded from revenue/orders/customers/AOV but kept in status and cancellation analysis. 8 delivered orders lack a delivery date and 1,601 rows carry `invalid_date_sequence`; their delivery metrics follow the cleaned file's own nulling and they are not otherwise altered.
