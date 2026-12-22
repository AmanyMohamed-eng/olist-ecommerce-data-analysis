# Power BI setup (HTML Content – Regular)

> **Tested?** The standalone dashboard was run and validated here. The DAX/HTML measure could **not** be run in Power BI Desktop in this environment, so treat it as a tested-design, not a verified build. Check the *Known limits* below on first load.

## 1. Install the visual
Power BI Desktop → **Home → … (More visuals) → Get more visuals** → search **"HTML Content"** (publisher Daniel Marsh-Patrick; choose the regular edition, not the *Lite*/certified one if you need more tag support) → **Add**.

## 2. Import data
1. **Get data → Text/CSV** → `olist_cleaned_final_v2.csv` → *Transform data*. Name the query `Fact_Items` (adjust path in `model.pq`).
2. **Get data → Text/CSV** → `olist_order_reviews_dataset.csv`. Name it `Reviews`. Build `Reviews_Latest`, then `Fact_Orders`, with `model.pq` (Reference/duplicate queries; disable load for `Reviews`).
   *Why:* the CSV is at **order-item** grain. Order-level facts (delivery, reviews) must come from a one-row-per-order table or they double-count; 547 orders have >1 review.
3. Close & Apply.

## 3. Model
Create `Dim_Date` and `Dim_Category` (first two lines of `measures.dax`, *Modeling → New table*), then relationships:
- `Dim_Date[Date]` 1 → * `Fact_Orders[purchase_date]`
- `Fact_Orders[order_id]` 1 → * `Fact_Items[order_id]`, **cross-filter direction: Both**
- `Dim_Category[category]` 1 → * `Fact_Items[product_category_name_english]`
Mark `Dim_Date` as a date table. Sort `YearMonth` ascending.

## 4. Measures
*New measure* for each line in `measures.dax` (put them in a `_Measures` table).

## 5. Show the dashboard
1. Add **HTML Content** visual, size it to the full page (e.g. 1280×720).
2. Drag measure **`HTML Overview`** into its **Values** well (only field needed).
3. Add slicers: `Dim_Date[YearMonth]` (or `Date` between), `Dim_Category[category]`.

## What does what
| Layer | Behaviour |
|---|---|
| Inside the HTML | Static render + `title` hover tooltips. Layout flexes with the visual size (flexbox/%). |
| Power BI slicers | **All** filtering (date, category, state…) – the measure recalculates on every slicer change. |
| Cross-filtering | **Not supported**: the visual cannot send selections back, so clicking a bar does not filter other visuals. The standalone version's click-to-filter has no Power BI equivalent here. |
| Dark mode, in-visual nav | Standalone only. In Power BI use report page tabs (one measure per page). |

## Known limits
- HTML Content strips/ignores `<script>` and external resources; the design uses none. Do not rely on JavaScript.
- A DAX text result is limited in size; keep monthly bars/category rows modest (this measure uses ≤21 bars + 8 rows).
- Only Page 1 is implemented as a full HTML measure. Pages 2–8 follow the same pattern (`ADDCOLUMNS` → `CONCATENATEX` → div bars); the measures they need already exist in `measures.dax`.  The standalone dashboard is the complete 8-page version.
- Payments: no payment file was supplied, so no payment measures exist.
