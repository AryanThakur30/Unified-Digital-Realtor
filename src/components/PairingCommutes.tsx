import React, { useState } from "react";
import { PairedMatch, CommuteModeInfo } from "../types";
import { Bike, Car, Bus, Eye, ThumbsUp, AlertCircle, Compass, CircleHelp, ShieldCheck } from "lucide-react";

interface PairingCommutesProps {
  matches: PairedMatch[];
  selectedMatchId: string | null;
  onSelectMatch: (id: string) => void;
  onFlyTo: (coords: { lat: number; lng: number }) => void;
}

export const PairingCommutes: React.FC<PairingCommutesProps> = ({
  matches,
  selectedMatchId,
  onSelectMatch,
  onFlyTo,
}) => {
  const [activeCommuteMode, setActiveCommuteMode] = useState<string>("transit");

  const selectedMatch = matches.find((m) => m.id === selectedMatchId) || matches[0];

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case "bike":
        return <Bike className="w-4 h-4" />;
      case "drive":
        return <Car className="w-4 h-4" />;
      case "transit":
      default:
        return <Bus className="w-4 h-4" />;
    }
  };

  const getReliabilityColor = (score: number) => {
    if (score >= 90) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    if (score >= 75) return "text-amber-400 bg-amber-500/10 border-amber-500/20";
    return "text-rose-400 bg-rose-500/10 border-rose-500/20";
  };

  const formatDistance = (meters: number) => {
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(1)} km`;
    }
    return `${meters} m`;
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.round(seconds / 60);
    return `${mins} min`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans">
      {/* MATCHES MASTER LIST COLUMN (4 cols) */}
      <div className="lg:col-span-5 space-y-3.5">
        <h3 className="text-xs uppercase tracking-wider font-bold text-slate-400 font-mono flex items-center gap-1.5 px-1">
          <Compass className="w-4 h-4 text-sky-400" />
          Synergy Matches (Ranked by Lifestyle)
        </h3>

        <div className="space-y-3">
          {matches.map((match) => {
            const isSelected = selectedMatchId === match.id;
            const price = match.homeCandidate.priceEstimate;
            
            return (
              <div
                key={match.id}
                onClick={() => {
                  onSelectMatch(match.id);
                  onFlyTo(match.homeCandidate.coordinates);
                }}
                className={`relative overflow-hidden cursor-pointer p-4 rounded-xl border transition-all duration-300 ${
                  isSelected
                    ? "bg-slate-900 border-amber-500/80 shadow-lg shadow-amber-500/5"
                    : "bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900"
                }`}
              >
                {/* Glowing border node for selected layout */}
                {isSelected && (
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-400" />
                )}

                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-sm text-slate-100 flex items-center gap-1.5">
                      {match.homeCandidate.name}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">
                      {match.homeCandidate.neighborhood} &bull; {match.homeCandidate.beds}b / {match.homeCandidate.baths}b &bull; {match.homeCandidate.sqft} sqft
                    </p>
                  </div>
                  <span className="text-sm font-bold text-amber-400 font-mono pl-3 shrink-0">
                    {price}
                  </span>
                </div>

                <div className="mt-3.5 pt-3.5 border-t border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono uppercase bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                      Match Rating
                    </span>
                    <span className="text-xs font-bold text-slate-200 font-mono">
                      {match.aggregatedScore}%
                    </span>
                  </div>

                  {/* Commute badges indicator */}
                  <div className="flex items-center gap-2">
                    {match.commutes.map((c) => (
                      <span key={c.mode} className="text-slate-400 text-xs flex items-center gap-1 bg-slate-950 px-2 py-1 rounded">
                        {getModeIcon(c.mode)}
                        <span className="text-[10px] font-mono">{formatDuration(c.duration_seconds)}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* DETAILED ACTIVE MATCH VIEW COLUMN (7 cols) */}
      {selectedMatch ? (
        <div className="lg:col-span-7 space-y-6">
          {/* Candidate Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
            {/* Custom image background header */}
            <div className="relative h-44 bg-slate-950 overflow-hidden">
              {selectedMatch.homeCandidate.imageUrl ? (
                <img
                  src={selectedMatch.homeCandidate.imageUrl}
                  alt={selectedMatch.homeCandidate.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-80"
                />
              ) : (
                <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                  <span className="text-slate-500">Exterior visual unavailable</span>
                </div>
              )}
              {/* Overlay with details */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent flex flex-col justify-end p-4">
                <div className="flex justify-between items-end">
                  <div>
                    <span className="text-[10px] font-mono bg-amber-500 text-slate-950 font-bold px-2 py-0.5 rounded uppercase">
                      Selected Candidate
                    </span>
                    <h2 className="text-lg font-bold text-white mt-1">
                      {selectedMatch.homeCandidate.name}
                    </h2>
                  </div>
                  <button
                    onClick={() => onFlyTo(selectedMatch.homeCandidate.coordinates)}
                    className="flex items-center gap-1.5 bg-slate-900/90 hover:bg-slate-900 text-slate-200 hover:text-white transition px-2.5 py-1 rounded text-xs border border-slate-700 shadow font-medium"
                  >
                    <Eye className="w-3.5 h-3.5 text-sky-400" /> Focus Map
                  </button>
                </div>
              </div>
            </div>

            {/* Candidate Specs Info */}
            <div className="p-4 space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {selectedMatch.homeCandidate.features.map((feat, idx) => (
                  <span key={idx} className="text-[11px] bg-slate-800/80 text-slate-300 border border-slate-700/50 px-2 py-0.5 rounded">
                    {feat}
                  </span>
                ))}
              </div>

              {/* Rationale Match explanation */}
              <div className="p-3.5 rounded-lg bg-indigo-950/20 border border-indigo-500/10 text-xs text-indigo-300 flex gap-2.5">
                <ThumbsUp className="w-5 h-5 text-indigo-400 shrink-0" />
                <div>
                  <p className="font-semibold mb-0.5">Lifestyle Synergy Rationale:</p>
                  <p className="text-slate-300 leading-relaxed font-sans">{selectedMatch.rationale}</p>
                </div>
              </div>

              {/* Commute routing tabs */}
              <div className="border-t border-slate-800/80 pt-4">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-xs uppercase tracking-wider font-bold text-slate-400 font-mono">
                    Workplace Commute Analysis
                  </h4>
                  <div className="text-[10px] text-slate-400 font-mono bg-slate-950 px-2 py-0.5 rounded">
                    To: {selectedMatch.officeLocation.name}
                  </div>
                </div>

                {/* Commute Tabs indicators */}
                <div className="flex gap-2 p-1 bg-slate-950 rounded-lg border border-slate-800">
                  {selectedMatch.commutes.map((commute) => (
                    <button
                      key={commute.mode}
                      onClick={() => setActiveCommuteMode(commute.mode)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium uppercase font-mono transition-all ${
                        activeCommuteMode === commute.mode
                          ? "bg-slate-800 text-amber-400 shadow-sm font-bold"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {getModeIcon(commute.mode)}
                      {commute.mode}
                    </button>
                  ))}
                </div>

                {/* Active Transit Info view */}
                {selectedMatch.commutes.map((commute) => {
                  if (commute.mode !== activeCommuteMode) return null;

                  return (
                    <div key={commute.mode} className="mt-4 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                        <div className="bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-center">
                          <span className="text-[10px] text-slate-500 uppercase font-mono block">Estimated Time</span>
                          <span className="text-lg font-bold font-mono text-slate-100">{formatDuration(commute.duration_seconds)}</span>
                        </div>
                        <div className="bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-center">
                          <span className="text-[10px] text-slate-500 uppercase font-mono block">Route Distance</span>
                          <span className="text-lg font-bold font-mono text-slate-100">{formatDistance(commute.distance_meters)}</span>
                        </div>
                        <div className="bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-center">
                          <span className="text-[10px] text-slate-500 uppercase font-mono block">Optimal Departure</span>
                          <span className="text-xs font-bold font-mono text-slate-100 mt-1 block">{commute.departureWindow}</span>
                        </div>
                      </div>

                      {/* Reliability score bar */}
                      <div className={`p-3 border rounded-lg text-xs leading-relaxed flex items-center gap-2.5 ${getReliabilityColor(commute.reliabilityScore)}`}>
                        <ShieldCheck className="w-5 h-5 shrink-0" />
                        <div>
                          <p className="font-semibold">Commute Reliability: {commute.reliabilityScore}/100</p>
                          <p className="text-slate-300 pointer-events-none">{commute.congestionNotes}</p>
                        </div>
                      </div>

                      {/* Turn-by-Turn itinerary steps */}
                      <div className="bg-slate-950 border border-slate-850 p-3.5 rounded-lg">
                        <h5 className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-450 mb-2.5 border-b border-slate-800 pb-1.5 flex items-center justify-between">
                          <span>Standard GPS Commute Steps</span>
                          <span className="text-[9px] text-slate-500 font-normal normal-case">Updates modeled on regional traffic feeds</span>
                        </h5>
                        <ol className="list-decimal list-inside space-y-2 text-xs text-slate-300">
                          {commute.keySteps.map((step, idx) => (
                            <li key={idx} className="leading-relaxed hover:text-slate-150 transition-all font-sans">
                              <span className="text-slate-400 ml-1 font-sans">{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="lg:col-span-7 flex flex-col items-center justify-center p-8 bg-slate-900 border border-slate-800 rounded-xl">
          <CircleHelp className="w-12 h-12 text-slate-600 mb-2" />
          <p className="text-slate-400 text-sm">Select an candidate match to trace routes and commute steps.</p>
        </div>
      )}
    </div>
  );
};
