import { useState, useEffect } from "react";
import {
  MapPin,
  Compass,
  TrendingUp,
  FileEdit,
  Sliders,
  DollarSign,
  Coffee,
  Mic,
  Camera,
  Layers,
  ArrowRight,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { MapContainer } from "./components/MapContainer";
import { MarketReportView } from "./components/MarketReportView";
import { ListingGenerator } from "./components/ListingGenerator";
import { PairingCommutes } from "./components/PairingCommutes";
import { RealtorResponse, LatLng } from "./types";

interface PresetItem {
  id: string;
  label: string;
  city: string;
  budget: string;
  workplace: string;
  lifestyle: string;
  polygon: LatLng[];
}

export default function App() {
  // Navigation Tabs state
  const [activeTab, setActiveTab] = useState<"maps" | "market" | "listing">("maps");

  // Filter Presets & active preset states
  const [presets, setPresets] = useState<PresetItem[]>([]);
  const [selectedPresetId, setSelectedPresetId] = useState<string>("seattle_tech");

  // Main synchronized state response
  const [realtorData, setRealtorData] = useState<RealtorResponse | null>(null);

  // Active interaction states
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [selectedLayerId, setSelectedLayerId] = useState<string>("median_price");
  const [focusedLocation, setFocusedLocation] = useState<LatLng | null>(null);

  // Form Controls / Search inputs
  const [workplace, setWorkplace] = useState("500 Boren Ave N, Seattle, WA");
  const [budgetMin, setBudgetMin] = useState(700000);
  const [budgetMax, setBudgetMax] = useState(1000000);
  const [lifestyle, setLifestyle] = useState("Proximity to bike paths, coffee joints, EV infrastructure, pet friendly");
  
  // Simulation input states
  const [isRecording, setIsRecording] = useState(false);
  const [voiceNotes, setVoiceNotes] = useState(
    "Spacious kitchen layout, EV registered charger slot in parking garage, building lobby is super pet friendly, and high efficiency climate climate heat pump."
  );
  
  // Simulated uploaded photo state
  const [photoSelected, setPhotoSelected] = useState<"img1" | "none">("img1");
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [debugMessage, setDebugMessage] = useState<string | null>(null);

  // Fetch presets list and loading initial data
  useEffect(() => {
    async function loadPresets() {
      try {
        const res = await fetch("/api/realtor/presets-list");
        const json = await res.json();
        if (json.presets) {
          setPresets(json.presets);
        }
      } catch (err) {
        console.error("Error drawing preset listings from server, using offline index:", err);
        // Fallback local preset structures
        setPresets([
          {
            id: "seattle_tech",
            label: "Seattle Tech Loop (SLU & Cap Hill Focus)",
            city: "Seattle",
            budget: "$800k - $1M",
            workplace: "500 Boren Ave N, Seattle, WA",
            lifestyle: "Walkable, bike lanes, streetcar access, pet-friendly lofts",
            polygon: [
              { lat: 47.625, lng: -122.35 },
              { lat: 47.625, lng: -122.32 },
              { lat: 47.595, lng: -122.32 },
              { lat: 47.595, lng: -122.35 },
            ],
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
        ]);
      }
    }
    loadPresets();
  }, []);

  // Sync state whenever selectedPresetId changes
  useEffect(() => {
    async function getPresetData() {
      setLoading(true);
      setDebugMessage(null);
      try {
        const res = await fetch("/api/realtor/preset", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ presetId: selectedPresetId }),
        });
        const responseJson = await res.json();
        if (responseJson.success && responseJson.data) {
          syncRealtorData(responseJson.data);
          
          // Pre-populate input UI fields matching active preset boundaries
          if (selectedPresetId === "austin_team") {
            setWorkplace("12201 Riata Trace Pkwy, Austin, TX");
            setBudgetMin(400000);
            setBudgetMax(550000);
            setLifestyle("Century-old live oak trees, huge dog backyard, Top elementary school districts, quiet park paths");
            setVoiceNotes("Charming timber ranch kitchen layout, full roof replacements accomplished 2020, shaded forest backyard, very easy drive to Austin Parmer Dell Apple campus");
          } else {
            setWorkplace("500 Boren Ave N, Seattle, WA");
            setBudgetMin(800000);
            setBudgetMax(1000000);
            setLifestyle("Proximity to bike paths, coffee joints, EV infrastructure, pet friendly");
            setVoiceNotes("Spacious kitchen layout, EV registered charger slot in parking garage, building lobby is super pet friendly, and high efficiency climate climate heat pump.");
          }
        }
      } catch (e) {
        console.error("Error retrieving preset data:", e);
      } finally {
        setLoading(false);
      }
    }
    getPresetData();
  }, [selectedPresetId]);

  // Handle Synchronized state refresh
  const syncRealtorData = (data: RealtorResponse) => {
    setRealtorData(data);
    if (data.pairedMatches && data.pairedMatches.length > 0) {
      setSelectedMatchId(data.pairedMatches[0].id);
      setFocusedLocation(data.pairedMatches[0].homeCandidate.coordinates);
    }
    if (data.mapLayers && data.mapLayers.length > 0) {
      // Keep price layer as primary view default
      setSelectedLayerId("median_price");
    }
  };

  // Trigger custom AI report scan logic
  const handleAIAnalyze = async () => {
    setLoading(true);
    setDebugMessage(null);
    
    // Construct mock polygon based on current active city
    const polygonBounds = selectedPresetId === "austin_team" 
      ? [
          { lat: 30.45, lng: -97.76 },
          { lat: 30.45, lng: -97.71 },
          { lat: 30.40, lng: -97.71 },
          { lat: 30.40, lng: -97.76 },
        ]
      : [
          { lat: 47.625, lng: -122.35 },
          { lat: 47.625, lng: -122.32 },
          { lat: 47.595, lng: -122.32 },
          { lat: 47.595, lng: -122.35 },
        ];

    const bodyData = {
      polygon: polygonBounds,
      workplace,
      budgetMin,
      budgetMax,
      lifestyle,
      voiceNotes,
      photoMimeType: photoSelected === "img1" ? "image/jpeg" : null,
      photoBase64: photoSelected === "img1" ? photoBase64 : null,
    };

    try {
      const res = await fetch("/api/realtor/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData),
      });

      const json = await res.json();
      if (json.success && json.data) {
        syncRealtorData(json.data);
        if (json.aiGenerated) {
          setDebugMessage("⚡ Instant synthesis generated cleanly on server via live Gemini Pro!");
        } else {
          setDebugMessage("📡 Calculated successfully using localized offline realtor heuristics model!");
        }
      }
    } catch (err: any) {
      console.error(err);
      setDebugMessage(`❌ API Error: ${err.message}. Showing safe fallback data.`);
    } finally {
      setLoading(false);
    }
  };

  // Convert simulated loaded static photo to base64 so we can pass to Gemini!
  useEffect(() => {
    // Generate valid placeholder mini base64 block representing gray pixel to maintain schema validity
    const minimalGrayPixel = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    setPhotoBase64(minimalGrayPixel);
  }, []);

  const handleSimulateVoiceRec = () => {
    if (isRecording) {
      setIsRecording(false);
    } else {
      setIsRecording(true);
      // Simulate real time speech-to-text popping in writing transcript slot in 2s
      setTimeout(() => {
        setIsRecording(false);
        setVoiceNotes(prev => prev + " Added: verified secondary heat pumps operating perfectly under active warranty.");
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased Selection:bg-amber-500 Selection:text-slate-950">
      {/* HEADER SECTION */}
      <header className="border-b border-slate-900 bg-slate-950 sticky top-0 z-50 px-4 py-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400 animate-pulse" />
              <h1 className="text-lg md:text-xl font-bold tracking-tight text-white uppercase font-mono">
                Unified Digital Realtor AI
              </h1>
            </div>
            <p className="text-xs text-slate-400 leading-normal">
              City-Scale Spatial Analytics &bull; Commute Matchmaker &bull; Generative Listings & Photo Audits
            </p>
          </div>

          {/* Quick preset template drop dropdown selector */}
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase font-mono text-slate-500 hidden sm:inline">
              Market Template:
            </span>
            <div className="relative inline-block w-full sm:w-72">
              <select
                value={selectedPresetId}
                onChange={(e) => setSelectedPresetId(e.target.value)}
                className="w-full appearance-none bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-medium text-slate-200 px-4 py-2.5 pr-10 rounded-lg cursor-pointer focus:outline-none focus:border-amber-500/50 transition-all font-sans"
              >
                {presets.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3.5 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>
      </header>

      {/* MAIN LAYOUT */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* SIDEBAR PANEL: Spatial Query Optimizer AI (4 cols on large screen) */}
        <section className="lg:col-span-4 bg-slate-900/60 border border-slate-900 p-5 rounded-2xl space-y-6 shrink-0 h-fit self-start">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Sliders className="w-5 h-5 text-sky-450" />
            <div>
              <h2 className="text-sm font-bold text-slate-100 uppercase tracking-widest font-sans">
                Spatial Query AI
              </h2>
              <p className="text-[10px] text-slate-400">Tweak lifestyle weights and inputs</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Workplace Input */}
            <div className="space-y-1.5 text-xs">
              <label className="text-slate-400 font-mono uppercase tracking-wider font-semibold block">
                Workplace Coordinates / Address
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={workplace}
                  onChange={(e) => setWorkplace(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 px-3.5 py-2.5 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-amber-500/50 transition-all font-sans"
                  placeholder="e.g. 500 Boren Ave N, Seattle"
                />
                <MapPin className="absolute right-3 top-3 w-4 h-4 text-slate-500 pointer-events-none" />
              </div>
            </div>

            {/* Budget Range Slider */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center text-slate-400 font-mono uppercase tracking-wider font-semibold">
                <span>Budget corridor range</span>
                <span className="text-amber-400 font-bold font-mono">
                  ${(budgetMin / 1000).toFixed(0)}k - ${(budgetMax / 1000).toFixed(0)}k
                </span>
              </div>
              <div className="space-y-2 py-1">
                <input
                  type="range"
                  min="300000"
                  max="2000000"
                  step="25000"
                  value={budgetMax}
                  onChange={(e) => setBudgetMax(Number(e.target.value))}
                  className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>Min: $300k</span>
                  <span>Max: $2M+</span>
                </div>
              </div>
            </div>

            {/* Lifestyle Triggers */}
            <div className="space-y-1.5 text-xs">
              <label className="text-slate-400 font-mono uppercase tracking-wider font-semibold block">
                Lifestyle priorities
              </label>
              <textarea
                rows={3}
                value={lifestyle}
                onChange={(e) => setLifestyle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-xs text-slate-200 leading-normal focus:outline-none focus:border-amber-500/50 transition-all resize-none font-sans"
                placeholder="nightlife, schools, parks, bike lanes, grocery, EV chargers"
              />
            </div>

            {/* Simulated Voice notes transcripts */}
            <div className="space-y-2 text-xs border-t border-slate-800/60 pt-4">
              <div className="flex justify-between items-center">
                <label className="text-slate-400 font-mono uppercase tracking-wider font-semibold block">
                  🎤 Voice Note Transcript
                </label>
                <button
                  type="button"
                  onClick={handleSimulateVoiceRec}
                  className={`flex items-center gap-1.5 text-[9px] font-mono font-bold px-2 py-1 rounded transition-all shadow ${
                    isRecording
                      ? "bg-rose-600 text-white animate-pulse"
                      : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-white"
                  }`}
                >
                  <Mic className="w-3 h-3" /> {isRecording ? "RECORDING..." : "REC VOICE"}
                </button>
              </div>
              <textarea
                rows={3}
                value={voiceNotes}
                onChange={(e) => setVoiceNotes(e.target.value)}
                className="w-full bg-slate-955 border border-slate-800 p-3 rounded-lg text-xs text-slate-350 leading-relaxed focus:outline-none focus:border-amber-500/50 transition-all resize-none font-sans"
                placeholder="Say things like 'Spacious kitchen, roof done 2020, Ev charging deck'"
              />
            </div>

            {/* Simulated Photo inspection */}
            <div className="space-y-2 border-t border-slate-800/60 pt-4 text-xs">
              <label className="text-slate-400 font-mono uppercase tracking-wider font-semibold block">
                📷 Attached Room/Exterior Photo
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPhotoSelected("img1")}
                  className={`p-2.5 rounded-lg border text-left flex flex-col justify-between h-14 select-none ${
                    photoSelected === "img1"
                      ? "bg-sky-500/10 border-sky-400 text-sky-300"
                      : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300"
                  }`}
                >
                  <span className="font-semibold text-[10px] block font-mono">loft_visual.jpg</span>
                  <span className="text-[9px] block text-slate-400">Living Room check</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoSelected("none")}
                  className={`p-2.5 rounded-lg border text-left flex flex-col justify-between h-14 select-none ${
                    photoSelected === "none"
                      ? "bg-slate-800 border-slate-700 text-slate-200"
                      : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300"
                  }`}
                >
                  <span className="font-semibold text-[10px] block font-mono">No photo</span>
                  <span className="text-[9px] block text-slate-400">Skip image audit</span>
                </button>
              </div>
            </div>

            {/* Generate Report Button */}
            <button
              onClick={handleAIAnalyze}
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 font-serif hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs py-3 rounded-lg transition-all shadow-md active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none uppercase tracking-widest font-sans flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <>
                  <span className="h-3 w-3 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  Synthesizing Report...
                </>
              ) : (
                <>
                  Run AI Realtor Analyst
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </>
              )}
            </button>
          </div>

          {/* Prompt status diagnostics message */}
          {debugMessage && (
            <div className="p-3 bg-slate-950 border border-slate-850 rounded-lg text-[10px] text-slate-300 font-mono leading-relaxed mt-4">
              {debugMessage}
            </div>
          )}
        </section>

        {/* RIGHT AREA PANEL: Core Map controls & Tab contents (8 cols on large screen) */}
        <section className="lg:col-span-8 flex flex-col h-full space-y-6">
          
          {/* Navigation Tab Header Bar */}
          <div className="flex p-1 bg-slate-900 border border-slate-900 rounded-xl max-w-lg shadow">
            <button
              onClick={() => setActiveTab("maps")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold font-sans tracking-wide uppercase transition-all whitespace-nowrap ${
                activeTab === "maps"
                  ? "bg-slate-800 text-amber-400 shadow font-bold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Compass className="w-4 h-4 shrink-0" />
              Maps & Paths
            </button>
            <button
              onClick={() => setActiveTab("market")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold font-sans tracking-wide uppercase transition-all whitespace-nowrap ${
                activeTab === "market"
                  ? "bg-slate-800 text-amber-400 shadow font-bold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <TrendingUp className="w-4 h-4 shrink-0" />
              Market comps
            </button>
            <button
              onClick={() => setActiveTab("listing")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold font-sans tracking-wide uppercase transition-all whitespace-nowrap ${
                activeTab === "listing"
                  ? "bg-slate-800 text-amber-400 shadow font-bold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <FileEdit className="w-4 h-4 shrink-0" />
              Listing Generator
            </button>
          </div>

          {/* TAB CONTENTS CONTAINER */}
          {realtorData ? (
            <div className="flex-grow space-y-6">
              
              {/* TAB 1: GIS Map Visualization & Commutes pairing */}
              {activeTab === "maps" && (
                <div className="space-y-6">
                  {/* Visual Map and Layer selection */}
                  <div className="bg-slate-900 border border-slate-900 p-4 rounded-2xl space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-sky-400" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-100 font-sans">
                          Interactive Spatial visualization Layer
                        </h3>
                      </div>

                      {/* Map Layer toggles */}
                      <div className="flex gap-1.5 font-sans overflow-x-auto">
                        {realtorData.mapLayers.map((layer) => (
                          <button
                            key={layer.id}
                            onClick={() => setSelectedLayerId(layer.id)}
                            className={`px-3 py-1.5 rounded-md text-[10px] font-mono tracking-wider transition uppercase font-semibold ${
                              selectedLayerId === layer.id
                                ? "bg-slate-850 text-sky-400 border border-sky-400/30"
                                : "text-slate-400 bg-slate-950 border border-slate-900 hover:text-slate-300"
                            }`}
                          >
                            {layer.name.split(" (")[0]}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Renting Leaflet Map container */}
                    <div className="h-[400px] w-full bg-slate-950 rounded-xl overflow-hidden relative border border-slate-850 shadow-inner">
                      <MapContainer
                        layers={realtorData.mapLayers}
                        selectedLayerId={selectedLayerId}
                        matches={realtorData.pairedMatches}
                        selectedMatchId={selectedMatchId}
                        onSelectMatch={(id) => setSelectedMatchId(id)}
                        focusedLocation={focusedLocation}
                      />
                    </div>
                  </div>

                  {/* Commuting Pairs listing section below the map */}
                  <div className="space-y-3.5">
                    <PairingCommutes
                      matches={realtorData.pairedMatches}
                      selectedMatchId={selectedMatchId}
                      onSelectMatch={(id) => setSelectedMatchId(id)}
                      onFlyTo={(coords) => setFocusedLocation(coords)}
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: Commercial comps and tables */}
              {activeTab === "market" && (
                <MarketReportView report={realtorData.marketReport} />
              )}

              {/* TAB 3: Auto Generated Property Listings */}
              {activeTab === "listing" && (
                <ListingGenerator listing={realtorData.propertyListing} />
              )}

            </div>
          ) : (
            /* Circular Loader */
            <div className="flex flex-col items-center justify-center p-24 bg-slate-900/40 border border-slate-900 rounded-2xl h-[450px]">
              <span className="h-8 w-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-slate-400 text-sm">Synchronizing regional geospatial databases...</p>
            </div>
          )}
        </section>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 px-4 text-center text-[10px] font-mono text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          <span>Unified Realtor AI &bull; Standard Node-Vite Full Stack Compilation</span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Authorized AI Partner Sandbox Environment
          </span>
        </div>
      </footer>
    </div>
  );
}
