import React, { useState } from "react";
import { PropertyListing } from "../types";
import { Sparkles, CheckSquare, EyeOff, LayoutGrid, Award, Info, FileEdit, ShieldAlert } from "lucide-react";

interface ListingGeneratorProps {
  listing: PropertyListing | null;
}

export const ListingGenerator: React.FC<ListingGeneratorProps> = ({ listing }) => {
  const [activeTone, setActiveTone] = useState<'market' | 'lifestyle' | 'luxury'>('lifestyle');

  if (!listing) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-slate-400 font-sans">
        <p>No listing generated. Run an AI analyze scan or select a default preset.</p>
      </div>
    );
  }

  // Get selected tone descriptions
  const title = listing.title;
  const shortDesc = listing.shortDescription[activeTone];
  const longDesc = listing.longDescription[activeTone];

  return (
    <div className="space-y-6 font-sans">
      {/* Title & Tone Select Bar */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider bg-slate-800 text-amber-400 border border-slate-700 px-2 py-0.5 rounded font-bold">
              AI Generated Listing Draft
            </span>
            <h2 className="text-xl md:text-2xl font-serif text-slate-150 tracking-tight font-extrabold font-sans">
              {title}
            </h2>
          </div>

          {/* Tone Selector Button Group */}
          <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-805 rounded-lg shrink-0 w-full md:w-auto">
            {(['market', 'lifestyle', 'luxury'] as const).map((tone) => (
              <button
                key={tone}
                onClick={() => setActiveTone(tone)}
                className={`flex-1 md:flex-none text-xs px-3 py-1.5 rounded-md font-mono transition-all font-semibold uppercase ${
                  activeTone === tone
                    ? "bg-slate-800 text-amber-400 shadow font-bold"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {tone}
              </button>
            ))}
          </div>
        </div>

        {/* Narrative Box */}
        <div className="space-y-3.5 pt-1.5 border-t border-slate-800/60 leading-relaxed text-sm">
          <p className="font-semibold text-slate-200 border-l-2 border-amber-500 pl-3 italic text-xs leading-normal">
            "{shortDesc}"
          </p>
          <div className="text-slate-350 space-y-3 prose prose-invert max-w-none text-xs leading-relaxed font-sans">
            {longDesc.split('\n\n').map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </div>

      {/* Highlights & Core Specs Details (Bento side-by-side) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Core Specs Facts Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-md">
          <div className="p-4 border-b border-slate-800 bg-slate-900/60 flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
              Property Specs & Fact Sheet
            </h3>
          </div>
          <div className="p-4 divide-y divide-slate-800/60 text-xs">
            <div className="flex justify-between py-2.5">
              <span className="text-slate-450">Suggested Target Listing Price</span>
              <span className="font-mono font-bold text-amber-400 text-sm">
                {listing.specs.priceSuggested} {listing.specs.currency}
              </span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-slate-450">Suggested Price Confidence</span>
              <span className="font-mono text-slate-200 font-semibold">{listing.specs.confidenceScore}%</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-slate-450">Beds / Baths Layout</span>
              <span className="text-slate-200 font-semibold">{listing.specs.bedrooms} Beds / {listing.specs.bathrooms} Baths</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-slate-450">Interior Floor Size</span>
              <span className="font-mono text-slate-300">{listing.specs.sqft.toLocaleString()} sqft</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-slate-450">Lot Dimensions / Partition</span>
              <span className="text-slate-300">{listing.specs.lotSize}</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-slate-450">Constructed / Finalized Year</span>
              <span className="font-mono text-slate-300">{listing.specs.yearBuilt}</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-slate-450">HVAC Climatizer Systems</span>
              <span className="text-slate-300 truncate max-w-[200px]" title={listing.specs.heatingCooling}>
                {listing.specs.heatingCooling}
              </span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-slate-450">Deeded Parking Utility</span>
              <span className="text-slate-300 truncate max-w-[200px]" title={listing.specs.parking}>
                {listing.specs.parking}
              </span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-slate-450">Primary Energy Certificate</span>
              <span className="text-emerald-400 font-medium flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                {listing.specs.energyCert}
              </span>
            </div>
          </div>
        </div>

        {/* Bullet Bullet High Points Listing */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-md flex flex-col justify-between">
          <div>
            <div className="p-4 border-b border-slate-800 bg-slate-900/60 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                Listing Highlight Features (AI Extracted)
              </h3>
            </div>
            <div className="p-4">
              <ul className="space-y-2.5 text-xs text-slate-300">
                {listing.highlights.map((hlt, idx) => (
                  <li key={idx} className="flex items-start gap-2 pt-0.5">
                    <span className="text-amber-500 font-extrabold shrink-0 mt-0.5">&bull;</span>
                    <span className="leading-relaxed font-sans">{hlt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-slate-950 p-3.5 border-t border-slate-800/80 text-[11px] text-slate-400 leading-normal">
            <strong>Suggested Pricing Rationale:</strong> {listing.suggestedPriceRationale}
          </div>
        </div>
      </div>

      {/* AI Photo Processing Visual Inspection Room Diagnoses */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-slate-900/60">
          <h3 className="text-xs font-bold text-slate-105 uppercase tracking-wider">
            AI Photo inspection details & Staging audit
          </h3>
        </div>
        <div className="p-4 divide-y divide-slate-800/60 space-y-4">
          {listing.photoCaptions.map((photo, i) => (
            <div key={i} className={`flex flex-col md:flex-row gap-4 text-xs ${i > 0 ? "pt-4" : ""}`}>
              {/* Fake visual thumbnail representation */}
              <div className="w-full md:w-32 h-24 bg-slate-950 border border-slate-800 rounded-md flex flex-col items-center justify-center shrink-0">
                <span className="font-mono text-slate-500 font-semibold uppercase text-[10px]">{photo.filename}</span>
                <span className="text-[10px] text-slate-600 bg-slate-900 px-1.5 py-0.5 mt-1 rounded text-center">
                  {photo.detectedRoom}
                </span>
              </div>

              {/* Analysis captions and staging advices */}
              <div className="space-y-2 flex-grow">
                <div>
                  <h4 className="font-bold text-xs text-slate-150">Visual Caption</h4>
                  <p className="text-slate-350 italic">"{photo.caption}"</p>
                </div>

                {photo.issuesDetected.length > 0 && (
                  <div className="flex items-center gap-1.5 text-rose-450 bg-rose-500/5 p-1.5 rounded border border-rose-500/10 text-[11px]">
                    <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0" />
                    <strong>Detected Issue: </strong>
                    <span className="text-slate-300 font-medium">{photo.issuesDetected.join(", ")}</span>
                  </div>
                )}

                <div>
                  <h4 className="font-bold text-[10px] uppercase text-sky-400 font-mono tracking-wider">Recommended Staging Advice:</h4>
                  <ul className="list-disc list-inside text-slate-300 space-y-1 mt-1 text-[11px]">
                    {photo.stagingTips.map((tip, idx) => (
                      <li key={idx} className="font-sans leading-relaxed">{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Voice Notes Extraction Metrics Block */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left half: original voice script */}
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">
            Voice Note Transcript Speech-to-Text
          </h4>
          <blockquote className="bg-slate-950 border-l border-slate-700 p-3 rounded-r text-xs italic text-slate-300 leading-relaxed font-sans">
            "{listing.voiceNotesTranscript}"
          </blockquote>
        </div>

        {/* Right half: extracted attributes */}
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">
            Fact extraction registry
          </h4>
          <ul className="space-y-1.5 text-xs text-slate-350">
            {listing.extractedFacts.map((fact, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="font-sans">{fact}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Legal Checklist, General PII Security and Syndication codes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Verification Checklists (Col 1) */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-3">
          <div className="flex items-center gap-1.5 text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-slate-800 pb-2">
            <CheckSquare className="w-4 h-4 text-sky-400" />
            Verification Checklist
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {listing.requiredVerificationChecklist.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 font-sans leading-relaxed">
                <input type="checkbox" className="mt-1 accent-amber-500 rounded text-slate-900 shadow shrink-0" readOnly checked />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Security & GDPR redactions (Col 2) */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-3">
          <div className="flex items-center gap-1.5 text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-slate-800 pb-2">
            <EyeOff className="w-4 h-4 text-emerald-400" />
            Privacy / Redact Diagnostics
          </div>
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between items-center bg-slate-950 p-2 rounded">
              <span className="text-slate-400">Unfiltered PII detected</span>
              <span className={`px-1.5 py-0.5 text-[10px] font-mono rounded font-medium ${listing.privacyFlags.hasPII ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"}`}>
                {listing.privacyFlags.hasPII ? "PII FLAGGED" : "CLEAN LIST"}
              </span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed font-sans">
              {listing.privacyFlags.piiDetails || "Autonomous image scan confirms zero localized license plates, family faces, or personal bank envelopes appear in custom user staging photos."}
            </p>
          </div>
        </div>

        {/* Syndication snippet (Col 3) */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-3">
          <div className="flex items-center gap-1.5 text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-slate-800 pb-2">
            <FileEdit className="w-4 h-4 text-amber-400" />
            Social Syndication Code
          </div>
          <div className="space-y-2.5 text-xs font-sans">
            <div className="bg-slate-950 border border-slate-850 p-2.5 rounded text-[11px] font-mono text-slate-300 select-all leading-normal cursor-pointer" title="Click to copy snippet">
              {listing.publishingRecommendations.syndicationSnippet}
            </div>
            <div className="text-[10px] text-slate-400 space-y-1">
              <p><strong>Suggested Channels:</strong> {listing.publishingRecommendations.platforms.join(", ")}</p>
              <p><strong>Distribution Peak:</strong> {listing.publishingRecommendations.bestTimes}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
