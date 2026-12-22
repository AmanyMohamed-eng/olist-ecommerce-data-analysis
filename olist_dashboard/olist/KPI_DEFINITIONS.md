# KPI definitions (identical in `js/data.js` and `powerbi/measures.dax`)
Scope: current date/category filter. "Valid order" = status not `canceled` or `unavailable`.
| KPI | Definition | Reference (all data) |
|---|---|---|
| Revenue | Σ `price` over item rows of valid orders (excludes freight) | R$ 13,494,400.74 |
| Freight | Σ `freight_value`, valid orders | |
| Orders | distinct `order_id`, valid orders | 98,199 |
| Customers | distinct `customer_unique_id`, valid orders | 94,983 |
| Average order value | Revenue ÷ Orders | R$ 137.42 |
| Average review | mean of one review score per order (latest), orders with a review | 4.105 (97,917 orders) |
| Delivery time | mean `delivery_days` (purchase → customer delivery) over delivered orders with valid dates | 12.56 days (96,447 orders) |
| Late / on-time rate | late = delivered after estimate (`is_late`) ÷ delivered orders with valid dates; on-time = 1 − late | 8.11% late |
| Cancellation rate | canceled orders ÷ all orders | |
| Repeat customers | customers with >1 distinct valid order in the selection | depends on range |
| Category revenue | Σ price by item category (an order with several categories contributes to each) | |
| Category review | order-level score averaged over orders containing the category (multi-category orders count in each) | |
| MoM growth | Revenue ÷ prior-month revenue − 1 | |
Category filter: orders/customers are those containing ≥1 item of that category; their order revenue is the category items only.
