import ReactECharts from "echarts-for-react";
import type { KLineData } from "../types";

export interface MarkLine {
  value: number;
  name: string;
  color: string;
  type?: "solid" | "dashed" | "dotted";
}

export interface TradeMarker {
  date: string;
  price: number;
  direction: "buy" | "sell";
}

interface KLineChartProps {
  data: KLineData[];
  markLines?: MarkLine[];
  markers?: TradeMarker[];
  height?: number;
}

export default function KLineChart({
  data,
  markLines = [],
  markers = [],
  height = 400,
}: KLineChartProps) {
  const dates = data.map((k) => k.date);
  const ohlc = data.map((k) => [k.open, k.close, k.low, k.high]);
  const volumes = data.map((k) => k.volume);

  const markPoints = markers.map((m) => ({
    coord: [m.date, m.price],
    value: m.direction === "buy" ? "B" : "S",
    itemStyle: {
      color: m.direction === "buy" ? "#f6465d" : "#0ecb81",
    },
  }));

  const option = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "cross",
        crossStyle: {
          color: "#f0b90b",
          width: 1,
          type: "dashed",
        },
        lineStyle: {
          color: "rgba(240, 185, 11, 0.5)",
          width: 1,
          type: "dashed",
        },
      },
      backgroundColor: "rgba(30, 35, 41, 0.95)",
      borderColor: "#2b3139",
      borderRadius: 8,
      padding: [12, 16],
      textStyle: {
        color: "#eaecef",
        fontSize: 12,
      },
    },
    grid: [
      { left: "8%", right: "8%", top: "8%", height: "52%" },
      { left: "8%", right: "8%", top: "68%", height: "18%" },
    ],
    xAxis: [
      {
        type: "category",
        data: dates,
        axisLine: { lineStyle: { color: "#2b3139" } },
        axisLabel: { color: "#848e9c", fontSize: 11 },
        axisTick: { show: false },
        gridIndex: 0,
      },
      {
        type: "category",
        data: dates,
        axisLine: { lineStyle: { color: "#2b3139" } },
        axisLabel: { show: false },
        axisTick: { show: false },
        gridIndex: 1,
      },
    ],
    yAxis: [
      {
        type: "value",
        scale: true,
        axisLine: { show: false },
        axisLabel: { color: "#848e9c", fontSize: 11 },
        splitLine: { lineStyle: { color: "rgba(43, 49, 57, 0.5)", type: "dashed" } },
        gridIndex: 0,
      },
      {
        type: "value",
        scale: true,
        axisLine: { show: false },
        axisLabel: { show: false },
        splitLine: { show: false },
        gridIndex: 1,
      },
    ],
    series: [
      {
        name: "K线",
        type: "candlestick",
        data: ohlc,
        xAxisIndex: 0,
        yAxisIndex: 0,
        itemStyle: {
          color: "#f6465d",
          color0: "#0ecb81",
          borderColor: "#f6465d",
          borderColor0: "#0ecb81",
        },
        markPoint: markers.length > 0 ? {
          data: markPoints,
          symbol: "pin",
          symbolSize: 40,
          label: {
            color: "#fff",
            fontWeight: "bold",
            fontSize: 10,
          },
        } : undefined,
        markLine: markLines.length > 0 ? {
          symbol: "none",
          data: markLines.map((l) => ({
            yAxis: l.value,
            name: l.name,
            lineStyle: {
              color: l.color,
              type: l.type || "dashed",
              width: 1,
            },
            label: {
              formatter: l.name,
              color: l.color,
              fontSize: 10,
              position: "insideEndTop",
            },
          })),
        } : undefined,
      },
      {
        name: "成交量",
        type: "bar",
        data: volumes,
        xAxisIndex: 1,
        yAxisIndex: 1,
        itemStyle: {
          color: (params: { dataIndex: number }) => {
            const k = data[params.dataIndex];
            return k.close >= k.open ? "rgba(246, 70, 93, 0.6)" : "rgba(14, 203, 129, 0.6)";
          },
        },
      },
    ],
    dataZoom: [
      {
        type: "inside",
        xAxisIndex: [0, 1],
        start: 60,
        end: 100,
      },
    ],
  };

  return (
    <ReactECharts
      option={option}
      style={{ height }}
      opts={{ renderer: "canvas" }}
    />
  );
}
