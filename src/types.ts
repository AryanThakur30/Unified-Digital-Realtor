/**
 * Types representing the Unified Digital Realtor AI application state and response structures.
 */

export interface LatLng {
  lat: number;
  lng: number;
}

export interface MapLayer {
  id: string;
  name: string;
  type: 'heatmap' | 'choropleth' | 'point_cluster' | 'polygon';
  data: any; // GeoJSON FeatureCollection
  colorScale: string[];
  valueField: string;
  thresholds: number[];
  tooltipTemplate: string;
  legend: {
    title: string;
    labels: string[];
    colors: string[];
  };
}

export interface NeighborhoodProfile {
  name: string;
  medianPrice: string;
  priceChange1Y: string;
  priceChange5Y: string;
  avgDaysOnMarket: number;
  inventoryLevel: string;
  rentalYield: string;
  typicalBuyer: string;
  idealLifestyleMatches: string[];
}

export interface ComparableSale {
  name: string;
  distance: string;
  saleDate: string;
  salePrice: string;
  adjustments: string;
  netSuggestedPrice: string;
}

export interface MarketAnalysisReport {
  neighborhoodProfiles: NeighborhoodProfile[];
  citySummary: {
    trends: string;
    hottest: string;
    cooling: string;
    strategy: string;
    riskFactors: string;
  };
  comps: ComparableSale[];
  dataSources: string[];
  timestamp: string;
  confidenceScore: number;
  confidenceReason?: string;
}

export interface CommuteModeInfo {
  mode: 'drive' | 'transit' | 'bike' | 'walk';
  distance_meters: number;
  duration_seconds: number;
  departureWindow: string;
  keySteps: string[];
  reliabilityScore: number;
  congestionNotes: string;
}

export interface PairedMatch {
  id: string;
  homeCandidate: {
    id: string;
    name: string;
    coordinates: LatLng;
    neighborhood: string;
    priceEstimate: string;
    features: string[];
    imageUrl?: string;
    beds: number;
    baths: number;
    sqft: number;
  };
  officeLocation: {
    name: string;
    address: string;
    coordinates: LatLng;
  };
  commutes: CommuteModeInfo[];
  aggregatedScore: number; // 0-100
  rationale: string;
}

export interface StagingTip {
  room: string;
  issueDetected?: string;
  tip: string;
}

export interface PhotoCaption {
  filename: string;
  detectedRoom: string;
  caption: string;
  issuesDetected: string[];
  stagingTips: string[];
}

export interface PropertyListing {
  listingId: string;
  title: string;
  shortDescription: {
    market: string;
    lifestyle: string;
    luxury: string;
  };
  longDescription: {
    market: string;
    lifestyle: string;
    luxury: string;
  };
  highlights: string[];
  specs: {
    priceSuggested: string;
    currency: string;
    confidenceScore: number;
    bedrooms: number;
    bathrooms: number;
    sqft: number;
    lotSize: string;
    yearBuilt: number;
    heatingCooling: string;
    parking: string;
    energyCert: string;
  };
  photoCaptions: PhotoCaption[];
  voiceNotesTranscript: string;
  extractedFacts: string[];
  tags: string[];
  suggestedPriceRationale: string;
  requiredVerificationChecklist: string[];
  privacyFlags: {
    hasPII: boolean;
    piiDetails?: string;
  };
  publishingRecommendations: {
    bestTimes: string;
    platforms: string[];
    syndicationSnippet: string;
  };
}

export interface SearchPreset {
  id: string;
  label: string;
  city: string;
  budget: string;
  workplace: string;
  lifestyle: string;
  polygon: LatLng[];
}

export interface RealtorResponse {
  mapLayers: MapLayer[];
  marketReport: MarketAnalysisReport;
  pairedMatches: PairedMatch[];
  propertyListing: PropertyListing;
  confidenceScore: number;
}
