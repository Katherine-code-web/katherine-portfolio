# E-commerce funnel (GA4 sample)

Data: Google's public, obfuscated GA4 export of the Google Merchandise Store,
`bigquery-public-data.ga4_obfuscated_sample_ecommerce`, Nov 1 2020 – Jan 31 2021.
No employer data is used.

1. Run `funnel.sql` in the BigQuery console (the free sandbox is enough).
2. Save the result as CSV.
3. `python3 analysis/ga4-funnel/build_dashboard_data.py path/to/results.csv`
   writes `src/data/dashboards/ga4-funnel.json`, which the site draws on the project page.

Definitions (session, conversion, order, first-touch channel) are written at the top of `funnel.sql`.
