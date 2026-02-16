import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    Line,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

interface TrendData {
    keyword: string;
    demandScore: number;
    competitionLevel: 'low' | 'medium' | 'high';
    trendDirection: 'up' | 'down' | 'stable';
    searchVolume: number;
}

interface TrendChartProps {
    data: TrendData[];
}

export const TrendChart = ({ data }: TrendChartProps) => {
    // Prepare data for the chart - normalize competition level to numeric value
    const chartData = data.map((item) => ({
        keyword: item.keyword,
        demand: item.demandScore,
        searchVolume: item.searchVolume,
        competition:
            item.competitionLevel === 'low'
                ? 30
                : item.competitionLevel === 'medium'
                  ? 60
                  : 90,
    }));

    return (
        <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={chartData}
                    margin={{
                        top: 5,
                        right: 30,
                        left: 20,
                        bottom: 50,
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                        dataKey="keyword"
                        angle={-45}
                        textAnchor="end"
                        height={60}
                    />
                    <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                    <YAxis
                        yAxisId="right"
                        orientation="right"
                        stroke="#82ca9d"
                    />
                    <Tooltip />

                    <Legend />
                    <Bar
                        yAxisId="left"
                        dataKey="demand"
                        name="Demand Score"
                        fill="#8884d8"
                    />
                    <Bar
                        yAxisId="right"
                        dataKey="searchVolume"
                        name="Search Volume"
                        fill="#82ca9d"
                    />
                    <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="competition"
                        name="Competition Level"
                        stroke="#ff7300"
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};
