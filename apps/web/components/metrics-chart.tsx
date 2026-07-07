"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@groundhog/ui";
import type { BenchmarkResult } from "@groundhog/core";

const runTrend = [
  { label: "Mon", repairs: 4, failures: 3 },
  { label: "Tue", repairs: 6, failures: 2 },
  { label: "Wed", repairs: 9, failures: 2 },
  { label: "Thu", repairs: 12, failures: 1 },
  { label: "Fri", repairs: 14, failures: 1 },
  { label: "Sat", repairs: 15, failures: 1 },
  { label: "Sun", repairs: 18, failures: 1 }
];

export function RepairTrendChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Repair Momentum</CardTitle>
        <CardDescription>Demo traces show recurrence dropping as replay-validated rules activate.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={runTrend}>
              <defs>
                <linearGradient id="repairGradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="5%" stopColor="#46d3c8" stopOpacity={0.55} />
                  <stop offset="95%" stopColor="#46d3c8" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="label" stroke="rgba(255,255,255,0.45)" tickLine={false} axisLine={false} />
              <YAxis stroke="rgba(255,255,255,0.45)" tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  background: "rgba(18,13,10,0.94)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: 8,
                  color: "#fff6df"
                }}
              />
              <Area type="monotone" dataKey="repairs" stroke="#46d3c8" fill="url(#repairGradient)" strokeWidth={2} />
              <Area type="monotone" dataKey="failures" stroke="#f97316" fill="transparent" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function BenchmarkBarChart({ results }: { results: BenchmarkResult[] }) {
  const data = results.map((result) => ({
    variant: result.variant.replaceAll("_", " "),
    success: Math.round(result.taskSuccessRate * 100),
    falseSuccess: Math.round(result.catastrophicFalseSuccessRate * 100),
    precision: Math.round(result.rulePrecision * 100)
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Variant Comparison</CardTitle>
        <CardDescription>Baseline versus governed replay-validated repair.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="variant" stroke="rgba(255,255,255,0.45)" tickLine={false} axisLine={false} />
              <YAxis stroke="rgba(255,255,255,0.45)" tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  background: "rgba(18,13,10,0.94)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: 8,
                  color: "#fff6df"
                }}
              />
              <Bar dataKey="success" name="Task success" fill="#46d3c8" radius={[6, 6, 0, 0]} />
              <Bar dataKey="precision" name="Rule precision" fill="#f6c56f" radius={[6, 6, 0, 0]} />
              <Bar dataKey="falseSuccess" name="False success" fill="#b85f3b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
