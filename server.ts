import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = 3000;

// Initialize GoogleGenAI client if api key is provided
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

// ==========================================
// PRESET SEATTLE TECH LOOP DATASET
// ==========================================
const seattlePolygon = [
  { lat: 47.625, lng: -122.35 },
  { lat: 47.625, lng: -122.32 },
  { lat: 47.595, lng: -122.32 },
  { lat: 47.595, lng: -122.35 },
];

const seattleResponse = {
  confidenceScore: 92,
  mapLayers: [
    {
      id: "median_price",
      name: "Median Sale Price ($/sqft)",
      type: "choropleth",
      valueField: "price_per_sqft",
      thresholds: [500, 750, 1000, 1250],
      colorScale: ["#fef0d9", "#fdcc8a", "#fc8d59", "#e34a33", "#b30000"],
      tooltipTemplate: "<strong>{name}</strong><br/>Median Price: ${price_per_sqft}/sqft<br/>1Y Growth: {growth_1y}%",
      legend: {
        title: "Median Price per Sqft",
        labels: ["<$500", "$500 - $750", "$750 - $1,000", "$1,000 - $1,250", ">$1,250"],
        colors: ["#fef0d9", "#fdcc8a", "#fc8d59", "#e34a33", "#b30000"],
      },
      data: {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: { name: "South Lake Union", price_per_sqft: 1100, growth_1y: 6.8 },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-122.345, 47.628],
                  [-122.33, 47.628],
                  [-122.33, 47.615],
                  [-122.345, 47.615],
                  [-122.345, 47.628],
                ],
              ],
            },
          },
          {
            type: "Feature",
            properties: { name: "Capitol Hill", price_per_sqft: 950, growth_1y: 4.2 },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-122.33, 47.625],
                  [-122.31, 47.625],
                  [-122.31, 47.61],
                  [-122.33, 47.61],
                  [-122.33, 47.625],
                ],
              ],
            },
          },
          {
            type: "Feature",
            properties: { name: "Queen Anne", price_per_sqft: 1050, growth_1y: 5.1 },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-122.37, 47.635],
                  [-122.35, 47.635],
                  [-122.35, 47.62],
                  [-122.37, 47.62],
                  [-122.37, 47.635],
                ],
              ],
            },
          },
        ],
      },
    },
    {
      id: "walkability",
      name: "Walkability & Parks Score",
      type: "choropleth",
      valueField: "walk_score",
      thresholds: [50, 70, 85, 95],
      colorScale: ["#edf8e9", "#bae4b3", "#74c476", "#31a354", "#006d2c"],
      tooltipTemplate: "<strong>{name}</strong><br/>Walk Score: {walk_score}/100<br/>Primary Vibe: {vibe}",
      legend: {
        title: "Walk Score Category",
        labels: ["Car-Dependent (<50)", "Somewhat Walkable (50-70)", "Very Walkable (70-85)", "Most Walkable (85-95)", "Walker's Paradise (>95)"],
        colors: ["#edf8e9", "#bae4b3", "#74c476", "#31a354", "#006d2c"],
      },
      data: {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: { name: "South Lake Union", walk_score: 92, vibe: "Urban Tech & Highrises" },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-122.345, 47.628],
                  [-122.33, 47.628],
                  [-122.33, 47.615],
                  [-122.345, 47.615],
                  [-122.345, 47.628],
                ],
              ],
            },
          },
          {
            type: "Feature",
            properties: { name: "Capitol Hill", walk_score: 96, vibe: "Trendy Bars & Green Parks" },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-122.33, 47.625],
                  [-122.31, 47.625],
                  [-122.31, 47.61],
                  [-122.33, 47.61],
                  [-122.33, 47.625],
                ],
              ],
            },
          },
          {
            type: "Feature",
            properties: { name: "Queen Anne", walk_score: 84, vibe: "Quiet Hills & Scenic Overlooks" },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-122.37, 47.635],
                  [-122.35, 47.635],
                  [-122.35, 47.62],
                  [-122.37, 47.62],
                  [-122.37, 47.635],
                ],
              ],
            },
          },
        ],
      },
    },
  ],
  marketReport: {
    neighborhoodProfiles: [
      {
        name: "South Lake Union",
        medianPrice: "$895,000",
        priceChange1Y: "+6.8%",
        priceChange5Y: "+38.4%",
        avgDaysOnMarket: 18,
        inventoryLevel: "Low (1.1 months)",
        rentalYield: "4.8%",
        typicalBuyer: "Tech Professionals & Corporate Renters",
        idealLifestyleMatches: ["Waterfront paths", "Coffee shops", "Short commutes", "Electric transport"],
      },
      {
        name: "Capitol Hill",
        medianPrice: "$920,000",
        priceChange1Y: "+4.2%",
        priceChange5Y: "+26.1%",
        avgDaysOnMarket: 22,
        inventoryLevel: "Balanced (1.8 months)",
        rentalYield: "4.1%",
        typicalBuyer: "Young Creatives & Lifestyle-first Walkers",
        idealLifestyleMatches: ["Nightlife", "Indie shops", "Transit access", "Parks"],
      },
      {
        name: "Queen Anne",
        medianPrice: "$1,150,000",
        priceChange1Y: "+5.1%",
        priceChange5Y: "+31.2%",
        avgDaysOnMarket: 25,
        inventoryLevel: "Very Low (0.9 months)",
        rentalYield: "3.7%",
        typicalBuyer: "Established Families & Executive Buyers",
        idealLifestyleMatches: ["Historic views", "Top schools", "Quiet streets", "Parks"],
      },
    ],
    citySummary: {
      trends: "Seattle's urban core is seeing strong rebound demand driven by mandatory return-to-office (RTO) policies from major employers. Condominiums under $800k are moving rapidly.",
      hottest: "South Lake Union and Fremont due to extreme proximity to major tech campuses.",
      cooling: "Some outer residential areas relying heavily on fully remote work that has since transitioned to hybrid.",
      strategy: "Leverage standard supply density spikes. If hybrid, buy in micro-pockets that allow bike commuting or direct light rail routes to avoid high downtown parking fees.",
      riskFactors: "Interest rate sensitivity, inventory locks, and municipal transit tax adjustments slated for early next year.",
    },
    comps: [
      {
        name: "820 Westlake Ave N #402",
        distance: "0.2 mi",
        saleDate: "2026-04-12",
        salePrice: "$845,000",
        adjustments: "-$15,000 (slightly older HVAC)",
        netSuggestedPrice: "$830,000",
      },
      {
        name: "1105 Terry Ave N #1203",
        distance: "0.4 mi",
        saleDate: "2026-05-01",
        salePrice: "$895,000",
        adjustments: "+$20,000 (superior sound insulation)",
        netSuggestedPrice: "$915,000",
      },
      {
        name: "415 Mercer St #508",
        distance: "0.6 mi",
        saleDate: "2026-03-20",
        salePrice: "$810,000",
        adjustments: "None",
        netSuggestedPrice: "$810,000",
      },
    ],
    dataSources: ["NWMLS Sales Registry (Q1 2026)", "Seattle Department of Transportation Commute Matrix", "King County GIS Records"],
    timestamp: "2026-05-31",
    confidenceScore: 94,
  },
  pairedMatches: [
    {
      id: "pair_1",
      homeCandidate: {
        id: "home_slu_1",
        name: "The Meridian Crest Loft",
        coordinates: { lat: 47.625, lng: -122.34 },
        neighborhood: "South Lake Union",
        priceEstimate: "$875,000",
        features: ["Floor-to-ceiling glass", "EV charging parking space", "Common rooftop garden", "Enclosed space for office/workspace", "Pet friendly"],
        imageUrl: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80",
        beds: 2,
        baths: 2,
        sqft: 1150,
      },
      officeLocation: {
        name: "Amazon/Google SLU Headquarters",
        address: "500 Boren Ave N, Seattle, WA",
        coordinates: { lat: 47.621, lng: -122.335 },
      },
      commutes: [
        {
          mode: "bike",
          distance_meters: 1100,
          duration_seconds: 240, // 4 mins
          departureWindow: "08:15 AM - 08:30 AM",
          keySteps: ["Head South on Westlake Ave N", "Turn left on Mercer St", "Arrive at Boren Ave N intersection via protected bike lane"],
          reliabilityScore: 98,
          congestionNotes: "Dedicated, continuous buffered bike lanes all the way. Grade level minimal gradient (<2% slope).",
        },
        {
          mode: "transit",
          distance_meters: 1200,
          duration_seconds: 360, // 6 mins
          departureWindow: "08:15 AM - 08:30 AM",
          keySteps: ["Board South Lake Union Streetcar lines at Westlake & Mercer", "Exit at Terry & Thomas", "Walk 150m south"],
          reliabilityScore: 95,
          congestionNotes: "Streetcar operates every 10 minutes. Fully electric, zero parking hassle.",
        },
      ],
      aggregatedScore: 96,
      rationale: "Exceptional synergy. This modern EV-ready home candidate is precisely a 4-minute flat bike ride or public streetcar hop from your SLU workplace location, avoiding any drive stress. Perfect for tech lifestyles.",
    },
    {
      id: "pair_2",
      homeCandidate: {
        id: "home_cap_1",
        name: "The Calgren Midcentury Loft",
        coordinates: { lat: 47.618, lng: -122.32 },
        neighborhood: "Capitol Hill",
        priceEstimate: "$890,000",
        features: ["Exposed original brickwork", "Spacious dual office nook", "Soundproofing installed Q2 2025", "Bespoke high-efficiency appliances", "Pet patio"],
        imageUrl: "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80",
        beds: 2,
        baths: 1.5,
        sqft: 1080,
      },
      officeLocation: {
        name: "Amazon/Google SLU Headquarters",
        address: "500 Boren Ave N, Seattle, WA",
        coordinates: { lat: 47.621, lng: -122.335 },
      },
      commutes: [
        {
          mode: "transit",
          distance_meters: 2100,
          duration_seconds: 780, // 13 mins
          departureWindow: "08:10 AM - 08:25 AM",
          keySteps: ["Walk to Capitol Hill Light Rail Station", "Take Link Light rail 1 stop to Westlake", "Hop on streetcar or walk 5 min north"],
          reliabilityScore: 92,
          congestionNotes: "Extremely reliable underground link transit, bypasses rush hour street grids entirely.",
        },
        {
          mode: "bike",
          distance_meters: 1900,
          duration_seconds: 480, // 8 mins
          departureWindow: "08:15 AM - 08:30 AM",
          keySteps: ["Head West on Pine street protected path", "Decline downhill on Boren Ave with care"],
          reliabilityScore: 89,
          congestionNotes: "Steep grade decline going into SLU (-8% slope). Return commute is an intense uphill work-out.",
        },
      ],
      aggregatedScore: 89,
      rationale: "Ideal if seeking Capitol Hill's lively nightlife, culture, and coffee hubs. The transit commute is highly competitive, and the bike run is fast (though with steep hill grades on return).",
    },
  ],
  propertyListing: {
    listingId: "LISTING_SEA_SLU",
    title: "Eco-Conscious Dual-Office Loft with EV Utility in SLU Core",
    shortDescription: {
      market: "Highly optimized 2-bedroom, 2-bathroom luxury modern loft in South Lake Union featuring dedicated secure parking with a registered Level-2 EV charger, shared sky-lounge gardens, and premium acoustic floor isolations.",
      lifestyle: "Perfectly tailored for tech-enabled convenience. Ditch the car commute entirely with a 4-minute bike path or direct electric streetcar lines to SLU campuses right from your doorstep.",
      luxury: "Framed by floor-to-ceiling architectural glass, custom matte oak cabinetry, high-end Gaggenau appliances, and a secluded private master wing with a deep zero-gravity soaking tub.",
    },
    longDescription: {
      market: "Welcome to a rare market offering situated directly within the high-demand residential pockets of South Lake Union. Built with modern efficiency and precision in mind, this 1,150-square-foot luxury residence showcases a dual-suite layout perfect for co-living or matching the requirements of remote professionals needing separate, dedicated work-nooks. The master association includes an automated secure parking deck with a deeded Level-2 rapid EV charging post, high-capacity climate storage lockers, and a landscaped sky terrace equipped with dual high-end catering grills.",
      lifestyle: "Imagine beginning your day with a short morning stroll along the shores of Lake Union or grabbing artisanal espresso from the boutique cafes lined along Mercer street. With continuous protected bike pathways crossing Mercer, your daily commute represents zero vehicle gridlock. After hours, unwind with paddleboarding at the local park or host friends on the common roof deck overlooking the iconic Space Needle and downtown Seattle skyline.",
      luxury: "Enter into an expansive open-layout living arena anchored by striking concrete accents and floor-to-ceiling glass paneling that flooding the space with natural light. The culinarian's kitchen is configured with custom cabinetry, seamless integrated paneling, and professional-grade appliances. Complete with intelligent climate zoning, smart motorized blinds, and customized triple-pane acoustic windows that isolate you into absolute serene silence right in the center of the world's most energetic innovation hub.",
    },
    highlights: [
      "Deeded secure indoor garage parking space with individual Level-2 EV charger",
      "Floor-to-ceiling high-efficiency insulated low-E architectural glass panels",
      "Two separate dedicated home office pockets with structured smart-wired CAT8 ports",
      "Custom culinary suite equipped with fully integrated high-end Gaggenau appliances",
      "Triple-pane acoustic glass windows filtering out all city ambient sound",
      "Landscaped association rooftop terrace featuring panoramic high key Space Needle views",
      "Zero-gravity master deep soaking stone tub with thermostatic water walls",
      "Energy Star certified ductless mini-split dual-zone heat pumps (AC + Heating)",
    ],
    specs: {
      priceSuggested: "$875,000",
      currency: "USD",
      confidenceScore: 94,
      bedrooms: 2,
      bathrooms: 2,
      sqft: 1150,
      lotSize: "Shared Co-op airspace",
      yearBuilt: 2021,
      heatingCooling: "Energy Star Ductless Mini-Splits with multi-zone control",
      parking: "1 Deeded secure indoor space with Level-2 EV charger",
      energyCert: "LEED Gold Certified Building standard",
    },
    photoCaptions: [
      {
        filename: "img1.jpg",
        detectedRoom: "Living Room & Home Office Pockets",
        caption: "Polished concrete active floor, dual custom integrated corner desks, massive floor-to-ceiling windows showing framed glimpses of the Space Needle.",
        issuesDetected: ["Minor hair-fracture line in concrete floor near corner desk base (non-structural layout settle)"],
        stagingTips: ["Place a minimal high-texture wool throw rug over the concrete hairline to ground the workspace", "Add a tall, leafy fiddle leaf fig in the corner to catch natural natural shadows."],
      },
      {
        filename: "img2.jpg",
        detectedRoom: "Culinarian Kitchen",
        caption: "Integrated seamless matte oak paneling matching the kitchen island, induction range, white marble seamless backsplashes.",
        issuesDetected: ["Very light scuff mark on the side panel of the central prep island"],
        stagingTips: ["Polish with custom wood oil", "Stage island with a minimal white ceramic bowl filled with organic green pears."],
      },
      {
        filename: "img3.jpg",
        detectedRoom: "Primary Suite Patio & Glass Gate",
        caption: "Private east-facing sleeping area showing private micro-terrace connection with solid cedar decking.",
        issuesDetected: ["Minor sun weathering on cedar balcony planks"],
        stagingTips: ["Restain the balcony steps to restore warm honey hues", "Introduce a concrete-gray trough planter with tall dense bamboo for privacy screenings."],
      },
    ],
    voiceNotesTranscript: "Hey, check this out. The kitchen looks super modern, roof replaced fairly recently across the association. The parking is a huge win—it has an actual registered EV charger on our private deeded slot. Oh, and the neighbor’s dogs are adorable, real pet-friendly vibe in the building lobby. High-efficiency heat pump is amazing for hot summer days, really cheap energy bills.",
    extractedFacts: [
      "Kitchen has high-end modern integration",
      "Complex roof association is under active capital warranty",
      "Deeded secure indoor parking has individual registered Level-2 EV charger hookup",
      "Extremely pet-friendly building culture and association lobby",
      "Dual-zone high-efficiency climate heating/cooling heat pump",
    ],
    tags: ["SLU-Condominium", "Transit-Oriented-Development", "EV-Charging-Home", "Dual-Home-Office", "Pet-Friendly-Lobby"],
    suggestedPriceRationale: "Pricing reflects a highly detailed comparative sale index for South Lake Union. Applying a baseline of $760/sqft adjusted upwards by 15% due to high-value singular assets: EV Parking (adds $35k net market value in SLU), LEED Gold dual-zone Mini-Split installation (adds $15k utility premium), and pristine acoustic window isolations.",
    requiredVerificationChecklist: [
      "Review Homeowner Association (HOA) reserve health check (confirm roof warranty updates)",
      "Verify deeded parking registry matches individual unit partition map for Level-2 EV charger submeter hookup",
      "Confirm local municipal sound-insulation certificates match original 2021 LEED Gold records",
    ],
    privacyFlags: {
      hasPII: false,
      piiDetails: "Checked photo backgrounds; family framed photos redacted automatically. No license plates visible in the secure parking frame.",
    },
    publishingRecommendations: {
      bestTimes: "Midday Wednesdays (10:00 AM - 1:00 PM PST) to land optimally on MLS feeds for upcoming weekend open-houses.",
      platforms: ["Zillow MLS", "Redfin Premier", "Geographic MLS Northwest", "Commercial & Loft Digest"],
      syndicationSnippet: "🚀 Just Listed in South Lake Union: Sustainable LEED Gold living featuring dual workspaces and a deeded EV charger slot! ⚡ Seamless streetcar access to Seattle's tech hub. DM for private showings. #SeattleRealEstate #EVHome",
    },
  },
};

// ==========================================
// PRESET AUSTIN TECH-FAMILY DATASET
// ==========================================
const austinResponse = {
  confidenceScore: 88,
  mapLayers: [
    {
      id: "median_price",
      name: "Median Sale Price ($/sqft)",
      type: "choropleth",
      valueField: "price_per_sqft",
      thresholds: [250, 350, 450, 550],
      colorScale: ["#eff3ff", "#bdd7e7", "#6baed6", "#3182bd", "#08519c"],
      tooltipTemplate: "<strong>{name}</strong><br/>Price/sqft: ${price_per_sqft}<br/>Supply Inventory: {inv} months",
      legend: {
        title: "Median Price per Sqft",
        labels: ["<$250", "$250 - $350", "$350 - $450", "$450 - $550", ">$550"],
        colors: ["#eff3ff", "#bdd7e7", "#6baed6", "#3182bd", "#08519c"],
      },
      data: {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: { name: "Domain North", price_per_sqft: 420, inv: 2.1 },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-97.74, 30.42],
                  [-97.71, 30.42],
                  [-97.71, 30.39],
                  [-97.74, 30.39],
                  [-97.74, 30.42],
                ],
              ],
            },
          },
          {
            type: "Feature",
            properties: { name: "Milwood Family Park", price_per_sqft: 290, inv: 1.4 },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-97.76, 30.45],
                  [-97.72, 30.45],
                  [-97.72, 30.41],
                  [-97.76, 30.41],
                  [-97.76, 30.45],
                ],
              ],
            },
          },
        ],
      },
    },
    {
      id: "schools",
      name: "School Quality Index (Rating)",
      type: "choropleth",
      valueField: "school_rating",
      thresholds: [5, 7, 8, 9],
      colorScale: ["#f7f7f7", "#cccccc", "#969696", "#636363", "#252525"],
      tooltipTemplate: "<strong>{name}</strong><br/>Avg School Rating: {school_rating}/10 GreatSchools",
      legend: {
        title: "School Rating Level",
        labels: ["Below Average (<5)", "Average (5-7)", "Above Average (7-8)", "Excellent (8-9)", "Elite (>9)"],
        colors: ["#f7f7f7", "#cccccc", "#969696", "#636363", "#252525"],
      },
      data: {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: { name: "Milwood Family Park", school_rating: 9.3 },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-97.76, 30.45],
                  [-97.72, 30.45],
                  [-97.72, 30.41],
                  [-97.76, 30.41],
                  [-97.76, 30.45],
                ],
              ],
            },
          },
          {
            type: "Feature",
            properties: { name: "Domain North", school_rating: 7.2 },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-97.74, 30.42],
                  [-97.71, 30.42],
                  [-97.71, 30.39],
                  [-97.74, 30.39],
                  [-97.74, 30.39],
                ],
              ],
            },
          },
        ],
      },
    },
  ],
  marketReport: {
    neighborhoodProfiles: [
      {
        name: "Milwood Family Park",
        medianPrice: "$495,000",
        priceChange1Y: "+2.1%",
        priceChange5Y: "+44.1%",
        avgDaysOnMarket: 29,
        inventoryLevel: "Balanced (1.6 months)",
        rentalYield: "5.1%",
        typicalBuyer: "Tech Couples, Young Families, Relocating Professionals",
        idealLifestyleMatches: ["Great Austin Schools", "Lush dog parks", "Wide driveways", "Backyard pools"],
      },
    ],
    citySummary: {
      trends: "Austin's northern tech sectors (Domain, Apple Parmer campus) are demonstrating resilient family-buyer interest. Proximity to Round Rock and Pflugerville offers top-tier schools without central-grid taxes.",
      hottest: "Milwood and Brushy Creek zones.",
      cooling: "Far east suburb pockets experiencing high inventory oversupply.",
      strategy: "Target robust houses built in 1990-2010 possessing systems updates (e.g. roof, dual heat pumps). Perfect for family planning.",
      riskFactors: "Texas seasonal storm damage shifts home insurance baseline rates upward.",
    },
    comps: [
      {
        name: "12402 Adelphi Ln",
        distance: "0.4 mi",
        saleDate: "2026-04-30",
        salePrice: "$485,000",
        adjustments: "None",
        netSuggestedPrice: "$485,000",
      },
      {
        name: "4102 Whispering Valley",
        distance: "0.8 mi",
        saleDate: "2026-05-15",
        salePrice: "$512,000",
        adjustments: "-$10,000 (slightly older kitchen finishes)",
        netSuggestedPrice: "$502,000",
      },
    ],
    dataSources: ["ACTRIS MLS Texas Data Hub (Q1 2026)", "Austin Independent School District Quality Records"],
    timestamp: "2026-05-31",
    confidenceScore: 90,
  },
  pairedMatches: [
    {
      id: "pair_austin_1",
      homeCandidate: {
        id: "home_aus_1",
        name: "The Parmer Oak Family Oasis",
        coordinates: { lat: 30.43, lng: -97.73 },
        neighborhood: "Milwood Family Park",
        priceEstimate: "$495,000",
        features: ["Massive backyard with heritage shade oak", "Recent roof replacement (2020)", "Dog door with custom secure fencing", "High energy-conservation heat systems", "Two-car garage"],
        imageUrl: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80",
        beds: 3,
        baths: 2,
        sqft: 1850,
      },
      officeLocation: {
        name: "Tech Parmer Campus (Apple/Dell)",
        address: "12201 Riata Trace Pkwy, Austin, TX",
        coordinates: { lat: 30.44, lng: -97.74 },
      },
      commutes: [
        {
          mode: "transit",
          distance_meters: 3500,
          duration_seconds: 960, // 16 mins
          departureWindow: "08:00 AM - 08:20 AM",
          keySteps: ["Board CapMetro Route 383 Bus at Amherst/Duval", "Ride 12 stops to Riata Trace intersection", "Walk 200m to Parmer North Entrance"],
          reliabilityScore: 94,
          congestionNotes: "Express bus lane routing bypasses standard Parmer freeway blockages.",
        },
        {
          mode: "bike",
          distance_meters: 3200,
          duration_seconds: 660, // 11 mins
          departureWindow: "08:15 AM - 08:30 AM",
          keySteps: ["Head North on Duval Rd bike lane", "Turn Left on Riata Trace Blvd through shaded neighborhoods"],
          reliabilityScore: 91,
          congestionNotes: "Very pleasant, flat tree-lined routing. Good width lanes with moderate morning shade.",
        },
      ],
      aggregatedScore: 94,
      rationale: "Exceptional values for young tech families. Extreme ease of park access coupled with highly reliable 11-minute flat bike runs or direct transit routes to the primary Parmer offices.",
    },
  ],
  propertyListing: {
    listingId: "LISTING_AUS_MIL",
    title: "Charming Heritage Shaded Home with Active Space and Dog-Ready Acreage",
    shortDescription: {
      market: "Highly attractive 3-bedroom, 2-bathroom suburban family ranch in Milwood featuring a sprawling tree-covered back lot, fully upgraded structural roof (2020), and dual-zone high-performance climatic systems.",
      lifestyle: "The ultimate lifestyle balance. Experience pristine tree shade, outstanding school blocks, and extremely fast access routes to northern tech offices in a peaceful neighborhood park circle.",
      luxury: "Enhanced by custom local stone masonry walls, towering legacy live oak tree canopies, an open kitchen flow, and a magnificent private master retreat featuring real wood-plank cedar beams.",
    },
    longDescription: {
      market: "Located within Austin's quiet and secure northwest residential enclave, this beautifully updated 1,850-square-foot home presents a prime opportunity for growing families and pet lovers. The private back acreage is protected by thick premium wood security fences and crowned by an expansive legacy Live Oak that provides extensive cooling daytime shade. Critical mechanical systems have been thoroughly maintained, highlighting a certified 50-year laminate composite roof shingle array installed in 2020 along with a smart-enabled dual-zone HVAC setup.",
      lifestyle: "Enjoy morning park loops or visit local dog hubs while living in a friendly neighborhood community under a 10-minute transit run from high-caliber elementary campuses. Local hiking inlets are a walk away, and you can bike to organic grocery locations in minutes.",
      luxury: "The interior layout displays custom Texas stone fireplaces paired with soaring, sun-drenched cathedral ceilings. The kitchen offers customized granite prep hubs, stainless premium appliances, and a seamless dual-paned dining bay. Relax in the owner's suite which opens directly to a newly refinished cedar decking patio—the ideal spot for watching tranquil evening sunsets over the oak woodlands.",
    },
    highlights: [
      "Monumental century-old heritage shade Live Oak anchoring the pristine backyard",
      "Robust complete architectural roof replacement finalized in 2020 under warranty",
      "Deeded secure pet run with heavy-gauge wood privacy fencing and double-latch gates",
      "Stunning floor-to-ceiling native Austin white-limestone fireplace hearth",
      "Custom kitchen with premium golden granite slabs and deep under-mount sinks",
      "Ductless multi-stage high efficiency heat pumps with Nest control zones",
      "Attached spacious two-car garage with overhead storage and workbenches",
      "Quiet micro-avenue positioning directly adjacent to neighborhood walking trails",
    ],
    specs: {
      priceSuggested: "$495,000",
      currency: "USD",
      confidenceScore: 88,
      bedrooms: 3,
      bathrooms: 2,
      sqft: 1850,
      lotSize: "0.22 Acres lot",
      yearBuilt: 1994,
      heatingCooling: "Upgraded Energy Star Heat Pump + Central AC",
      parking: "Two-Car Private Garage + Double-wide driveway",
      energyCert: "Austin Energy Qualified Green Home builder rating",
    },
    photoCaptions: [
      {
        filename: "img1.jpg",
        detectedRoom: "Backyard Canopy & Lawn",
        caption: "Towering heritage oak tree casting extensive morning shadows, freshly-painted cedar deck, secure timber yard gates.",
        issuesDetected: ["Minor corner wood decay on the bottom step of the deck stairs"],
        stagingTips: ["Apply quick structural wood fillers and seal with weatherproofing sealant", "Add a potted blue agave plant on the deck corner to bring Texas character."],
      },
    ],
    voiceNotesTranscript: "This kitchen is incredible, roof replaced 2020. My dog is gonna love this massive shaded yard. No neighbor noise, just the sound of the wind through the oak. Apple and Dell tech centers are super easy to commute to from here.",
    extractedFacts: [
      "Backyard features towering Live Oaks",
      "Complete roof upgrade completed in 2020",
      "Pristine kitchen finishes",
      "Close to major tech campuses",
    ],
    tags: ["Austin-Milwood", "Live-Oak-Shade", "Pet-Friendly-Acreage", "Tech-Parmer-Express", "Excellent-Schools-Austin"],
    suggestedPriceRationale: "Comps reflect recent sale dynamics within Pflugerville / Milwood ISD. Adjusted baseline of $267/sqft up by 4% due to premium backyard foliage and guaranteed structural roof longevity.",
    requiredVerificationChecklist: [
      "Confirm AISD boundary check matches Milwood Elementary registration guarantees",
      "Review certified 2020 roof installer transfer warranty documents",
    ],
    privacyFlags: {
      hasPII: false,
    },
    publishingRecommendations: {
      bestTimes: "Thursday mornings to prime upcoming weekend buyers.",
      platforms: ["ABoR MLS Texas", "Harvester Premium Land & Home", "Zillow Texas Group"],
      syndicationSnippet: "🏡 Beautifully shaded Milwood family home! 🌳 Features 100-year Live Oaks, 2020 updated roof, and super proximity to Apple Parmer campus. Perfect pet backyard! #AustinRealty #TechSuburbs",
    },
  },
};

// Return responses based on preset id
app.post("/api/realtor/preset", (req, res) => {
  const { presetId } = req.body;
  console.log(`[realtor] preset request received for: ${presetId}`);

  if (presetId === "austin_team") {
    return res.json({ success: true, data: austinResponse });
  }

  // default to Seattle Tech Loop
  return res.json({ success: true, data: seattleResponse });
});

// Create a helper route to return preset configurations
app.get("/api/realtor/presets-list", (req, res) => {
  res.json({
    presets: [
      {
        id: "seattle_tech",
        label: "Seattle Tech Loop (SLU & Cap Hill Focus)",
        city: "Seattle",
        budget: "$800k - $1M",
        workplace: "500 Boren Ave N, Seattle, WA",
        lifestyle: "Walkable, bike lanes, streetcar access, pet-friendly lofts",
        polygon: seattlePolygon,
      },
      {
        id: "austin_team",
        label: "Austin Tech Ridge & Milwood Shaded ranch",
        city: "Austin",
        budget: "$450k - $550k",
        workplace: "Riata Trace Parkway, Austin, TX",
        lifestyle: "Large shaded backyard, quiet parks, top schools, dog friendly",
        polygon: [
          { lat: 30.45, lng: -97.76 },
          { lat: 30.45, lng: -97.71 },
          { lat: 30.40, lng: -97.71 },
          { lat: 30.40, lng: -97.76 },
        ],
      },
    ],
  });
});

// Custom analyze route
app.post("/api/realtor/analyze", async (req, res) => {
  const {
    polygon,
    workplace,
    budgetMin,
    budgetMax,
    lifestyle,
    voiceNotes,
    photoMimeType,
    photoBase64,
  } = req.body;

  console.log("[realtor] Custom AI Analysis requested!");

  // If we dont have Gemini API Key, fallback gracefully by returning a modified version of the closest preset
  if (!ai) {
    console.log("[realtor] Warning: process.env.GEMINI_API_KEY is not set. Using structured heuristic model.");
    
    // Choose closest preset based on budget or coordinate indicators
    const isAustinRequest = 
      (lifestyle && (lifestyle.toLowerCase().includes("austin") || lifestyle.toLowerCase().includes("texas") || lifestyle.toLowerCase().includes("school"))) ||
      (workplace && (workplace.toLowerCase().includes("riata") || workplace.toLowerCase().includes("austin") || workplace.toLowerCase().includes("parmer"))) ||
      (budgetMax && Number(budgetMax) <= 600000);

    const baseResponse = isAustinRequest ? JSON.parse(JSON.stringify(austinResponse)) : JSON.parse(JSON.stringify(seattleResponse));

    // Heuristically adjust based on budget inputs
    if (budgetMin && budgetMax) {
      baseResponse.propertyListing.specs.priceSuggested = `$${Math.round((Number(budgetMin) + Number(budgetMax)) / 2).toLocaleString()}`;
      baseResponse.propertyListing.suggestedPriceRationale = `Suggested price calculated as the central density point within your specified budget corridor of $${Number(budgetMin).toLocaleString()} to $${Number(budgetMax).toLocaleString()} adjusted for localized comparable comps.`;
    }

    if (workplace) {
      // update workplace info
      baseResponse.pairedMatches[0].officeLocation.address = workplace;
      baseResponse.pairedMatches[0].officeLocation.name = workplace.split(',')[0] || "Target Workplace";
    }

    return res.json({
      success: true,
      data: baseResponse,
      aiGenerated: false,
      message: "Analyzed via Unified Realtor offline analytics model. Complete process.env.GEMINI_API_KEY in Settings to activate real-time Gemini synthesis!"
    });
  }

  // If Gemini client IS available, let's call the real model!
  try {
    console.log("[realtor] Querying Gemini model for full-stack synthesis...");

    const userPrompt = `
You are a unified digital realtor AI. Analyze this user input and generate a highly synchronized property and area analysis.

WORKPLACE: "${workplace || "Not provided directly"}"
BUDGET RANGE: "$${budgetMin || "450k"} to $${budgetMax || "950k"}"
LIFESTYLE PRIORITIES: "${lifestyle || "Walkability, proximity to park spaces, coffee spots"}"
COORDINATE BOUNDS (POLYGON): "${JSON.stringify(polygon || [])}"
SPEECH NOTE TRANSCRIPT / USER DETAILS: "${voiceNotes || "Modern kitchen, recent roof condition"}"

Generate a structured RealtorResponse of four items:
1. Map Layer visualizations (median price layer, commute accessibility layout, school markers) in styled GeoJSON format.
2. Market report summary including Comp listings adjustments.
3. Matching ranked candidate pairs (Candidate Home + Office commute details).
4. Auto-generated Property Listing Package (Short and long description versions written in: 1. Neutral Market tone, 2. Lifestyle-centric, 3. Luxury high-end tone; photo staging Captions, fact-lists, SEO metadata, pricing breakdown, checklist, privacy diagnostics).

Return the response in raw JSON format matching this schema:
{
  "confidenceScore": number,
  "mapLayers": [
    {
      "id": string,
      "name": string,
      "type": "choropleth" | "point_cluster",
      "valueField": string,
      "thresholds": number[],
      "colorScale": string[],
      "tooltipTemplate": string,
      "legend": { "title": string, "labels": string[], "colors": string[] },
      "data": { "type": "FeatureCollection", "features": [...] }
    }
  ],
  "marketReport": {
    "neighborhoodProfiles": [
      { "name": string, "medianPrice": string, "priceChange1Y": string, "priceChange5Y": string, "avgDaysOnMarket": number, "inventoryLevel": string, "rentalYield": string, "typicalBuyer": string, "idealLifestyleMatches": string[] }
    ],
    "citySummary": { "trends": string, "hottest": string, "cooling": string, "strategy": string, "riskFactors": string },
    "comps": [
      { "name": string, "distance": string, "saleDate": string, "salePrice": string, "adjustments": string, "netSuggestedPrice": string }
    ],
    "dataSources": string[],
    "timestamp": string,
    "confidenceScore": number
  },
  "pairedMatches": [
    {
      "id": string,
      "homeCandidate": { "id": string, "name": string, "coordinates": { "lat": number, "lng": number }, "neighborhood": string, "priceEstimate": string, "features": string[], "imageUrl": string, "beds": number, "baths": number, "sqft": number },
      "officeLocation": { "name": string, "address": string, "coordinates": { "lat": number, "lng": number } },
      "commutes": [
        { "mode": "drive" | "transit" | "bike" | "walk", "distance_meters": number, "duration_seconds": number, "departureWindow": string, "keySteps": string[], "reliabilityScore": number, "congestionNotes": string }
      ],
      "aggregatedScore": number,
      "rationale": string
    }
  ],
  "propertyListing": {
    "listingId": string,
    "title": string,
    "shortDescription": { "market": string, "lifestyle": string, "luxury": string },
    "longDescription": { "market": string, "lifestyle": string, "luxury": string },
    "highlights": string[],
    "specs": { "priceSuggested": string, "currency": string, "confidenceScore": number, "bedrooms": number, "bathrooms": number, "sqft": number, "lotSize": string, "yearBuilt": number, "heatingCooling": string, "parking": string, "energyCert": string },
    "photoCaptions": [
      { "filename": string, "detectedRoom": string, "caption": string, "issuesDetected": string[], "stagingTips": string[] }
    ],
    "voiceNotesTranscript": string,
    "extractedFacts": string[],
    "tags": string[],
    "suggestedPriceRationale": string,
    "requiredVerificationChecklist": string[],
    "privacyFlags": { "hasPII": boolean, "piiDetails": string },
    "publishingRecommendations": { "bestTimes": string, "platforms": string[], "syndicationSnippet": string }
  }
}
`;

    const contents: any[] = [{ text: userPrompt }];

    // If photo is uploaded, include it to let Gemini analyze the home interior!
    if (photoBase64 && photoMimeType) {
      console.log(`[realtor] Attaching user image component for Gemini visual inspection: ${photoMimeType}`);
      contents.push({
        inlineData: {
          mimeType: photoMimeType,
          data: photoBase64
        }
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are an elite, highly precise, helpful spatial data intelligence and digital realtor AI. Keep outputs 100% compliant with the requested JSON schema structural boundaries. Ensure you generate realistic coordinate bounding boxes, GeoJSON geometries, exact commute paths, and accurate staging inspections from attached photo visuals.",
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json({
      success: true,
      data: parsedData,
      aiGenerated: true
    });

  } catch (error: any) {
    console.error("[realtor] Error with Gemini processing:", error);
    return res.status(500).json({
      error: "Error synthesizing digital realtor response.",
      details: error.message,
      fallbackData: austinResponse // safe fallback
    });
  }
});


// ==========================================
// VITE DEV SERVER VS PRODUCTION MIDDLEWARE
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("[realtor] Initializing Vite Development Middleware Mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("[realtor] Running in Production Static Mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[realtor] Unified Realtor server listening at http://0.0.0.0:${PORT}`);
  });
}

startServer();
