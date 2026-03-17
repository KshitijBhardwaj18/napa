import { Prisma } from '@repo/db';

export const snapshotTrendMonthlySql = (fromDate: string, toDate: string, userId: string) => Prisma.sql`
WITH months AS (
  SELECT generate_series(
    DATE_TRUNC('month', ${fromDate}::date),
    DATE_TRUNC('month', ${toDate}::date),
    INTERVAL '1 month'
  ) AS month
),
latest_snapshots AS (
  SELECT DISTINCT ON (DATE_TRUNC('month', s."snapshotDate"), s."accountId")
    DATE_TRUNC('month', s."snapshotDate") as month,
    s."accountId",
    s.type,
    s."currentValue" AS value,
    s."snapshotDate"
  FROM account_snapshots s
  WHERE s."userId" = ${userId}::uuid
    AND s."snapshotDate" >= ${fromDate}::timestamp
    AND s."snapshotDate" <= ${toDate}::timestamp
  ORDER BY DATE_TRUNC('month', s."snapshotDate"), s."accountId", s."snapshotDate" DESC
)
SELECT
  month,
  "accountId",
  type,
  value
FROM latest_snapshots
ORDER BY month;
`;

export const snapshotTrendWeeklySql = (fromDate: string, toDate: string, userId: string) => Prisma.sql`
WITH weeks AS (
  SELECT generate_series(
    DATE_TRUNC('week', ${fromDate}::date),
    DATE_TRUNC('week', ${toDate}::date),
    INTERVAL '1 week'
  ) AS week
),
latest_snapshots AS (
  SELECT DISTINCT ON (DATE_TRUNC('week', s."snapshotDate"), s."accountId")
    DATE_TRUNC('week', s."snapshotDate") as week,
    s."accountId",
    s.type,
    s."currentValue" AS value,
    s."snapshotDate"
  FROM account_snapshots s
  WHERE s."userId" = ${userId}::uuid
    AND s."snapshotDate" >= ${fromDate}::timestamp
    AND s."snapshotDate" <= ${toDate}::timestamp
  ORDER BY DATE_TRUNC('week', s."snapshotDate"), s."accountId", s."snapshotDate" DESC
)
SELECT
  week,
  "accountId",
  type,
  value
FROM latest_snapshots
ORDER BY week;
`;
