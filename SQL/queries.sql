USE superstore;
SELECT * FROM orders LIMIT 5;
-- Verify everything is there
SELECT COUNT(*) FROM orders;
-- 1. Total Revenue
SELECT ROUND(SUM(sales),2) as Total_Revenue FROM orders;
-- 2. Total Profit
SELECT ROUND(SUM(profit),2) as Total_Profit FROM orders;
-- 3.Total Orders
SELECT
COUNT(DISTINCT `Order ID`) AS Total_Orders
FROM orders;
-- 4.Total Customers
SELECT
COUNT(DISTINCT `Customer Name`) AS Customers
FROM orders;
-- 5.Sales by category
SELECT Category, ROUND(SUM(Sales),2) AS Revenue
FROM orders
GROUP BY Category
ORDER BY Revenue DESC;
-- 6. Which category is most profitable?
SELECT Category, ROUND(SUM(Profit),2) AS Profit
FROM orders
GROUP BY Category
ORDER BY Profit DESC;
-- 7. Top 10 Customers
SELECT
`Customer Name`,
ROUND(SUM(Sales),2) AS Revenue
FROM orders
GROUP BY `Customer Name`
ORDER BY Revenue DESC
LIMIT 10;
-- 8.Customer Lifetime Value
SELECT
`Customer Name`,
COUNT(DISTINCT `Order ID`) AS Orders_Count,
ROUND(SUM(Sales),2) AS Lifetime_Value
FROM orders
GROUP BY `Customer Name`
ORDER BY Lifetime_Value DESC;
-- 9. TOP 10 Products
SELECT
`Product Name`,
ROUND(SUM(Sales),2) AS Revenue
FROM orders
GROUP BY `Product Name`
ORDER BY Revenue DESC
LIMIT 10;
-- 10.Top 10 Profitable Products 
SELECT
`Product Name`,
ROUND(SUM(Profit),2) AS Profit
FROM orders
GROUP BY `Product Name`
ORDER BY Profit DESC
LIMIT 10;
-- 11.Sales by market
SELECT
Market,
ROUND(SUM(Sales),2) AS Revenue
FROM orders
GROUP BY Market
ORDER BY Revenue DESC;
-- 12. Profit by market
SELECT
Market,
ROUND(SUM(Profit),2) AS Profit
FROM orders
GROUP BY Market
ORDER BY Profit DESC;
-- 13. Top 10 Countries
SELECT
Country,
ROUND(SUM(Sales),2) AS Revenue
FROM orders
GROUP BY Country
ORDER BY Revenue DESC
LIMIT 10;

DESCRIBE orders;
-- 14.Yearly Sales
SELECT
YEAR(`Order Date`) AS Order_Year,
ROUND(SUM(Sales),2) AS Revenue
FROM orders
GROUP BY YEAR(`Order Date`)
ORDER BY YEAR(`Order Date`);

-- 15.Monthly Sales Trend
SELECT YEAR(`Order Date`) AS Order_Year,MONTH(`Order Date`) AS Order_Month,ROUND(SUM(Sales),2) AS Revenue
FROM orders
GROUP BY
YEAR(`Order Date`),
MONTH(`Order Date`)
ORDER BY
Order_Year,
Order_Month;
-- 16.Window Function
SELECT
`Customer Name`,
ROUND(SUM(Sales),2) AS Revenue,
RANK() OVER (
ORDER BY SUM(Sales) DESC
) AS Customer_Rank
FROM orders
GROUP BY `Customer Name`;
-- 17 Dense Rank
SELECT
Country,
ROUND(SUM(Sales),2) AS Revenue,
DENSE_RANK() OVER(
ORDER BY SUM(Sales) DESC
) AS Revenue_Rank
FROM orders
GROUP BY Country;
-- 18.CTE (Common Table Expression)
WITH category_sales AS
(
SELECT
Category,
SUM(Sales) AS Revenue
FROM orders
GROUP BY Category
)

SELECT *
FROM category_sales;
