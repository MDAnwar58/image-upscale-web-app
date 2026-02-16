import { TrendChart } from '@/components/trend-chart';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchTrendData } from '@/services/deepseek-api';
import { NicheInsight, TrendData } from '@/types/microstock-trends';
import { AlertCircle, Search, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function MicroStockNicheResearch() {
    const [searchTerm, setSearchTerm] = useState('');
    const [trendData, setTrendData] = useState<TrendData[]>([]);
    const [nicheInsights, setNicheInsights] = useState<NicheInsight[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSearch = async () => {
        if (!searchTerm.trim()) return;

        setLoading(true);
        setError(null);

        try {
            // Simulate API call to DeepSeek for trend analysis
            const response = await fetchTrendData(searchTerm);
            setTrendData(response.trendData);
            setNicheInsights(response.nicheInsights);
        } catch (err) {
            setError('Failed to fetch trend data. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Load initial sample data
    useEffect(() => {
        const sampleData: TrendData[] = [
            {
                keyword: 'eco lifestyle',
                demandScore: 85,
                competitionLevel: 'medium',
                trendDirection: 'up',
                searchVolume: 1250,
            },
            {
                keyword: 'remote work',
                demandScore: 92,
                competitionLevel: 'high',
                trendDirection: 'stable',
                searchVolume: 3400,
            },
            {
                keyword: 'ai technology',
                demandScore: 78,
                competitionLevel: 'medium',
                trendDirection: 'up',
                searchVolume: 2100,
            },
            {
                keyword: 'sustainable packaging',
                demandScore: 70,
                competitionLevel: 'low',
                trendDirection: 'up',
                searchVolume: 890,
            },
            {
                keyword: 'minimalist home',
                demandScore: 65,
                competitionLevel: 'medium',
                trendDirection: 'down',
                searchVolume: 1560,
            },
        ];

        const sampleInsights: NicheInsight[] = [
            {
                niche: 'Pet Accessories for Small Animals',
                opportunityScore: 88,
                description:
                    'Growing market for accessories for rabbits, guinea pigs, and other small pets',
            },
            {
                niche: 'Indoor Gardening Tools',
                opportunityScore: 82,
                description:
                    'Specialized equipment for growing herbs and vegetables indoors',
            },
            {
                niche: 'Vintage Tech Gadgets',
                opportunityScore: 76,
                description:
                    'Retro technology items popular with millennials and collectors',
            },
        ];

        setTrendData(sampleData);
        setNicheInsights(sampleInsights);
    }, []);

    const getCompetitionColor = (level: string) => {
        switch (level) {
            case 'low':
                return 'bg-green-100 text-green-800';
            case 'medium':
                return 'bg-yellow-100 text-yellow-800';
            case 'high':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getTrendIcon = (direction: string) => {
        switch (direction) {
            case 'up':
                return <span className="text-green-500">↗</span>;
            case 'down':
                return <span className="text-red-500">↘</span>;
            default:
                return <span className="text-gray-500">→</span>;
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="flex items-center gap-2 text-3xl font-bold">
                    <TrendingUp className="h-8 w-8" />
                    Microstock Research Trends & Niche Insights
                </h1>
                <p className="mt-2 text-muted-foreground">
                    Analyze market trends and discover profitable niches for
                    your microstock business
                </p>
            </div>

            {/* Search Section */}
            <Card className="mb-8">
                <CardContent className="pt-6">
                    <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                        <div className="w-full flex-1">
                            <Label htmlFor="search-term" className="mb-2 block">
                                Enter a niche or keyword to analyze
                            </Label>
                            <div className="flex gap-2">
                                <Input
                                    id="search-term"
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    placeholder="e.g., eco lifestyle, remote work, ai technology..."
                                    className="flex-1"
                                />
                                <Button
                                    onClick={handleSearch}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <Search className="mr-2 h-4 w-4 animate-spin" />
                                            Analyzing...
                                        </>
                                    ) : (
                                        <>
                                            <Search className="mr-2 h-4 w-4" />
                                            Analyze
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {error && (
                <Card className="mb-8 border-red-200 bg-red-50">
                    <CardContent className="flex items-center gap-2 p-4 text-red-700">
                        <AlertCircle className="h-5 w-5" />
                        {error}
                    </CardContent>
                </Card>
            )}

            {/* Trend Analysis Chart */}
            <Card className="mb-8">
                <CardHeader>
                    <CardTitle>Trend Analysis</CardTitle>
                    <CardDescription>
                        Keyword demand and competition analysis
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="space-y-4">
                            <Skeleton className="h-64 w-full" />
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                {[1, 2, 3].map((item) => (
                                    <Skeleton key={item} className="h-32" />
                                ))}
                            </div>
                        </div>
                    ) : (
                        <>
                            <TrendChart data={trendData} />
                            <div className="mt-6 overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                                                Keyword
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                                                Demand Score
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                                                Competition
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                                                Trend
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                                                Search Volume
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {trendData.map((item, index) => (
                                            <tr key={index}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {item.keyword}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {item.demandScore}%
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <Badge
                                                        className={`${getCompetitionColor(item.competitionLevel)}`}
                                                    >
                                                        {item.competitionLevel
                                                            .charAt(0)
                                                            .toUpperCase() +
                                                            item.competitionLevel.slice(
                                                                1,
                                                            )}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-500">
                                                    {getTrendIcon(
                                                        item.trendDirection,
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-500">
                                                    {item.searchVolume.toLocaleString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Niche Insights */}
            <Card>
                <CardHeader>
                    <CardTitle>Niche Opportunities</CardTitle>
                    <CardDescription>
                        Potential untapped markets with high opportunity scores
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {nicheInsights.map((insight, index) => (
                            <div
                                key={index}
                                className="rounded-lg border p-4 transition-shadow hover:shadow-md"
                            >
                                <div className="mb-2 flex items-start justify-between">
                                    <h3 className="text-lg font-semibold">
                                        {insight.niche}
                                    </h3>
                                    <Badge
                                        variant="secondary"
                                        className="bg-blue-100 text-blue-800"
                                    >
                                        {insight.opportunityScore}% opportunity
                                    </Badge>
                                </div>
                                <p className="text-sm text-gray-600">
                                    {insight.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
