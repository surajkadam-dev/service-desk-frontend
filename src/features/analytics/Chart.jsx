import {
  Bar,
  BarChart,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { number } from './format'
const colours = ['#00695c', '#b45309']
export default function Chart({ rows, series, trend }) {
  const Plot = trend ? LineChart : BarChart
  const Mark = trend ? Line : Bar
  return (
    <div className="h-72 min-w-0">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <Plot data={rows} margin={{ top: 12, right: 18, bottom: 4, left: 0 }}>
          <CartesianGrid vertical={false} stroke="#d5dfde" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 12 }}
            minTickGap={18}
            tickFormatter={(value) => (value.length > 18 ? value.slice(0, 16) + '…' : value)}
          />
          <YAxis
            allowDecimals={false}
            tickFormatter={number}
            width={62}
            tick={{ fontSize: 12 }}
          />
          <Tooltip formatter={number} />
          <Legend />
          {Object.entries(series).map(([key, name], index) => (
            <Mark
              key={key}
              dataKey={key}
              name={name}
              stroke={colours[index]}
              fill={colours[index]}
              isAnimationActive={false}
              {...(trend
                ? {
                    strokeWidth: 2,
                    dot: rows.length < 16 || rows.some((item) => item.minutes === null),
                  }
                : { maxBarSize: 52, radius: [3, 3, 0, 0] })}
            />
          ))}
        </Plot>
      </ResponsiveContainer>
    </div>
  )
}
