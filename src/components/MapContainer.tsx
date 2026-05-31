import React, { useEffect, useRef } from "react";
import L from "leaflet";
import { MapLayer, PairedMatch, LatLng } from "../types";

interface MapContainerProps {
  layers: MapLayer[];
  selectedLayerId: string;
  matches: PairedMatch[];
  selectedMatchId: string | null;
  onSelectMatch: (id: string) => void;
  focusedLocation: LatLng | null;
}

export const MapContainer: React.FC<MapContainerProps> = ({
  layers,
  selectedLayerId,
  matches,
  selectedMatchId,
  onSelectMatch,
  focusedLocation,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const geoJsonGroupRef = useRef<L.FeatureGroup | null>(null);
  const markersGroupRef = useRef<L.FeatureGroup | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Standard starting view (Seattle SLU area as base default)
    const initialLat = 47.615;
    const initialLng = -122.335;

    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng],
      zoom: 13,
      zoomControl: true,
      minZoom: 2,
    });

    // Dark sleek CartoDB basemap matching premium aesthetic
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: "abcd",
      maxZoom: 20,
    }).addTo(map);

    mapRef.current = map;
    geoJsonGroupRef.current = L.featureGroup().addTo(map);
    markersGroupRef.current = L.featureGroup().addTo(map);

    // Trigger map resize check to handle container initial loading layout shifts
    setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Sync Focus / Fly to coordinate changes
  useEffect(() => {
    if (!mapRef.current || !focusedLocation) return;
    mapRef.current.flyTo([focusedLocation.lat, focusedLocation.lng], 14, {
      duration: 1.5,
    });
  }, [focusedLocation]);

  // Sync Map Layers (GeoJSON heatmaps/choropleths)
  useEffect(() => {
    const map = mapRef.current;
    const geoGroup = geoJsonGroupRef.current;
    if (!map || !geoGroup) return;

    geoGroup.clearLayers();

    const activeLayer = layers.find((l) => l.id === selectedLayerId);
    if (!activeLayer || !activeLayer.data) return;

    // Determine colors and options for features
    const getFeatureStyle = (feature: any) => {
      const val = feature.properties[activeLayer.valueField];
      
      // Heuristic color threshold matching
      let color = activeLayer.colorScale[0];
      for (let i = 0; i < activeLayer.thresholds.length; i++) {
        if (val >= activeLayer.thresholds[i]) {
          color = activeLayer.colorScale[i + 1] || activeLayer.colorScale[i];
        }
      }

      return {
        fillColor: color,
        weight: 1.5,
        opacity: 0.8,
        color: "#475569", // Slate 600 line border
        dashArray: "3",
        fillOpacity: 0.45,
      };
    };

    const geoJsonLayer = L.geoJSON(activeLayer.data, {
      style: getFeatureStyle,
      onEachFeature: (feature, layer) => {
        // Construct visual tooltips dynamically
        let popupText = activeLayer.tooltipTemplate;
        const props = feature.properties || {};
        
        Object.keys(props).forEach((key) => {
          popupText = popupText.replace(`{${key}}`, props[key]);
        });

        layer.bindPopup(popupText);

        // Highlight features on mouseover
        layer.on({
          mouseover: (e) => {
            const l = e.target;
            l.setStyle({
              fillOpacity: 0.65,
              weight: 2.5,
              color: "#38bdf8", // Sky 400 highlight
            });
          },
          mouseout: (e) => {
            geoJsonLayer.resetStyle(e.target);
          },
        });
      },
    });

    geoGroup.addLayer(geoJsonLayer);

    // Zoom map bounds to fit the GeoJSON layers if features exist
    const bounds = geoJsonLayer.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [30, 30] });
    }
  }, [layers, selectedLayerId]);

  // Sync Point Markers (Matched Homes + Offices & routes)
  useEffect(() => {
    const map = mapRef.current;
    const markersGroup = markersGroupRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    matches.forEach((match) => {
      const isSelected = selectedMatchId === match.id;
      const homeCoords = match.homeCandidate.coordinates;
      const officeCoords = match.officeLocation.coordinates;

      // Beautiful Custom SVG icons for our Home candidate points
      const homeSvg = `
        <div class="relative flex items-center justify-center">
          <div class="absolute h-8 w-8 animate-ping rounded-full ${isSelected ? "bg-amber-400/20" : "bg-sky-400/10"} opacity-75"></div>
          <div class="relative flex h-9 w-9 items-center justify-center rounded-lg border-2 ${
            isSelected ? "border-amber-400 bg-slate-900 text-amber-400 shadow-amber-500/40" : "border-slate-700 bg-slate-800 text-slate-300"
          } transition-all duration-300 shadow-md">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
          </div>
        </div>
      `;

      // Workplace target indicator SVG
      const officeSvg = `
        <div class="relative flex items-center justify-center">
          <div class="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-700 bg-rose-950/90 text-rose-400 shadow-rose-900/50 shadow-md">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
            </svg>
          </div>
        </div>
      `;

      // Wrap icons using Leaflet's divIcon
      const homeIcon = L.divIcon({
        html: homeSvg,
        className: "custom-leaflet-icon",
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const officeIcon = L.divIcon({
        html: officeSvg,
        className: "custom-leaflet-icon",
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      // Create home marker with descriptive details
      const homeMarker = L.marker([homeCoords.lat, homeCoords.lng], { icon: homeIcon })
        .bindPopup(`
          <div class="text-xs space-y-1 p-0.5">
            <span class="text-[10px] font-mono tracking-wider bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded uppercase font-semibold">Matched Home Match</span>
            <h4 class="font-bold text-sm text-slate-100 mt-1">${match.homeCandidate.name}</h4>
            <p class="text-slate-300 font-medium text-xs">${match.homeCandidate.neighborhood} &bull; ${match.homeCandidate.priceEstimate}</p>
            <p class="text-slate-400">${match.homeCandidate.beds}Beds / ${match.homeCandidate.baths}Baths &bull; ${match.homeCandidate.sqft} sqft</p>
          </div>
        `)
        .on("click", () => {
          onSelectMatch(match.id);
        });

      // Create workplace indicator marker
      const officeMarker = L.marker([officeCoords.lat, officeCoords.lng], { icon: officeIcon })
        .bindPopup(`
          <div class="text-xs p-0.5">
            <span class="text-[10px] font-mono tracking-wider bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded uppercase font-semibold">Target Workplace</span>
            <h4 class="font-bold text-sm text-slate-100 mt-1">${match.officeLocation.name}</h4>
            <p class="text-slate-300 text-xs mt-0.5">${match.officeLocation.address}</p>
          </div>
        `);

      markersGroup.addLayer(homeMarker);
      markersGroup.addLayer(officeMarker);

      // If the match card is selected, draw transit route vector polylines connecting Home and Office
      if (isSelected) {
        // Draw simple curved commute arc representing commute pathway
        const pointList = [
          [homeCoords.lat, homeCoords.lng],
          [officeCoords.lat, officeCoords.lng],
        ] as L.LatLngExpression[];

        const polyline = L.polyline(pointList, {
          color: "#fbbf24", // Amber yellow path
          weight: 3.5,
          opacity: 0.85,
          dashArray: "4 8",
          lineCap: "round",
        });

        // Add to group with simple glow visual sublayer
        const glowLine = L.polyline(pointList, {
          color: "#fbbf24",
          weight: 8,
          opacity: 0.35,
        });

        markersGroup.addLayer(glowLine);
        markersGroup.addLayer(polyline);
      }
    });

    // Fit markers into visible screen bounds if they exist and are selected
    if (selectedMatchId) {
      const activeMatch = matches.find((m) => m.id === selectedMatchId);
      if (activeMatch) {
        const bounds = L.latLngBounds([
          [activeMatch.homeCandidate.coordinates.lat, activeMatch.homeCandidate.coordinates.lng],
          [activeMatch.officeLocation.coordinates.lat, activeMatch.officeLocation.coordinates.lng],
        ]);
        map.fitBounds(bounds, { padding: [60, 60], maxZoom: 15 });
      }
    }
  }, [matches, selectedMatchId]);

  const activeLayer = layers.find((l) => l.id === selectedLayerId);

  return (
    <div className="relative h-full w-full flex flex-col">
      {/* Container holding Leaflet rendering node */}
      <div id="realtor-map" ref={mapContainerRef} className="h-full w-full rounded-xl overflow-hidden border border-slate-800" />

      {/* Floating Dynamic Legend overlay */}
      {activeLayer && activeLayer.legend && (
        <div className="absolute bottom-4 right-4 z-50 bg-slate-900/90 backdrop-blur border border-slate-700 p-3 rounded-lg max-w-xs shadow-xl pointer-events-auto">
          <h4 className="text-xs font-semibold text-slate-200 tracking-wider mb-2 uppercase font-sans">
            {activeLayer.legend.title}
          </h4>
          <div className="space-y-1.5">
            {activeLayer.legend.labels.map((label, index) => (
              <div key={index} className="flex items-center text-[11px] text-slate-300">
                <span
                  className="w-4 h-2.5 rounded-sm mr-2 block shrink-0"
                  style={{ backgroundColor: activeLayer.legend.colors[index] }}
                />
                <span className="font-sans">{label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
