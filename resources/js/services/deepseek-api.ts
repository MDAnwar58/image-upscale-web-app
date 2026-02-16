// Mock API service for DeepSeek integration
// In a real implementation, this would connect to the actual DeepSeek API

interface TrendData {
    keyword: string;
    demandScore: number;
    competitionLevel: 'low' | 'medium' | 'high';
    trendDirection: 'up' | 'down' | 'stable';
    searchVolume: number;
}

interface NicheInsight {
    niche: string;
    opportunityScore: number;
    description: string;
}

interface TrendApiResponse {
    trendData: TrendData[];
    nicheInsights: NicheInsight[];
}

// Mock data generator for demonstration
const generateMockTrendData = (searchTerm: string): TrendApiResponse => {
    const keywords = [
        `${searchTerm} essentials`,
        `${searchTerm} tools`,
        `${searchTerm} lifestyle`,
        `${searchTerm} trends`,
        `${searchTerm} design`,
        `${searchTerm} technology`,
        `${searchTerm} concepts`,
        `${searchTerm} innovations`,
    ];

    const trendData: TrendData[] = keywords.map((keyword, index) => ({
        keyword,
        demandScore: Math.floor(Math.random() * 40) + 60, // Random score between 60-100
        competitionLevel: ['low', 'medium', 'high'][
            Math.floor(Math.random() * 3)
        ] as 'low' | 'medium' | 'high',
        trendDirection: ['up', 'down', 'stable'][
            Math.floor(Math.random() * 3)
        ] as 'up' | 'down' | 'stable',
        searchVolume: Math.floor(Math.random() * 5000) + 500, // Random volume between 500-5500
    }));

    const nicheInsights: NicheInsight[] = [
        {
            niche: `${searchTerm} accessories`,
            opportunityScore: Math.floor(Math.random() * 20) + 80,
            description: `Specialized ${searchTerm} accessories with growing market demand`,
        },
        {
            niche: `${searchTerm} for beginners`,
            opportunityScore: Math.floor(Math.random() * 20) + 75,
            description: `Educational ${searchTerm} content for newcomers to the space`,
        },
        {
            niche: `Eco-friendly ${searchTerm}`,
            opportunityScore: Math.floor(Math.random() * 20) + 85,
            description: `Sustainable ${searchTerm} products appealing to environmentally conscious consumers`,
        },
    ];

    return {
        trendData,
        nicheInsights,
    };
};

/**
 * Fetch trend data using DeepSeek API
 * @param searchTerm - The keyword or niche to analyze
 * @returns Promise containing trend data and niche insights
 */
export const fetchTrendData = async (
    searchTerm: string,
): Promise<TrendApiResponse> => {
    try {
        // Make the API call to our Laravel backend
        const response = await fetch('/api/deepseek/microstock-trends', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-TOKEN':
                    document
                        .querySelector('meta[name="csrf-token"]')
                        ?.getAttribute('content') || '',
            },
            body: JSON.stringify({
                query: searchTerm,
                type: 'trend_analysis',
            }),
        });

        if (!response.ok) {
            // If API call fails, return mock data as fallback
            console.error('API request failed:', response.status);
            return generateMockTrendData(searchTerm);
        }

        const data = await response.json();

        // Transform the API response to match our expected format
        if (data.success && data.data) {
            return {
                trendData: data.data.trend_data || [],
                nicheInsights: data.data.niche_insights || [],
            };
        } else {
            // If API call fails, return mock data as fallback
            return generateMockTrendData(searchTerm);
        }
    } catch (error) {
        console.error('Error fetching trend data:', error);
        // Return mock data as fallback
        return generateMockTrendData(searchTerm);
    }
};

/**
 * Analyze a specific niche using DeepSeek
 * @param niche - The specific niche to analyze
 * @returns Promise containing niche analysis
 */
export const analyzeNiche = async (niche: string) => {
    try {
        // Make the API call to our Laravel backend
        const response = await fetch('/api/deepseek/microstock-trends', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-TOKEN':
                    document
                        .querySelector('meta[name="csrf-token"]')
                        ?.getAttribute('content') || '',
            },
            body: JSON.stringify({
                query: niche,
                type: 'niche_analysis',
            }),
        });

        if (!response.ok) {
            // If API call fails, return mock data as fallback
            console.error('API request failed:', response.status);
            throw new Error('API request failed');
        }

        const data = await response.json();

        // Transform the API response to match our expected format
        if (data.success && data.data) {
            return (
                data.data.analysis || {
                    niche,
                    marketSize: Math.floor(Math.random() * 100000) + 10000,
                    growthRate: (Math.random() * 20 - 5).toFixed(1), // Growth rate between -5% and 15%
                    competition: ['low', 'medium', 'high'][
                        Math.floor(Math.random() * 3)
                    ],
                    opportunityScore: Math.floor(Math.random() * 30) + 70,
                    suggestedKeywords: [
                        `${niche} trends`,
                        `${niche} essentials`,
                        `${niche} guide`,
                        `${niche} tools`,
                        `${niche} concepts`,
                    ],
                    contentGaps: [
                        `Underrepresented aspect of ${niche}: beginner guides`,
                        `Missing content in ${niche}: seasonal variations`,
                        `Untapped angle in ${niche}: sustainability`,
                    ],
                }
            );
        } else {
            // If API call fails, return mock data as fallback
            throw new Error('Invalid API response');
        }
    } catch (error) {
        console.error('Error analyzing niche:', error);
        // Return mock data as fallback
        return {
            niche,
            marketSize: Math.floor(Math.random() * 100000) + 10000,
            growthRate: (Math.random() * 20 - 5).toFixed(1), // Growth rate between -5% and 15%
            competition: ['low', 'medium', 'high'][
                Math.floor(Math.random() * 3)
            ],
            opportunityScore: Math.floor(Math.random() * 30) + 70,
            suggestedKeywords: [
                `${niche} trends`,
                `${niche} essentials`,
                `${niche} guide`,
                `${niche} tools`,
                `${niche} concepts`,
            ],
            contentGaps: [
                `Underrepresented aspect of ${niche}: beginner guides`,
                `Missing content in ${niche}: seasonal variations`,
                `Untapped angle in ${niche}: sustainability`,
            ],
        };
    }
};
