import React from "react";
import { MarketAnalysisReport } from "../types";
import { TrendingUp, AlertTriangle, ShieldCheck, MapPin, Calendar, CircleDollarSign } from "lucide-react";

interface MarketReportViewProps {
  report: MarketAnalysisReport | null;
}

export const MarketReportView: React.FC<MarketReportViewProps> = ({ report }) => {
  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-slate-400 font-sans">
        <p>No market analytics available. Select a preset or request an AI scan.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* High level info grids */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Confidence rating component */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Intelligence Accuracy
            </div>
            <h3 className="text-3xl font-bold text-slate-100 font-mono">
              {report.confidenceScore}%
            </h3>
          </div>
          <div className="mt-3">
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${report.confidenceScore}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
              Based on active regional MLS comps registries, local public tax schedules, and validated transit times.
            </p>
          </div>
        </div>

        {/* Hottest subpocket */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center gap-2 text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            Hottest Subpocket
          </div>
          <h3 className="text-xl font-bold text-slate-100 leading-tight">
            {report.citySummary.hottest}
          </h3>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            Leading the region in list-to-sale velocity (avg days on market) and year-over-year rental returns.
          </p>
        </div>

        {/* Risk factors block */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center gap-2 text-rose-400 text-xs uppercase tracking-wider font-semibold mb-1">
            <AlertTriangle className="w-4 h-4" />
            Risk Factors
          </div>
          <p className="text-xs text-slate-300 line-clamp-3">
            {report.citySummary.riskFactors}
          </p>
        </div>
      </div>

      {/* Urban Profiles Tables */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        <div className="p-4 border-b border-slate-800 bg-slate-900/60 flex justify-between items-center">
          <h3 className="text-sm font-bold text-slate-100 tracking-wide uppercase">
            Neighborhood Micro-Markets
          </h3>
          <span className="text-[10px] text-slate-400 font-mono bg-slate-800 px-2 py-0.5 rounded">
            Updated: {report.timestamp}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-400 font-mono uppercase tracking-[0.05em] border-b border-slate-800 text-[10px]">
                <th className="p-4 font-semibold">Neighborhood</th>
                <th className="p-4 font-semibold">Median Price</th>
                <th className="p-4 font-semibold">1Y Change</th>
                <th className="p-4 font-semibold">5Y Growth</th>
                <th className="p-4 font-semibold">Avg DOM</th>
                <th className="p-4 font-semibold">Rental Yield</th>
                <th className="p-4 font-semibold">Typical Buyer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {report.neighborhoodProfiles.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-800/20 transition-all">
                  <td className="p-4 font-semibold text-slate-100">{item.name}</td>
                  <td className="p-4 font-mono">{item.medianPrice}</td>
                  <td className="p-4 text-emerald-400 font-mono">{item.priceChange1Y}</td>
                  <td className="p-4 text-emerald-500 font-mono">{item.priceChange5Y}</td>
                  <td className="p-4 font-mono">{item.avgDaysOnMarket} days</td>
                  <td className="p-4 text-amber-400 font-mono">{item.rentalYield}</td>
                  <td className="p-4 text-slate-400 leading-normal max-w-xs truncate" title={item.typicalBuyer}>
                    {item.typicalBuyer}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommended Strategy Insight Block */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-950 border border-slate-800 p-5 rounded-xl space-y-2">
        <h3 className="text-xs uppercase tracking-wider font-bold text-sky-400 font-sans">
          Recommended Buyer Strategy
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          {report.citySummary.strategy}
        </p>
        <div className="pt-2 border-t border-slate-800/80 flex flex-col md:flex-row gap-3 justify-between text-[11px] text-slate-400 font-mono">
          <span><strong>Broad Core Trend:</strong> {report.citySummary.trends}</span>
          <span className="text-yellow-600 font-medium">Cooling Pockets: {report.citySummary.cooling}</span>
        </div>
      </div>

      {/* Comparable Sales Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-md">
        <div className="p-4 border-b border-slate-800 bg-slate-900/60">
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
            Comparable Sales & Adjustments Breakdown (Market Comps)
          </h3>
        </div>
        <div className="p-1">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3">
            {report.comps.map((comp, idx) => (
              <div key={idx} className="bg-slate-950 border border-slate-800/80 p-3.5 rounded-lg space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-bold text-slate-100 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      {comp.name}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono shrink-0">
                      {comp.distance} away
                    </span>
                  </div>
                  <div className="flex gap-4 mt-2.5 text-[11px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      {comp.saleDate}
                    </span>
                    <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                      <CircleDollarSign className="w-3 h-3" />
                      {comp.salePrice}
                    </span>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-800/60 space-y-1.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-500 uppercase font-mono">Index Adjustments</span>
                    <span className="text-slate-300 bg-slate-900 px-1.5 py-0.5 rounded font-mono truncate max-w-[150px]" title={comp.adjustments}>
                      {comp.adjustments}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Net Comp Price</span>
                    <span className="text-amber-400 font-mono font-bold">{comp.netSuggestedPrice}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sources & Citations */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center text-[10px] font-mono text-slate-500 bg-slate-950 p-3 rounded-lg border border-slate-900 gap-2">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <strong>Data Sources utilized:</strong>
          {report.dataSources.map((src, i) => (
            <span key={i} className="underline decoration-slate-800">{src}</span>
          ))}
        </div>
        <span>Data verified as of May 31, 2026</span>
      </div>
    </div>
  );
};
