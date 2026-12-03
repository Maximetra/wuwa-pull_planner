"use client";

import { useEffect, useRef } from "react";
import * as echarts from "echarts/core";
import { LineChart } from "echarts/charts";
import { GridComponent, MarkPointComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

echarts.use([LineChart, GridComponent, MarkPointComponent, TooltipComponent, CanvasRenderer]);

export interface ChartMarker {
  t: number;
  value: number;
  image: string | null;
  label: string;
}

const formatNumber = (n: number) => n.toLocaleString("fr-FR");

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
            const first = (Array.isArray(params) ? params[0] : params) as { value: [number, number] };
            const [t, value] = first.value;
            const date = new Date(t).toLocaleString("fr-FR", {
              timeZone: "Europe/Paris",
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            });
            return `${date}<br/>${formatNumber(Math.round(value))} Astrite ≈ ${Math.floor(value / 160)} tirages`;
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
          min: 0,
          name: "Astrite équivalent",
          nameTextStyle: { color: "#aaa", align: "left" },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.08)" } },
          axisLabel: { color: "#aaa", formatter: (v: number) => formatNumber(v) },
        },
        series: [
          {
            type: "line",
            showSymbol: false,
            data: points.map((p) => [p.t, p.value]),
            lineStyle: { color: "#4ade80", width: 2 },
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
          },
        ],
      },
      true,
    );
  }, [points, markers]);

  return <div ref={containerRef} className="h-72 w-full md:h-96" />;
}
