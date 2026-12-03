"use client";

import { useState, type ReactNode } from "react";
import { useFormatter, useTranslations } from "next-intl";
import type { ColumnDef } from "@tanstack/react-table";
import {
  ArrowLeftRight,
  Building2,
  Clock3,
  FlaskConical,
  Hexagon,
  ShoppingBag,
  Tag,
  Users,
  Wallet,
} from "lucide-react";
import { AreaChart } from "@/components/charts/AreaChart";
import { BarChart } from "@/components/charts/BarChart";
import { DonutChart } from "@/components/charts/DonutChart";
import { DotMatrixChart } from "@/components/charts/DotMatrixChart";
import { GaugeChart } from "@/components/charts/GaugeChart";
import { MeterBar, MeterList } from "@/components/charts/MeterList";
import { DeltaBadge } from "@/components/common/DeltaBadge";
import { GlobalTable } from "@/components/common/GlobalTable";
import { InsightCard } from "@/components/common/InsightCard";
import { PillToggle } from "@/components/common/PillToggle";
import { StatCard } from "@/components/common/StatCard";
import { IconBadge, WidgetCard } from "@/components/common/WidgetCard";
import { Badge } from "@/components/ui/badge";
import { SAMPLE, type SampleSourceKey } from "@/features/dashboard/sample-data";

type Period = "monthly" | "weekly";
type Day = "mon" | "tue" | "wed" | "thu" | "fri";
const DAYS: Day[] = ["mon", "tue", "wed", "thu", "fri"];

/**
 * Every shared chart and card with sample data, so people trying the
 * boilerplate can see what is available. Safe to delete.
 */
export function WidgetGallery() {
  const t = useTranslations("Dashboard.gallery");
  const format = useFormatter();
  const months = t.raw("months") as string[];
  const money = (v: number) =>
    format.number(v, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: v % 1 ? 2 : 0,
    });
  const open = (name: string) => t("open", { name });

  const [period, setPeriod] = useState<Period>("monthly");
  const [day, setDay] = useState<Day>("wed");

  const sourceColumns: ColumnDef<(typeof SAMPLE.sources)[number]>[] = [
    {
      accessorKey: "id",
      header: t("sources.index"),
      meta: { className: "w-12 text-muted-foreground" },
    },
    {
      accessorKey: "key",
      header: t("sources.source"),
      cell: ({ row }) => t(`breakdown.${row.original.key as SampleSourceKey}`),
    },
    {
      accessorKey: "amount",
      header: t("sources.amount"),
      cell: ({ row }) => (
        <span className="tabular-nums">{money(row.original.amount)}</span>
      ),
    },
    {
      accessorKey: "share",
      header: t("sources.share"),
      meta: { className: "w-[38%]" },
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Badge
            variant="outline"
            className="w-11 justify-center rounded-md border-primary/40 text-primary tabular-nums"
          >
            {row.original.share}%
          </Badge>
          <MeterBar value={row.original.share} size="xs" />
        </div>
      ),
    },
  ];

  const kpiPeriod = (
    <PillToggle
      label={t("kpi.monthly")}
      value={period}
      onChange={setPeriod}
      options={[
        { value: "monthly", label: t("kpi.monthly") },
        { value: "weekly", label: t("kpi.weekly") },
      ]}
    />
  );
  const dayIndex = DAYS.indexOf(day);

  return (
    <section aria-labelledby="widget-gallery" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 pt-4">
        <div>
          <h2
            id="widget-gallery"
            className="flex items-center gap-2 text-lg font-semibold tracking-tight"
          >
            {t("title")}
            <Badge
              variant="outline"
              className="rounded-full font-normal text-muted-foreground"
            >
              {t("sample")}
            </Badge>
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {t("subtitle")}
          </p>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t("kpi.revenue")}
          value={money(SAMPLE.kpi.revenue.value)}
          icon={Wallet}
          accent="emerald"
          delta={SAMPLE.kpi.revenue.delta}
          hint={t("kpi.revenueHint")}
          href="#widget-gallery"
        />
        <StatCard
          title={t("kpi.orders")}
          value={format.number(SAMPLE.kpi.orders.value)}
          icon={ShoppingBag}
          accent="sky"
          delta={SAMPLE.kpi.orders.delta}
          hint={t("kpi.ordersHint")}
          footer={kpiPeriod}
        />
        <StatCard
          title={t("kpi.team")}
          value={SAMPLE.kpi.team.value}
          icon={Users}
          accent="fuchsia"
          delta={SAMPLE.kpi.team.delta}
          hint={t("kpi.teamHint")}
          footer={<AvatarStack names={["AK", "MR", "JS"]} more={99} />}
        />
        <StatCard
          title={t("kpi.response")}
          value={`${SAMPLE.kpi.response.value} min`}
          icon={Clock3}
          accent="amber"
          delta={SAMPLE.kpi.response.delta}
          deltaInverse
          hint={t("kpi.responseHint")}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-12">
        <WidgetCard
          title={t("balance.title")}
          href="#widget-gallery"
          openLabel={open(t("balance.title"))}
          className="xl:col-span-4"
        >
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <p className="text-2xl font-semibold tracking-tight tabular-nums">
              {money(SAMPLE.balance.total)}
            </p>
            <DeltaBadge
              value={SAMPLE.balance.delta}
              caption={t("fromLastMonth")}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Chip icon={<ArrowLeftRight />}>
              {t("balance.transactions", {
                count: SAMPLE.balance.transactions,
              })}
            </Chip>
            <Chip icon={<Tag />}>
              {t("balance.categories", { count: SAMPLE.balance.categories })}
            </Chip>
          </div>
          <AreaChart
            className="mt-auto pt-4"
            labels={SAMPLE.balance.days}
            series={[
              {
                key: "balance",
                label: t("balance.title"),
                values: SAMPLE.balance.values,
              },
            ]}
            marker={SAMPLE.balance.marker}
            height={150}
            showAxis={false}
            valueFormatter={money}
            ariaLabel={t("balance.title")}
          />
        </WidgetCard>

        <WidgetCard
          title={t("income.title")}
          href="#widget-gallery"
          openLabel={open(t("income.title"))}
          className="md:col-span-2 xl:col-span-8"
        >
          <AreaChart
            labels={months}
            series={[
              {
                key: "income",
                label: t("income.title"),
                values: SAMPLE.income,
              },
            ]}
            marker={SAMPLE.incomeMarker}
            height={250}
            valueFormatter={money}
            ariaLabel={t("income.title")}
          />
        </WidgetCard>

        <WidgetCard title={t("breakdown.title")} className="xl:col-span-4">
          <DonutChart
            segments={SAMPLE.breakdown.map((s) => ({
              ...s,
              label: t(`breakdown.${s.key}`),
            }))}
            valueFormatter={money}
            ariaLabel={t("breakdown.title")}
            center={
              <>
                <span className="text-xs text-muted-foreground">
                  {t("breakdown.total")}
                </span>
                <span className="text-xl font-semibold tabular-nums">
                  {money(SAMPLE.breakdown.reduce((a, s) => a + s.value, 0))}
                </span>
              </>
            }
          />
        </WidgetCard>

        <WidgetCard
          title={t("projections.title")}
          href="#widget-gallery"
          openLabel={open(t("projections.title"))}
          className="xl:col-span-5"
        >
          <BarChart
            className="mt-auto"
            data={SAMPLE.projections}
            height={240}
            valueFormatter={money}
            ariaLabel={t("projections.title")}
          />
        </WidgetCard>

        <WidgetCard
          title={t("earnings.title")}
          href="#widget-gallery"
          openLabel={open(t("earnings.title"))}
          className="xl:col-span-3"
        >
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <p className="text-2xl font-semibold tracking-tight tabular-nums">
              {money(SAMPLE.earnings.value)}
            </p>
            <DeltaBadge
              value={SAMPLE.earnings.delta}
              caption={t("fromLastMonth")}
            />
          </div>
          <GaugeChart
            className="mt-auto pt-6"
            value={SAMPLE.earnings.value}
            max={SAMPLE.earnings.goal}
            label={t("earnings.percentage")}
            width={210}
            legend={
              <>
                <Dot color="var(--chart-1)">{t("earnings.current")}</Dot>
                <Dot color="color-mix(in oklab, var(--muted-foreground) 40%, transparent)">
                  {t("earnings.goal")}
                </Dot>
              </>
            }
          />
        </WidgetCard>

        <WidgetCard
          title={t("gains.title")}
          href="#widget-gallery"
          openLabel={open(t("gains.title"))}
          className="xl:col-span-4"
        >
          <BarChart
            className="mt-auto"
            data={SAMPLE.gains}
            height={200}
            showAxis={false}
            values="inside"
            valueFormatter={(v) => `${v > 0 ? "+" : ""}${v.toFixed(2)}%`}
            ariaLabel={t("gains.title")}
          />
        </WidgetCard>

        <InsightCard
          className="xl:col-span-4"
          tag={t("insights.tag")}
          insights={t.raw("insights.items") as string[]}
          href="#widget-gallery"
          openLabel={open(t("insights.tag"))}
          showLabel={(n) => t("insights.show", { n })}
        />

        <WidgetCard title={t("status.title")} className="xl:col-span-4">
          <div className="mb-5 flex items-baseline gap-2">
            <p className="text-4xl font-semibold tracking-tight tabular-nums">
              {SAMPLE.status.total}
            </p>
            <span className="text-sm text-muted-foreground">
              {t("status.projects")}
            </span>
          </div>
          <MeterList
            className="mt-auto"
            striped
            size="md"
            showMax
            max={SAMPLE.status.total}
            ariaLabel={t("status.title")}
            items={[
              {
                key: "done",
                label: t("status.completed"),
                value: SAMPLE.status.completed,
                color: "var(--success)",
              },
              {
                key: "doing",
                label: t("status.inProgress"),
                value: SAMPLE.status.inProgress,
                color: "var(--chart-5)",
              },
              {
                key: "next",
                label: t("status.upcoming"),
                value: SAMPLE.status.upcoming,
                color: "var(--chart-1)",
              },
            ]}
          />
        </WidgetCard>

        <WidgetCard
          title={t("yoy.title")}
          href="#widget-gallery"
          openLabel={open(t("yoy.title"))}
          className="md:col-span-2 xl:col-span-8"
        >
          <AreaChart
            labels={SAMPLE.yoy.current.map(
              (_, i) => months[Math.floor((i * 3) / SAMPLE.yoy.current.length)],
            )}
            xLabelEvery={5}
            series={[
              {
                key: "current",
                label: t("yoy.current"),
                values: SAMPLE.yoy.current,
              },
              {
                key: "last",
                label: t("yoy.last"),
                values: SAMPLE.yoy.last,
                area: false,
              },
            ]}
            height={250}
            valueFormatter={money}
            ariaLabel={t("yoy.title")}
          />
        </WidgetCard>

        <WidgetCard title={t("trend.title")} className="xl:col-span-4">
          <AreaChart
            labels={DAYS.map((d) => t(`days.${d}`))}
            series={[
              {
                key: "active",
                label: t("trend.active"),
                values: SAMPLE.trend.active,
                area: false,
                color: "var(--chart-1)",
              },
              {
                key: "pause",
                label: t("trend.pause"),
                values: SAMPLE.trend.pause,
                area: false,
                color: "var(--chart-5)",
              },
            ]}
            marker={dayIndex}
            height={170}
            showAxis={false}
            valueFormatter={(v) => `${v}h`}
            ariaLabel={t("trend.title")}
          />
          <PillToggle
            className="mt-3 w-full"
            label={t("trend.day")}
            value={day}
            onChange={setDay}
            options={DAYS.map((d) => ({ value: d, label: t(`days.${d}`) }))}
          />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Fact
              label={t("trend.active")}
              value={`${SAMPLE.trend.active[dayIndex]}h`}
              delta={14}
            />
            <Fact
              label={t("trend.pause")}
              value={`${SAMPLE.trend.pause[dayIndex]}h`}
              delta={21}
              inverse
            />
          </div>
        </WidgetCard>

        <WidgetCard
          title={t("gainers.title")}
          href="#widget-gallery"
          openLabel={open(t("gainers.title"))}
          className="md:col-span-2 xl:col-span-8"
        >
          <div className="grid gap-6 sm:grid-cols-3">
            {SAMPLE.gainers.map((g, i) => {
              const Icon = [Hexagon, FlaskConical, Building2][i];
              return (
                <div key={g.key} className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <IconBadge className="size-8 ring-2">
                      <Icon />
                    </IconBadge>
                    <span className="truncate text-sm font-medium">
                      {t(`gainers.${g.key}`)}
                    </span>
                  </div>
                  <p className="mt-3 text-xl font-semibold tabular-nums">
                    {money(g.value)}
                  </p>
                  <DeltaBadge value={g.delta} caption={t("fromLastMonth")} />
                  <AreaChart
                    className="mt-3"
                    labels={g.points.map((_, n) => String(n + 1))}
                    series={[
                      {
                        key: g.key,
                        label: t(`gainers.${g.key}`),
                        values: g.points,
                        color: g.color,
                      },
                    ]}
                    height={120}
                    showAxis={false}
                    ariaLabel={t(`gainers.${g.key}`)}
                  />
                </div>
              );
            })}
          </div>
        </WidgetCard>

        <WidgetCard title={t("travel.title")} className="xl:col-span-4">
          <MeterList
            items={SAMPLE.travel}
            valueFormatter={(v) => format.number(v, { notation: "compact" })}
            ariaLabel={t("travel.title")}
          />
          <div className="mt-6 border-t border-border/60 pt-4">
            <p className="mb-3 text-xs text-muted-foreground">
              {t("travel.hours")}
            </p>
            <DotMatrixChart
              values={SAMPLE.hours}
              rows={6}
              ariaLabel={t("travel.hours")}
            />
          </div>
        </WidgetCard>

        <WidgetCard
          title={t("sources.title")}
          href="#widget-gallery"
          openLabel={open(t("sources.title"))}
          className="md:col-span-2 xl:col-span-12"
          contentClassName="-mx-5 -mb-5"
        >
          <GlobalTable
            data={[...SAMPLE.sources]}
            columns={sourceColumns}
            totalCount={SAMPLE.sources.length}
            currentPage={1}
            pageSize={SAMPLE.sources.length}
            onPageChange={() => {}}
            onPageSizeChange={() => {}}
            isPaginationEnabled={false}
            showBorder={false}
            compact
            maxHeight=""
          />
        </WidgetCard>
      </div>
    </section>
  );
}

function Chip({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-xl border border-border/70 bg-muted/40 px-2.5 py-1 text-xs text-foreground [&_svg]:size-3.5 [&_svg]:text-muted-foreground dark:bg-white/4">
      {icon}
      {children}
    </span>
  );
}

function Dot({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="size-2 rounded-full" style={{ background: color }} />
      {children}
    </span>
  );
}

function Fact({
  label,
  value,
  delta,
  inverse,
}: {
  label: string;
  value: string;
  delta: number;
  inverse?: boolean;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 flex items-start gap-1 text-2xl font-semibold tracking-tight tabular-nums">
        {value}
        <DeltaBadge value={delta} inverse={inverse} className="mt-1" />
      </p>
    </div>
  );
}

/** Initials stay readable on every tone (WCAG AA contrast). */
const AVATAR_TONES = [
  { background: "var(--primary)", color: "var(--primary-foreground)" },
  { background: "var(--foreground)", color: "var(--background)" },
  { background: "var(--brand-hover)", color: "var(--primary-foreground)" },
];

function AvatarStack({ names, more }: { names: string[]; more: number }) {
  return (
    <span className="flex -space-x-2">
      {names.map((n, i) => (
        <span
          key={n}
          className="inline-flex size-8 items-center justify-center rounded-full border-2 border-card text-[10px] font-semibold"
          style={AVATAR_TONES[i % AVATAR_TONES.length]}
        >
          {n}
        </span>
      ))}
      <span className="inline-flex size-8 items-center justify-center rounded-full border-2 border-card bg-muted text-[10px] font-medium text-muted-foreground">
        +{more}
      </span>
    </span>
  );
}
