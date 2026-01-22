
export interface CampaignData {
  campaign: string;
  spend: number;
  revenue: number;
  sales: number;
  clicks: number;
  impressions: number;
  retailer: string;
  [key: string]: any;
}

export interface KPIStats {
  ctr: number;
  cpc: number;
  cpm: number;
  cvr: number;
  cpa: number;
  roas: number;
  aov: number;
  rpc: number;
  rpv: number;
  profit: number;
  margin: number;
  perfIndex: number;
  growthIndex: number;
  effIndex: number;
}

export interface AppState {
  data: CampaignData[];
  headers: string[];
  stats: KPIStats;
  retailerName: string;
  isLoading: boolean;
  insights: string;
}
