# 🛒 Olist E-Commerce Data Analysis

<p align="center">
  <strong>Exploring Brazilian E-Commerce Through Data</strong>
  <br/>
  Turning raw data into meaningful business insights.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Project-Data%20Analysis-8A63D2?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Python-3.x-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/Status-In%20Progress-F0AD4E?style=for-the-badge" />
</p>

---

## 📌 About the Project

This project focuses on analyzing the **Brazilian E-Commerce Public Dataset by Olist** to understand e-commerce performance, customer behavior, order trends, and business operations.

Through data cleaning, exploratory data analysis (EDA), statistical analysis, and visualization, we aim to transform raw datasets into valuable insights that can support data-driven business decisions.

## 🎯 Project Objectives

- Understand the structure and relationships between datasets.
- Design an Entity Relationship Diagram (ERD).
- Perform data cleaning and preprocessing.
- Identify missing values, duplicates, and inconsistent records.
- Explore customer purchasing behavior.
- Analyze orders, payments, products, and reviews.
- Discover patterns and trends through data visualization.
- Extract actionable business insights.

## 📂 Dataset

**Brazilian E-Commerce Public Dataset by Olist**

The dataset contains information about Brazilian e-commerce orders, customers, products, sellers, payments, and reviews.

### Main Datasets

| Dataset | Description |
|---|---|
| `olist_orders_dataset` | Order information and statuses |
| `olist_customers_dataset` | Customer information |
| `olist_order_items_dataset` | Products included in each order |
| `olist_products_dataset` | Product details |
| `olist_order_payments_dataset` | Payment information |
| `olist_order_reviews_dataset` | Customer reviews |
| `olist_sellers_dataset` | Seller information |
| `product_category_name_translation` | Product category translations |

## 🛠️ Technologies & Tools

<p>
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/Pandas-150458?style=flat-square&logo=pandas&logoColor=white" />
  <img src="https://img.shields.io/badge/NumPy-013243?style=flat-square&logo=numpy&logoColor=white" />
  <img src="https://img.shields.io/badge/Matplotlib-11557C?style=flat-square" />
  <img src="https://img.shields.io/badge/Jupyter-F37626?style=flat-square&logo=jupyter&logoColor=white" />
  <img src="https://img.shields.io/badge/Git-F05032?style=flat-square&logo=git&logoColor=white" />
</p>

- **Python:** Main programming language.
- **Pandas:** Data manipulation and cleaning.
- **NumPy:** Numerical operations and statistical calculations.
- **Matplotlib:** Data visualization.
- **Jupyter Notebook:** Interactive data analysis.
- **Git & GitHub:** Version control and collaboration.

## 🔄 Project Workflow

Our analysis follows a structured Data Analysis Process:

1. **Data Collection** – Understanding and importing the datasets.
2. **Data Understanding** – Exploring columns, data types, and relationships.
3. **Data Modeling** – Identifying primary keys, foreign keys, and designing the ERD.
4. **Data Cleaning** – Handling missing values, duplicates, and invalid records.
5. **Exploratory Data Analysis (EDA)** – Discovering patterns and relationships.
6. **Data Visualization** – Presenting findings through meaningful charts.
7. **Insights & Interpretation** – Translating results into business recommendations.

## 🧹 Data Cleaning & Quality Assessment

Data quality is an essential part of this project.

Our validation process includes:

- Checking missing and null values.
- Detecting duplicate records.
- Validating primary key uniqueness.
- Checking foreign key relationships.
- Identifying inconsistent and invalid values.
- Handling missing data appropriately.

### Initial Validation Findings

| Validation | Finding |
|---|---|
| Primary Key Validation | Duplicate records detected in the reviews dataset |
| Review IDs | 814 duplicate `review_id` values identified |
| Relationship Validation | Zero unmatched records in the relationships checked |
| Missing Values | Evaluated across the datasets |

*These findings represent the initial validation results; cleaning decisions and final validation are documented separately.*

## 📊 Exploratory Data Analysis (EDA)

The EDA phase focuses on exploring the dataset and answering important business questions.

Areas of investigation include:

- Order distribution and purchasing trends.
- Customer behavior and geographical distribution.
- Product category performance.
- Payment methods and installment patterns.
- Seller performance.
- Customer reviews and satisfaction.
- Delivery and order status analysis.

### 📈 Data Visualizations

Visualizations will be added here as the analysis progresses.

| Analysis | Visualization |
|---|---|
| Orders Analysis | Bar Chart / Line Chart |
| Customer Distribution | Geographic Visualization |
| Product Categories | Bar Chart |
| Payment Analysis | Pie Chart / Bar Chart |
| Reviews Analysis | Histogram |
| Delivery Analysis | Time-based Charts |

## 🗂️ Project Structure

```text
Olist-Data-Analysis/
│
├── dataset/
│   ├── raw/
│   └── cleaned/
│
├── notebooks/
│   ├── 01_Data_Understanding.ipynb
│   ├── 02_Data_Cleaning.ipynb
│   ├── 03_EDA.ipynb
│   └── 04_Data_Visualization.ipynb
│
├── images/
│   ├── erd.png
│   └── visualizations/
│
├── reports/
│   ├── data_cleaning_report.md
│   └── analysis_report.md
│
└── README.md
```

*The structure above is a suggested organization and can be adjusted to match the actual repository.*

## 👥 Team Members

This project is developed collaboratively by a team of three members.

| Team Member | Contribution |
|---|---|
| Member 1 | Data Analysis & Cleaning |
| Member 2 | ERD & Data Modeling |
| Member 3 | EDA & Data Visualization |

*Replace the placeholders with the actual team members and their responsibilities.*

## 🚀 Future Improvements

- Build an interactive dashboard for exploring business insights.
- Develop a web application to present analytical results.
- Integrate a backend to manage and serve analytical data.
- Explore advanced statistical and predictive analysis techniques.

## 📚 Data Source

Dataset: [Brazilian E-Commerce Public Dataset by Olist – Kaggle](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce)

---

<p align="center">
  <strong>Turning Data into Decisions.</strong>
  <br/>
  Made with Python, curiosity, and teamwork.
</p>
