export const CHART_TYPES = ['area', 'bar', 'line', 'pie', 'radar', 'radial', 'tooltip'] as const
export type ChartType = (typeof CHART_TYPES)[number]
