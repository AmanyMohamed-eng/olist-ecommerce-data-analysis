USE olistDB;
SELECT *
FROM `olist_customers_dataset (1)`
LIMIT 10;
SELECT *
FROM `olist_orders_dataset`
LIMIT 10;
SELECT *
FROM `olist_order_items_dataset`
LIMIT 10;
SELECT *
FROM `olist_order_reviews_dataset`
LIMIT 10;
SELECT *
FROM `olist_order_payments_dataset`
LIMIT 10;
SELECT *
FROM `olist_sellers_dataset`
LIMIT 10;
SELECT *
FROM  `olist_geolocation_dataset`
LIMIT 10;
SELECT *
FROM `olist_products_dataset (1)`
LIMIT 10;
SELECT *
FROM  `product_category_name_translation (1)`
LIMIT 10;
     USE olistdb;
SHOW TABLES;
SELECT COUNT(*)
FROM `olist_customers_dataset (1)`;
SELECT COUNT(*)
FROM `olist_orders_dataset`;
SELECT COUNT(*)
FROM `olist_order_items_dataset`;
SELECT COUNT(*)
FROM `olist_order_reviews_dataset`;
SELECT SUM(payment_value)
FROM `olist_order_payments_dataset`;
SELECT AVG(payment_value)
FROM `olist_order_payments_dataset`;
SELECT COUNT(*)
FROM `olist_sellers_dataset`;
SELECT order_status, COUNT(*)
FROM `olist_orders_dataset`
GROUP BY order_status;
 #DESCRIBE `olist_products_dataset (1)`;
 SELECT product_category_name, COUNT(*)
 FROM `olist_products_dataset (1)`
 GROUP BY product_category_name;
 SELECT payment_type, COUNT(*)
 FROM `olist_order_payments_dataset`
 GROUP BY payment_type;