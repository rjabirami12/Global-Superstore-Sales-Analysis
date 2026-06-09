# Global Superstore Sales Analysis
### *Retail Sales & Customer Intelligence Dashboard*

[![GitHub Pages](https://img.shields.io/badge/Live_Interactive-Web_Dashboard-38BDF8?style=for-the-badge&logo=html5&logoColor=white)](https://rjabirami12.github.io/Global-Superstore-Sales-Analysis/Web_Dashboard/)
[![Power BI](https://img.shields.io/badge/Power_BI-Dashboard-F2C811?style=for-the-badge&logo=powerbi&logoColor=black)](Power%20BI/Retail%20Sales%20%26%20Customer%20Intelligence%20Dashboard%20-%20Portfolio.pbix)
[![Python](https://img.shields.io/badge/Python-EDA_&_Seeding-3776AB?style=for-the-badge&logo=python&logoColor=white)](Python_EDA/)
[![SQL](https://img.shields.io/badge/SQL-Analytics_Queries-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white)](SQL/)

--- 

## 📊 Dashboard Preview

### Dashboard Overview
![Dashboard Overview](Dashboard_Screenshots/01_Dashboard_Overview.png)

### Region Filter Applied
![Region Filter](Dashboard_Screenshots/02_Region_Filter.png)

### Category Filter Applied
![Category Filter](Dashboard_Screenshots/03_Category_Filter.png)

### Year Filter Applied
![Year Filter](Dashboard_Screenshots/04_Year_Filter.png)

### Live Dashboard
Access the interactive dashboard here:
[View Dashboard](https://rjabirami12.github.io/Global-Superstore-Sales-Analysis/Web_Dashboard/)

---

## 🎯 Project Objective

To analyze retail sales data and identify business insights related to sales performance, profitability, customer behavior, and regional trends using Python, SQL, Power BI, and an interactive web dashboard.

---

## 📁 Repository Architecture

```text
Global-Superstore-Sales-Analysis/
├── Dataset/
│   └── clean_superstore.xlsx    # Cleaned retail sales dataset
├── Python_EDA/                  # Jupyter notebooks for data cleaning and profiling visualizations
│   ├── retail_analysis.ipynb
│   └── README.md
├── SQL/                         # Business analysis queries and SQL insights
│   ├── queries.sql              # SQL scripts (Window functions, CTEs, Ranks)
│   └── README.md
├── Power BI/                   # Main PBIX dashboard and DAX formulas
│   ├── Retail Sales & Customer Intelligence Dashboard - Portfolio.pbix
│   ├── DAX_Measures.dax         # Reference document of all key DAX formulas
│   └── README.md
├── Web_Dashboard/               # Responsive front-end web deployment
│   ├── index.html               # Main dashboard structure with CDN imports
│   ├── styles.css               # Cosmic-blue custom design system with custom grid scaling
│   ├── app.js                   # Interactive logic (Chart.js & Leaflet.js geographic map)
│   └── assets/                  # Graphical elements, screenshots, and favicon
│       ├── .gitkeep
│       └── dashboard_logo.png   # Custom dashboard favicon logo
├── business_insights.md         # Business findings and actionable recommendations
├── dataset_overview.md          # Dataset summary, schema, and data description
└── README.md                    # Repository landing page and index
```

---

## 🛠️ Tools & Technologies

* **Exploratory Data Analysis**: Python (Pandas, NumPy, Matplotlib, Seaborn)
* **Database & SQL Querying**: SQL (PostgreSQL / MySQL) for data extraction, aggregation, and analysis
* **Data Visualization & Business Intelligence**: Power BI Desktop (DAX, Power Query, Data Modeling)
* **Web Dashboard Front-End**: HTML5, CSS3, JavaScript (ES6), Chart.js, Leaflet.js

---

## 🌟 Skills Demonstrated

- Data Cleaning
- Exploratory Data Analysis (EDA)
- SQL Analytics
- Data Visualization
- Dashboard Development
- KPI Reporting
- DAX
- Business Intelligence
- Power BI
- HTML
- CSS
- JavaScript

---

## 🐍 1. Data Cleaning & Exploratory Data Analysis (Python)
The project began with exploratory data analysis and data prep in Python using Jupyter Notebook (`retail_analysis.ipynb`):
* **Data Cleansing**: Addressed missing values, formatted date stamps (`Order Date`, `Ship Date`), and dropped redundant fields.
* **Outlier & Distribution Analysis**: Analyzed profit margins and order quantities to understand data distribution.
* **Deterministic Data Seeding**: Prepared the underlying retail sales dataset used to simulate transactions in the web dashboard.

---

## 🛢️ 2. SQL-Based Business Analysis
Performed SQL-based business analysis using aggregate functions, grouping operations, filtering techniques, joins, and date functions to evaluate sales performance, profitability, customer behavior, product performance, and regional trends.

This project contains **17 business-focused SQL queries** designed to answer key business questions. For example:
* **Customer Rankings using Window Functions**:
  ```sql
  SELECT 
      `Customer Name`,
      ROUND(SUM(Sales), 2) AS Revenue,
      RANK() OVER (ORDER BY SUM(Sales) DESC) AS Customer_Rank
  FROM orders
  GROUP BY `Customer Name`;
  ```
* **Category Performance Segmentations using Common Table Expressions (CTEs)**:
  ```sql
  WITH category_sales AS (
      SELECT Category, SUM(Sales) AS Revenue
      FROM orders
      GROUP BY Category
  )
  SELECT * FROM category_sales;
  ```

---

## 📊 3. Interactive Power BI Dashboard
The Power BI dashboard has been designed with a clean, modern dark theme. Key visual elements are positioned in a structured grid to provide a clear reading flow:
* **KPI Metrics**: Sales, Profit, Orders, Margin %, and Average Order Value (AOV) are calculated using dynamic, time-intelligent DAX formulas.
* **Monochromatic Slate Theme**: The visual layout utilizes a dark navy base (`#0B1220`) and slate-blue card backgrounds (`#1E293B`) to highlight key metrics clearly.

### Formatted DAX Formulas Utilized:
```dax
// Year-over-Year Sales Growth
YoY Sales Growth % = 
VAR CurrentSales = [Total Sales]
VAR PriorYearSales = CALCULATE([Total Sales], SAMEPERIODLASTYEAR('Date_Table'[Date]))
RETURN
DIVIDE(CurrentSales - PriorYearSales, PriorYearSales, 0)

// Customer Lifetime Value (CLV)
Customer Lifetime Value = 
SUMX(
    VALUES('superstore orders'[Customer Name]),
    [Total Sales] * [Profit Margin]
)
```

---

## 🌐 4. Interactive Web Dashboard (HTML/CSS/JS)
The web dashboard serves as an interactive front-end preview of the project, demonstrating front-end dashboard development.

### Front-End Features:
* **Aligned Column Layout**: Both the middle and bottom rows are designed with aligned card borders for a balanced visual structure.
* **Leaflet.js Map**: Integrates a CartoDB Dark Matter tile layer. The bubble sizes scale dynamically based on selected state sales, and bubble colors are mapped to profit margins:
  * 🟢 Green: Profit Margin $\ge 15\%$
  * 🔵 Blue: Profit Margin between $5\%$ and $15\%$
  * 🔴 Red: Profit Margin $< 5\%$ (or negative margins)
* **Chart.js Tooltips**: Formats tooltips on hover to display currency values cleanly (e.g. `$129,907`).
* **Responsive Design**: Adapts into a 2-column tablet layout (between `768px` and `1180px`) and a single-column mobile stack under `768px` for multi-device compatibility.

---

## 🏆 Project Highlights

- Analyzed 50,000+ global retail transaction records to identify sales, profit, customer, and regional performance trends.
- Performed end-to-end data cleaning and exploratory data analysis.
- Developed 17 SQL queries to generate business insights.
- Built an interactive Power BI dashboard with KPI tracking and dynamic filtering.
- Designed a responsive web dashboard using HTML, CSS, and JavaScript.
- Generated actionable recommendations based on sales, customer, product, and regional analysis.

---

## 💡 Business Insights & Actionable Recommendations

Based on the multi-dimensional analysis performed, the following insights and recommendations were generated:

| Area of Analysis | Finding | Proposed Action |
| :--- | :--- | :--- |
| **Product Categories** | Technology generates the highest revenue. Furniture operates at the lowest profit margins. | Focus marketing budgets on high-margin Technology categories while optimizing supplier costs for low-margin Furniture sub-categories. |
| **Regional Sales** | The Western and Eastern regions contribute the highest total sales volume. | Expand sales initiatives in high-margin states (like California) and address logistics inefficiencies in low-margin states (like Texas). |
| **Customer Retention** | A small segment of high-revenue customers drives a significant portion of overall profitability. | Strengthen customer retention strategies (such as VIP loyalty programs) targeted directly at the Top 10 customer list. |

---

## 🔗 Project Links

- GitHub Repository: [Global-Superstore-Sales-Analysis](https://github.com/rjabirami12/Global-Superstore-Sales-Analysis)
- Live Web Dashboard: [View Dashboard](https://rjabirami12.github.io/Global-Superstore-Sales-Analysis/Web_Dashboard/)

---

## ⚡ Deployment & Local Setup

### To Run the Interactive Web Dashboard Locally:
1. Navigate to the `Web_Dashboard` directory in your terminal:
   ```bash
   cd "Web_Dashboard"
   ```
2. Start a lightweight local Python server:
   ```bash
   python -m http.server 8080
   ```
3. Open your browser and navigate to:
   ```text
   http://localhost:8080
   ```

### To Host Online via GitHub Pages:
1. Push your local files to a public GitHub repository.
2. Go to the repository **Settings** tab -> **Pages** (in the left-hand menu).
3. Under **Build and deployment**, set the source to **Deploy from a branch**.
4. Set the branch to **`main`** and select folder **`Root`** (or `/Web_Dashboard`). Click **Save**.
