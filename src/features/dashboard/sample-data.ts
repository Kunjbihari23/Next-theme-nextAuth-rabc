/**
 * Static sample numbers for the widget gallery. Replace with real queries
 * when you copy a widget into a feature.
 */
export const SAMPLE = {
  kpi: {
    revenue: { value: 48250, delta: 12 },
    orders: { value: 1234, delta: 23 },
    team: { value: 102, delta: 4 },
    response: { value: 4.2, delta: -8 },
  },
  balance: {
    total: 17241,
    delta: 12,
    transactions: 44,
    categories: 12,
    days: ["16", "17", "18", "19", "20", "21", "22", "23", "24"],
    values: [3100, 3000, 2600, 2200, 2400, 3500, 3820, 4140, 4300],
    marker: 7,
  },
  income: [
    600, 900, 2600, 2400, 3500, 4600, 3600, 3900, 3300, 1900, 2400, 2500,
  ],
  incomeMarker: 5,
  breakdown: [
    { key: "salary", value: 300.56, color: "var(--chart-1)" },
    { key: "investments", value: 135.18, color: "var(--chart-2)" },
    { key: "freelance", value: 154.02, color: "var(--chart-5)" },
    { key: "side", value: 48.96, color: "var(--chart-3)" },
  ],
  projections: [
    { label: "1-3", value: 3400, target: 4400 },
    { label: "4-7", value: 3900, target: 4700 },
    { label: "8-11", value: 3300, target: 4500 },
    { label: "12-15", value: 4200, target: 4900 },
    { label: "16-19", value: 3100, target: 4300 },
    { label: "20-23", value: 3800, target: 4700 },
  ],
  earnings: { value: 6400, goal: 11000, delta: 7 },
  gains: [
    { label: "Q1", value: 15.28 },
    { label: "Q2", value: -10.89 },
    { label: "Q3", value: 41.06 },
    { label: "Q4", value: 28.33 },
  ],
  status: { total: 426, completed: 215, inProgress: 68, upcoming: 143 },
  yoy: {
    current: [
      800, 900, 1200, 2700, 2600, 2900, 4800, 4500, 4700, 4300, 4600, 4200,
      2000, 1500,
    ],
    last: [
      700, 800, 900, 1100, 1200, 1300, 1500, 1600, 1800, 1900, 2100, 2600, 3800,
      3100,
    ],
  },
  travel: [
    { key: "ny", label: "New York", value: 2000 },
    { key: "tx", label: "Texas", value: 1400 },
    { key: "tn", label: "Tennessee", value: 1300 },
    { key: "fl", label: "Florida", value: 1100 },
  ],
  hours: [
    3, 5, 4, 6, 7, 5, 4, 3, 5, 6, 7, 6, 4, 3, 2, 4, 6, 7, 5, 4, 6, 5, 3, 4,
  ],
  gainers: [
    {
      key: "northwind",
      value: 1200,
      delta: -2,
      color: "var(--chart-1)",
      points: [2, 3, 3.5, 4, 5, 7, 5, 3, 2.5, 2],
    },
    {
      key: "acme",
      value: 2200,
      delta: 31,
      color: "var(--chart-5)",
      points: [1, 2, 3, 5, 3.5, 3, 5, 4, 6, 7],
    },
    {
      key: "globex",
      value: 1000,
      delta: 14,
      color: "var(--chart-2)",
      points: [1, 1.5, 2, 2.5, 3, 4, 3, 3.2, 3, 6],
    },
  ],
  sources: [
    { id: "01", key: "salary", amount: 8000, share: 50 },
    { id: "02", key: "freelance", amount: 2600, share: 21 },
    { id: "03", key: "investments", amount: 1200, share: 14 },
    { id: "04", key: "side", amount: 800, share: 11 },
  ],
  trend: {
    active: [6.1, 7.4, 8.2, 6.8, 7.1],
    pause: [1.6, 1.2, 1.1, 1.9, 1.4],
  },
} as const;

export type SampleSourceKey = (typeof SAMPLE.sources)[number]["key"];
