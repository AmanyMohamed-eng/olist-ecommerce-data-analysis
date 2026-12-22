# Olist Analytics Dashboard
Two implementations, one set of definitions (`KPI_DEFINITIONS.md`).

**A. Standalone** – open `index.html` (no server or build needed). 8 pages, date-range and category filters (also click any category bar), hover tooltips, Clear, light/dark. Data is embedded in `js/olist-data.js` (columnar item-grain, 7.9 MB, generated from the CSVs by `python build_data.py`; metrics are computed in the browser by `js/data.js`).

**B. Power BI** – see `powerbi/README.md` (HTML Content Regular + DAX; Page 1 implemented, slicer-driven).

## Limits
- No payments file was supplied → no payment type/installment analysis (replaced on Sales by order-value bands and basket size; stated on the page).
- Power BI HTML was not executed in Power BI Desktop here; only Page 1 is built as an HTML measure.
- Partial months (2016-09/12, 2018-09) have almost no orders; read trends from 2017-01 to 2018-08.
- Insights page states observed patterns only; it does not infer causes.
