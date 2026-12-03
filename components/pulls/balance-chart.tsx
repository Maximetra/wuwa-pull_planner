"use client";

import { useEffect, useRef } from "react";
import * as echarts from "echarts/core";
import { LineChart } from "echarts/charts";
import { GridComponent, MarkLineComponent, MarkPointComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

echarts.use([LineChart, GridComponent, MarkLineComponent, MarkPointComponent, TooltipComponent, CanvasRenderer]);

export interface ChartMarker {
  t: number;
  value: number;
  image: string | null;
  label: string;
}

const formatNumber = (n: number) => n.toLocaleString("fr-FR");

export function withZeroCrossings(points: { t: number; value: number }[]) {
  const out: { t: number; value: number }[] = [];
  points.forEach((p, i) => {
    const prev = points[i - 1];
    if (prev && prev.value * p.value < 0) {
      const ratio = prev.value / (prev.value - p.value);
      out.push({ t: prev.t + ratio * (p.t - prev.t), value: 0 });
    }
    out.push(p);
  });
  return out;
}

/** Courbe unique des ressources en Astrite équivalent, avec les tirages prévus en repères. */
export function BalanceChart({
  points,
  markers,
}: {
  points: { t: number; value: number }[];
  markers: ChartMarker[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const chart = echarts.init(container);
    chartRef.current = chart;
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(container);
    return () => {
      observer.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    const crossed = withZeroCrossings(points);
    const positive = crossed.map((p) => [p.t, Math.max(0, p.value)]);
    const negative = crossed.map((p) => [p.t, Math.min(0, p.value)]);

    chartRef.current?.setOption(
      {
        backgroundColor: "transparent",
        grid: { left: 64, right: 28, top: 44, bottom: 32 },
        tooltip: {
          trigger: "axis",
          backgroundColor: "#111",
          borderColor: "#444",
          textStyle: { color: "#fff" },
          formatter: (params: unknown) => {
            const list = (Array.isArray(params) ? params : [params]) as { value: [number, number] }[];
            const t = list[0].value[0];
            // une des deux séries vaut toujours 0 : la somme donne la vraie valeur
            const value = list.reduce((sum, item) => sum + item.value[1], 0);
            const date = new Date(t).toLocaleString("fr-FR", {
              timeZone: "Europe/Paris",
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            });
            return value < 0
              ? `${date}<br/><span style="color:#f87171">Manque ${formatNumber(Math.round(-value))} Astrite ≈ ${Math.ceil(-value / 160)} tirages</span>`
              : `${date}<br/>${formatNumber(Math.round(value))} Astrite ≈ ${Math.floor(value / 160)} tirages`;
          },
        },
        xAxis: {
          type: "time",
          axisLine: { lineStyle: { color: "#555" } },
          splitLine: { show: false },
          axisLabel: {
            color: "#aaa",
            formatter: (value: number | string) =>
              new Date(value).toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "short",
                timeZone: "Europe/Paris",
              }),
          },
        },
        yAxis: {
          type: "value",
          name: "Astrite équivalent",
          nameTextStyle: { color: "#aaa", align: "left" },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.08)" } },
          axisLabel: { color: "#aaa", formatter: (v: number) => formatNumber(v) },
        },
        series: [
          {
            name: "Disponible",
            type: "line",
            showSymbol: false,
            data: positive,
            lineStyle: { color: "#4ade80", width: 2 },
            itemStyle: { color: "#4ade80" },
            areaStyle: { color: "rgba(74,222,128,0.15)" },
            markPoint: {
              animation: false,
              data: markers.map((m) => ({
                name: m.label,
                coord: [m.t, m.value],
                symbol: m.image ? `image://${m.image}` : "circle",
                symbolSize: 36,
                itemStyle: { color: "#555" },
                label: { show: !m.image, formatter: "?", color: "#fff" },
              })),
            },
            markLine: {
              silent: true,
              symbol: "none",
              label: { show: false },
              lineStyle: { color: "#888", type: "dashed" },
              data: [{ yAxis: 0 }],
            },
          },
          {
            name: "Manque",
            type: "line",
            showSymbol: false,
            data: negative,
            lineStyle: { color: "#ef4444", width: 2 },
            itemStyle: { color: "#ef4444" },
            areaStyle: { color: "rgba(239,68,68,0.25)" },
          },
        ],
      },
      true,
    );
  }, [points, markers]);

  return <div ref={containerRef} className="h-72 w-full md:h-96" />;
}
