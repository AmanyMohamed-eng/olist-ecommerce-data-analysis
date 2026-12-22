// Power Query (M). Fact_Items = the cleaned CSV, untouched (item grain). Fact_Orders = one row per order + latest review.
// --- Fact_Items ---
let Src = Csv.Document(File.Contents("C:\data\olist_cleaned_final_v2.csv"),[Delimiter=",",Encoding=65001,QuoteStyle=QuoteStyle.Csv]),
    H = Table.PromoteHeaders(Src,[PromoteAllScalars=true]),
    T = Table.TransformColumnTypes(H,{{"price",type number},{"freight_value",type number},{"order_item_id",Int64.Type},
        {"order_purchase_timestamp",type datetime},{"delivery_days",type number},{"delay_days",type number},
        {"approval_hours",type number},{"carrier_handling_days",type number},{"transit_days",type number}},"en-US")
in T
// --- Reviews_Latest (load olist_order_reviews_dataset.csv, promote headers, then) ---
let Sorted = Table.Buffer(Table.Sort(Reviews,{{"review_answer_timestamp",Order.Descending}})),
    One = Table.Distinct(Table.SelectColumns(Sorted,{"order_id","review_score"}),{"order_id"})   // buffered sort => keeps latest
in Table.TransformColumnTypes(One,{{"review_score",Int64.Type}})
// --- Fact_Orders ---
let Cols = Table.SelectColumns(Fact_Items,{"order_id","customer_unique_id","customer_state","seller_state","order_status","order_purchase_timestamp",
        "delivery_days","delay_days","is_late","approval_hours","carrier_handling_days","transit_days"}),
    One = Table.Distinct(Table.Buffer(Cols),{"order_id"}),
    J = Table.NestedJoin(One,{"order_id"},Reviews_Latest,{"order_id"},"r",JoinKind.LeftOuter),
    X = Table.ExpandTableColumn(J,"r",{"review_score"}),
    D = Table.AddColumn(X,"purchase_date",each DateTime.Date([order_purchase_timestamp]),type date)
in D
