
import pandas as pd
from pathlib import Path

data_folder = Path("data")

print("Starting Data Exploration...")

files = list(data_folder.glob("*.csv"))

print("CSV files found:", len(files))

if not files:
    print("ERROR: No CSV files found in data folder!")

for file in files:

    print("\n" + "=" * 60)
    print("FILE:", file.name)
    print("=" * 60)

    try:
        df = pd.read_csv(file)

        print("Rows:", df.shape[0])
        print("Columns:", df.shape[1])

        print("\nColumn Names:")
        print(df.columns.tolist())

        print("\nData Types:")
        print(df.dtypes)

        print("\nMissing Values:")
        print(df.isnull().sum())

        print("\nDuplicate Rows:", df.duplicated().sum())

        print("\nFirst 5 Records:")
        print(df.head())

    except Exception as e:
        print("ERROR:", e)

print("\nExploration Completed!")
