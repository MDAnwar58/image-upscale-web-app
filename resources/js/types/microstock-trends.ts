export interface TrendData {
    keyword: string;
    demandScore: number;
    competitionLevel: 'low' | 'medium' | 'high';
    trendDirection: 'up' | 'down' | 'stable';
    searchVolume: number;
}

export interface NicheInsight {
    niche: string;
    opportunityScore: number;
    description: string;
}

export interface TrendApiResponse {
    trendData: TrendData[];
    nicheInsights: NicheInsight[];
}

export interface NicheAnalysis {
    niche: string;
    marketSize: number;
    growthRate: string; // percentage as string
    competition: 'low' | 'medium' | 'high';
    opportunityScore: number;
    suggestedKeywords: string[];
    contentGaps: string[];
}
