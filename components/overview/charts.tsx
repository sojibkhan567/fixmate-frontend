"use client"

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

const AMBER = "#f59e0b"
const axis = {
  tick: { fill: "#78716c", fontSize: 12 },
  axisLine: false,
  tickLine: false,
} as const
const compact = (n: number) =>
  n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : String(n)

type Point = { label: string; value: number }

function ChartTooltip({
  active,
  payload,
  label,
  format,
}: {
  active?: boolean
  payload?: { value: number }[]
  label?: string
  format: (n: number) => string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-amber-200 bg-background px-3 py-2 text-sm shadow-md">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-semibold text-amber-900">{format(payload[0].value)}</p>
    </div>
  )
}

/** Smooth amber area chart (trend over months) */
export function TrendArea({
  data,
  id,
  format = String,
  color = AMBER,
}: {
  data: Point[]
  id: string
  format?: (n: number) => string
  color?: string
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
        >
          <defs>
            <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.35} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#fde68a"
            strokeOpacity={0.7}
          />
          <XAxis dataKey="label" {...axis} />
          <YAxis
            {...axis}
            width={44}
            allowDecimals={false}
            tickFormatter={compact}
          />
          <Tooltip
            content={<ChartTooltip format={format} />}
            cursor={{ stroke: "#fcd34d" }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2.5}
            fill={`url(#fill-${id})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

/** Rounded bar chart (counts per month) */
export function MonthlyBars({
  data,
  format = String,
  color = AMBER,
}: {
  data: Point[]
  format?: (n: number) => string
  color?: string
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#fde68a"
            strokeOpacity={0.7}
          />
          <XAxis dataKey="label" {...axis} />
          <YAxis
            {...axis}
            width={44}
            allowDecimals={false}
            tickFormatter={compact}
          />
          <Tooltip
            content={<ChartTooltip format={format} />}
            cursor={{ fill: "#fef3c7", opacity: 0.6 }}
          />
          <Bar
            dataKey="value"
            fill={color}
            radius={[6, 6, 0, 0]}
            maxBarSize={40}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/** Donut with the total in the middle and a legend underneath */
export function StatusDonut({
  data,
  centerLabel = "total",
}: {
  data: { name: string; value: number; color: string }[]
  centerLabel?: string
}) {
  const total = data.reduce((sum, d) => sum + d.value, 0)

  if (total === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        No data yet
      </div>
    )
  }

  return (
    <div>
      <div className="relative mx-auto h-44 w-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data.filter((d) => d.value > 0)}
              dataKey="value"
              nameKey="name"
              innerRadius={54}
              outerRadius={80}
              paddingAngle={2}
              strokeWidth={0}
            >
              {data
                .filter((d) => d.value > 0)
                .map((d) => (
                  <Cell key={d.name} fill={d.color} />
                ))}
            </Pie>
            <Tooltip
              contentStyle={{
                borderRadius: 8,
                border: "1px solid #fde68a",
                fontSize: 13,
              }}
              formatter={(value, name) => [value ?? 0, name]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold text-amber-950">{total}</span>
          <span className="text-xs text-muted-foreground">{centerLabel}</span>
        </div>
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
        {data.map((d) => (
          <li key={d.name} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <span
                className="size-2.5 rounded-full"
                style={{ background: d.color }}
              />
              {d.name}
            </span>
            <span className="font-medium">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
