"use client";

import React, { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type LType from "leaflet";
import { ExternalLink, MapPin, RotateCcw, Truck } from "lucide-react";

interface LocationPin {
  id: string;
  name: string;
  badge: string;
  role: string;
  description: string;
  lat: number;
  lng: number;
  isHQ?: boolean;
}

const LOCATIONS: LocationPin[] = [
  {
    id: "erode",
    name: "Erode",
    badge: "Central HQ",
    role: "Main Wholesale Distribution Hub",
    description: "Karungalpalayam central warehouse — daily bulk order dispatches.",
    lat: 11.341,
    lng: 77.7172,
    isHQ: true,
  },
  {
    id: "coimbatore",
    name: "Coimbatore",
    badge: "Daily Supply",
    role: "Canteen & Commercial Kitchens",
    description: "Direct wholesale grocery supply to colleges, canteens & industries.",
    lat: 11.0168,
    lng: 76.9558,
  },
  {
    id: "tirupur",
    name: "Tirupur",
    badge: "Daily Supply",
    role: "Textile Mills & Food Centers",
    description: "Bulk dals, spices, rice and oils delivered daily to mills & canteens.",
    lat: 11.1085,
    lng: 77.3411,
  },
  {
    id: "salem",
    name: "Salem",
    badge: "Daily Supply",
    role: "Wholesale Markets & Retailers",
    description: "Supplying bulk grocery essentials, dry fruits & spices across Salem.",
    lat: 11.6643,
    lng: 78.146,
  },
  {
    id: "namakkal",
    name: "Namakkal",
    badge: "Daily Supply",
    role: "Institutions & Catering Units",
    description: "Regular wholesale deliveries to schools, colleges & mess kitchens.",
    lat: 11.2189,
    lng: 78.1674,
  },
];

function createPinHtml(loc: LocationPin, isSelected: boolean): string {
  const pillStyle = isSelected
    ? "background:#111827;color:#ffffff;border:2px solid #10b981;transform:scale(1.06);"
    : "background:rgba(255,255,255,0.96);color:#111827;border:1px solid #d1d5db;";
  const starHtml = loc.isHQ
    ? `<span style="position:absolute;top:-4px;right:-6px;width:15px;height:15px;border-radius:9999px;background:#fbbf24;color:#451a03;font-size:9px;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 3px rgba(0,0,0,0.3);">★</span>`
    : "";

  return `
    <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;transform:translate(-50%,-100%);">
      <div style="position:relative;display:inline-flex;align-items:center;justify-content:center;filter:drop-shadow(0 3px 5px rgba(0,0,0,0.35));">
        <svg width="30" height="40" viewBox="0 0 34 46" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M17 0C7.61116 0 0 7.61116 0 17C0 29.75 17 46 17 46C17 46 34 29.75 34 17C34 7.61116 26.3888 0 17 0Z" fill="${
            isSelected ? "#b91c1c" : "#ef4444"
          }" stroke="#ffffff" stroke-width="2"/>
          <circle cx="17" cy="16" r="6" fill="#ffffff"/>
          <circle cx="17" cy="16" r="2.8" fill="#dc2626"/>
        </svg>
        ${starHtml}
      </div>
      <div style="margin-top:2px;white-space:nowrap;border-radius:6px;padding:1px 7px;font-size:11px;font-weight:800;line-height:1.35;box-shadow:0 2px 5px rgba(0,0,0,0.22);${pillStyle}">
        ${loc.name}
      </div>
    </div>
  `;
}

export default function SupplyMap() {
  const [activeLoc, setActiveLoc] = useState<LocationPin>(LOCATIONS[0]);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LType.Map | null>(null);
  const leafletRef = useRef<typeof LType | null>(null);
  const markersRef = useRef<Map<string, LType.Marker>>(new Map());
  const boundsRef = useRef<LType.LatLngBounds | null>(null);

  const googleMapsUrl =
    "https://www.google.com/maps/dir/Coimbatore,+Tamil+Nadu/Tiruppur,+Tamil+Nadu/Erode,+Tamil+Nadu/Salem,+Tamil+Nadu/Namakkal,+Tamil+Nadu";

  useEffect(() => {
    let cancelled = false;

    async function initMap() {
      const container = mapContainerRef.current;
      if (!container || mapInstanceRef.current) return;

      const L = (await import("leaflet")).default;
      if (cancelled || !mapContainerRef.current) return;

      leafletRef.current = L;

      const map = L.map(container, {
        center: [11.28, 77.62],
        zoom: 9,
        zoomControl: true,
        scrollWheelZoom: false,
      });
      mapInstanceRef.current = map;

      // Primary real Google Maps road layer with automatic OpenStreetMap fallback
      let googleTileErrors = 0;
      let switchedToFallback = false;

      const googleLayer = L.tileLayer(
        "https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}",
        {
          subdomains: ["0", "1", "2", "3"],
          maxZoom: 18,
          attribution: "Map data &copy; Google",
        }
      );

      googleLayer.on("tileerror", () => {
        googleTileErrors += 1;
        if (!switchedToFallback && googleTileErrors >= 3) {
          switchedToFallback = true;
          if (map.hasLayer(googleLayer)) {
            map.removeLayer(googleLayer);
          }
          L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 18,
            attribution: "&copy; OpenStreetMap contributors",
          }).addTo(map);
        }
      });

      googleLayer.addTo(map);

      // Subtle dashed supply routes radiating from Erode HQ to each city
      const hq = LOCATIONS[0];
      LOCATIONS.slice(1).forEach((loc) => {
        L.polyline(
          [
            [hq.lat, hq.lng],
            [loc.lat, loc.lng],
          ],
          {
            color: "#059669",
            weight: 2.2,
            opacity: 0.55,
            dashArray: "6 6",
          }
        ).addTo(map);
      });

      // Add real geographic Red Pin markers for all 5 locations
      const bounds = L.latLngBounds(LOCATIONS.map((l) => [l.lat, l.lng]));
      boundsRef.current = bounds;

      LOCATIONS.forEach((loc) => {
        const icon = L.divIcon({
          className: "supply-pin-marker",
          html: createPinHtml(loc, loc.id === activeLoc.id),
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });

        const marker = L.marker([loc.lat, loc.lng], {
          icon,
          zIndexOffset: loc.id === activeLoc.id ? 500 : loc.isHQ ? 200 : 100,
        }).addTo(map);

        marker.bindTooltip(
          `<strong>${loc.name}</strong> (${loc.badge})<br/>${loc.role}`,
          { direction: "top", offset: [0, -42] }
        );

        marker.on("click", () => {
          setActiveLoc(loc);
          map.panTo([loc.lat, loc.lng], { animate: true });
        });

        markersRef.current.set(loc.id, marker);
      });

      map.fitBounds(bounds, { padding: [48, 48] });
    }

    initMap();

    return () => {
      cancelled = true;
      markersRef.current.clear();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refresh marker highlight styling whenever activeLoc changes
  useEffect(() => {
    const L = leafletRef.current;
    if (!L) return;

    LOCATIONS.forEach((loc) => {
      const marker = markersRef.current.get(loc.id);
      if (!marker) return;
      const isSelected = loc.id === activeLoc.id;
      marker.setIcon(
        L.divIcon({
          className: "supply-pin-marker",
          html: createPinHtml(loc, isSelected),
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        })
      );
      marker.setZIndexOffset(isSelected ? 500 : loc.isHQ ? 200 : 100);
    });
  }, [activeLoc]);

  const handleSelectCity = (loc: LocationPin) => {
    setActiveLoc(loc);
    const map = mapInstanceRef.current;
    if (map) {
      map.setView([loc.lat, loc.lng], 11, { animate: true });
    }
  };

  const handleResetView = () => {
    const map = mapInstanceRef.current;
    const bounds = boundsRef.current;
    if (map && bounds) {
      map.fitBounds(bounds, { padding: [48, 48], animate: true });
    }
  };

  return (
    <div className="card overflow-hidden border border-brand-line shadow-card bg-white">
      {/* Title Header */}
      <div className="border-b border-brand-line bg-gradient-to-r from-emerald-50/80 via-white to-brand-cream/60 p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100 text-red-600">
                <MapPin className="h-3.5 w-3.5 fill-red-600" />
              </span>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Distribution Network
              </p>
            </div>
            <h3 className="mt-1 text-xl sm:text-2xl font-extrabold text-brand-ink">
              We Are Supply Across
            </h3>
            <p className="mt-0.5 text-xs text-brand-muted">
              Live pinned wholesale coverage across Coimbatore, Tirupur, Erode, Salem &amp; Namakkal
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetView}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-brand-line bg-white px-3 py-1.5 text-xs font-semibold text-brand-ink shadow-sm transition hover:border-brand-green hover:text-brand-green"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Show All 5 Pins
          </button>
        </div>
      </div>

      {/* Real Interactive Map Container */}
      <div className="relative aspect-[4/3] w-full bg-gray-100 sm:aspect-[16/10]">
        <div
          ref={mapContainerRef}
          className="h-full w-full z-0"
          aria-label="Real distribution map pinning Coimbatore, Tirupur, Erode, Salem, and Namakkal"
        />

        <div className="pointer-events-none absolute left-12 top-3 z-[400] hidden sm:block">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-brand-line bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-ink shadow-sm backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span>5 Active Supply Hubs Pinned</span>
          </div>
        </div>

        <div className="absolute bottom-6 right-3 z-[400]">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-brand-ink shadow-md border border-brand-line hover:text-brand-green transition"
          >
            <span>Open Route in Google Maps</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Interactive Location Information Card */}
      <div className="border-t border-brand-line bg-gradient-to-r from-brand-mist/50 via-white to-brand-cream/50 p-4">
        {/* District Selector Chips */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          <span className="text-xs font-bold text-brand-muted mr-1">Pinned Locations:</span>
          {LOCATIONS.map((loc) => {
            const isSelected = activeLoc.id === loc.id;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleSelectCity(loc)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  isSelected
                    ? "bg-brand-green text-white shadow-sm ring-1 ring-brand-green"
                    : "border border-brand-line bg-white text-brand-ink hover:border-emerald-300"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {loc.name}
                {loc.isHQ && <span className="text-[10px] text-amber-500 font-bold">★</span>}
              </button>
            );
          })}
        </div>

        {/* Selected Location Info Box */}
        <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 border border-red-200">
              <MapPin className="h-5 w-5 fill-red-600" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-sm font-bold text-brand-ink">{activeLoc.name}</h4>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    activeLoc.isHQ
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {activeLoc.badge}
                </span>
                <span className="text-[11px] font-medium text-brand-muted">
                  · {activeLoc.role}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-brand-muted">
                {activeLoc.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 border-t sm:border-t-0 sm:border-l border-brand-line pt-2 sm:pt-0 sm:pl-4">
            <Truck className="h-4 w-4 text-emerald-700 shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-brand-ink">Daily Wholesale Dispatch</span>
              <p className="text-[11px] text-brand-muted">Within 24 Hours Delivery</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
