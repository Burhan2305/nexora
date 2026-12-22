"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { motionAllowed, useClient } from "@/lib/motion";
import type { Month, Week } from "@/lib/types";
import { compact, pkr } from "@/lib/utils";

const axis = { tickLine: false, axisLine: false, tick: { fill: "#6b6073", fontSize: 12 } } as const;
const tip = { contentStyle: { borderRadius: 8, border: "1px solid #ebe4ec", fontSize: 13, color: "#231a2b" }, cursor: { fill: "rgb(194 65 12 / 0.06)" } } as const;
const legend = { iconType: "circle", iconSize: 8, wrapperStyle: { fontSize: 12 } } as const;

/** Charts measure the browser, so they render after mount inside a fixed-height box (no layout jump). */
function Frame({ height, label, children }: { height: number; label: string; children: React.ReactElement }) {
  const client = useClient();
  return (
    <div role="img" aria-label={label} style={{ height }} className="min-w-0 overflow-hidden">
      {client ? <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 300, height }}>{children}</ResponsiveContainer> : <div className="h-full animate-pulse rounded bg-ink/5" />}
    </div>
  );
}
const animate = () => motionAllowed();

export function RevenueChart({ data, height = 260 }: { data: Month[]; height?: number }) {
  return (
    <Frame height={height} label="Monthly revenue and expenses, demo data">
      <AreaChart data={data} margin={{ left: 0, right: 6, top: 6 }}>
        <defs>
          <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#c2410c" stopOpacity={0.22} /><stop offset="100%" stopColor="#c2410c" stopOpacity={0} /></linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#efe9ef" />
        <XAxis dataKey="month" {...axis} minTickGap={18} />
        <YAxis {...axis} width={44} tickFormatter={compact} />
        <Tooltip {...tip} formatter={(v) => pkr(Number(v))} />
        <Legend {...legend} />
        <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#c2410c" strokeWidth={2} fill="url(#rev)" isAnimationActive={animate()} />
        <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#8b3fa0" strokeWidth={1.5} strokeDasharray="4 4" fill="none" isAnimationActive={animate()} />
      </AreaChart>
    </Frame>
  );
}

export function TaskChart({ data, height = 260 }: { data: Week[]; height?: number }) {
  return (
    <Frame height={height} label="Tasks created and completed per week, demo data">
      <BarChart data={data} barGap={2}>
        <CartesianGrid vertical={false} stroke="#efe9ef" />
        <XAxis dataKey="week" {...axis} minTickGap={8} />
        <YAxis {...axis} width={28} allowDecimals={false} />
        <Tooltip {...tip} />
        <Legend {...legend} />
        <Bar dataKey="created" name="Created" fill="#f4cbb2" radius={[3, 3, 0, 0]} isAnimationActive={animate()} />
        <Bar dataKey="completed" name="Completed" fill="#c2410c" radius={[3, 3, 0, 0]} isAnimationActive={animate()} />
      </BarChart>
    </Frame>
  );
}

export function GrowthChart({ data, height = 240 }: { data: { month: string; clients: number }[]; height?: number }) {
  return (
    <Frame height={height} label="Total clients by month, demo data">
      <LineChart data={data} margin={{ right: 6, top: 6 }}>
        <CartesianGrid vertical={false} stroke="#efe9ef" />
        <XAxis dataKey="month" {...axis} minTickGap={18} />
        <YAxis {...axis} width={28} allowDecimals={false} />
        <Tooltip {...tip} />
        <Line type="stepAfter" dataKey="clients" name="Clients" stroke="#8b3fa0" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} isAnimationActive={animate()} />
      </LineChart>
    </Frame>
  );
}

export function ProductivityChart({ data, height = 260 }: { data: { name: string; done: number; open: number }[]; height?: number }) {
  return (
    <Frame height={height} label="Completed and open tasks per team member, demo data">
      <BarChart data={data} layout="vertical" margin={{ right: 8 }}>
        <CartesianGrid horizontal={false} stroke="#efe9ef" />
        <XAxis type="number" {...axis} allowDecimals={false} />
        <YAxis type="category" dataKey="name" {...axis} width={64} />
        <Tooltip {...tip} />
        <Legend {...legend} />
        <Bar dataKey="done" name="Completed" stackId="a" fill="#c2410c" isAnimationActive={animate()} />
        <Bar dataKey="open" name="Open" stackId="a" fill="#f4cbb2" radius={[0, 3, 3, 0]} isAnimationActive={animate()} />
      </BarChart>
    </Frame>
  );
}

export const statusColors = ["#8b3fa0", "#c2410c", "#e0b100", "#177a55"];
export function StatusDonut({ data, height = 220 }: { data: { name: string; value: number }[]; height?: number }) {
  return (
    <Frame height={height} label="Projects by status, demo data">
      <PieChart>
        <Tooltip {...tip} />
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="90%" paddingAngle={2} isAnimationActive={animate()}>
          {data.map((d, i) => <Cell key={d.name} fill={statusColors[i]} />)}
        </Pie>
      </PieChart>
    </Frame>
  );
}
