-- E-commerce funnel: Google Merchandise Store, GA4 obfuscated sample (public BigQuery dataset)
-- Window: 2020-11-01 to 2021-01-31 (the full extent of the sample)
--
-- Output is one long table so a single run produces everything the dashboard needs:
--   section   which block of the dashboard the row feeds (total, funnel, medium, device, week, category)
--   dim       the row label within that section
--   sort_order  display order (funnel steps, weeks)
--   users, sessions, conversions, orders, revenue, days   meaning depends on section, see below
--
-- Definitions
--   session      user_pseudo_id + ga_session_id
--   conversion   a session with at least one purchase event
--   orders       distinct transaction_id on purchase events, excluding '(not set)'
--   revenue      ecommerce.purchase_revenue_in_usd (category rows: items.item_revenue_in_usd)
--   medium       traffic_source.medium = the user's FIRST-touch acquisition medium
--                (the 2020 export has no session-level source)

WITH events AS (
  SELECT
    PARSE_DATE('%Y%m%d', event_date) AS event_date,
    event_name,
    user_pseudo_id,
    CONCAT(user_pseudo_id, '-', CAST(
      (SELECT value.int_value FROM UNNEST(event_params) WHERE key = 'ga_session_id') AS STRING
    )) AS session_id,
    device.category AS device,
    traffic_source.medium AS medium,
    ecommerce.purchase_revenue_in_usd AS revenue,
    ecommerce.transaction_id AS transaction_id,
    items
  FROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_*`
  WHERE _TABLE_SUFFIX BETWEEN '20201101' AND '20210131'
),

sessions AS (
  SELECT
    session_id,
    ANY_VALUE(user_pseudo_id) AS user_id,
    MIN(event_date) AS session_date,
    ANY_VALUE(device) AS device,
    ANY_VALUE(medium) AS medium,
    LOGICAL_OR(event_name = 'view_item') AS viewed_item,
    LOGICAL_OR(event_name = 'add_to_cart') AS added_to_cart,
    LOGICAL_OR(event_name = 'begin_checkout') AS began_checkout,
    LOGICAL_OR(event_name = 'add_payment_info') AS added_payment,
    LOGICAL_OR(event_name = 'purchase') AS purchased,
    SUM(IF(event_name = 'purchase', IFNULL(revenue, 0), 0)) AS revenue,
    ARRAY_AGG(IF(event_name = 'purchase' AND transaction_id IS NOT NULL AND transaction_id != '(not set)',
                 transaction_id, NULL) IGNORE NULLS) AS transaction_ids
  FROM events
  WHERE session_id IS NOT NULL
  GROUP BY session_id
),

session_orders AS (
  SELECT s.*, (SELECT COUNT(DISTINCT t) FROM UNNEST(s.transaction_ids) AS t) AS orders
  FROM sessions AS s
)

-- Overall KPIs
SELECT 'total' AS section, 'all' AS dim, 0 AS sort_order,
  COUNT(DISTINCT user_id) AS users, COUNT(*) AS sessions, COUNTIF(purchased) AS conversions,
  SUM(orders) AS orders, ROUND(SUM(revenue), 2) AS revenue, COUNT(DISTINCT session_date) AS days
FROM session_orders

UNION ALL
-- Funnel: sessions reaching each step (a step counts if the event happened anywhere in the session)
SELECT 'funnel', step, step_order, NULL, n, NULL, NULL, NULL, NULL
FROM (
  SELECT 'All sessions' AS step, 1 AS step_order, COUNT(*) AS n FROM session_orders
  UNION ALL SELECT 'Viewed item', 2, COUNTIF(viewed_item) FROM session_orders
  UNION ALL SELECT 'Added to cart', 3, COUNTIF(added_to_cart) FROM session_orders
  UNION ALL SELECT 'Began checkout', 4, COUNTIF(began_checkout) FROM session_orders
  UNION ALL SELECT 'Added payment', 5, COUNTIF(added_payment) FROM session_orders
  UNION ALL SELECT 'Purchased', 6, COUNTIF(purchased) FROM session_orders
)

UNION ALL
-- By first-touch acquisition medium
SELECT 'medium', IFNULL(medium, '(null)'), 0,
  COUNT(DISTINCT user_id), COUNT(*), COUNTIF(purchased), SUM(orders), ROUND(SUM(revenue), 2), NULL
FROM session_orders GROUP BY 2

UNION ALL
-- By device category
SELECT 'device', IFNULL(device, '(null)'), 0,
  COUNT(DISTINCT user_id), COUNT(*), COUNTIF(purchased), SUM(orders), ROUND(SUM(revenue), 2), NULL
FROM session_orders GROUP BY 2

UNION ALL
-- Weekly trend (weeks start Monday; `days` lets the build script drop partial weeks)
SELECT 'week', CAST(DATE_TRUNC(session_date, WEEK(MONDAY)) AS STRING), 0,
  COUNT(DISTINCT user_id), COUNT(*), COUNTIF(purchased), SUM(orders), ROUND(SUM(revenue), 2),
  COUNT(DISTINCT session_date)
FROM session_orders GROUP BY 2

UNION ALL
-- Purchased items by category: conversions = units sold, orders = distinct orders containing the category
SELECT 'category', IFNULL(NULLIF(item.item_category, ''), '(not set)'), 0,
  NULL, NULL, CAST(SUM(item.quantity) AS INT64),
  COUNT(DISTINCT IF(e.transaction_id != '(not set)', e.transaction_id, NULL)),
  ROUND(SUM(item.item_revenue_in_usd), 2), NULL
FROM events AS e, UNNEST(e.items) AS item
WHERE e.event_name = 'purchase'
GROUP BY 2

ORDER BY section, sort_order, dim
