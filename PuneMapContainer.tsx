/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { PuneLocation } from '../types';
import { PUNE_PRESET_LOCATIONS, calculatePuneGeodesicDistance } from '../data';
import { 
  MapPin, 
  Navigation, 
  Map as MapIcon, 
  Building 
} from 'lucide-react';

const MAPS_API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const isApiActive = Boolean(MAPS_API_KEY) && MAPS_API_KEY !== 'YOUR_API_KEY' && MAPS_API_KEY.trim().length > 10;

interface PuneMapContainerProps {
  pickupLocation: { name: string; lat: number; lng: number } | null;
  dropoffLocation: { name: string; lat: number; lng: number } | null;
  onSetPickup: (loc: { name: string; lat: number; lng: number }) => void;
  onSetDropoff: (loc: { name: string; lat: number; lng: number }) => void;
  onRouteCalculated: (kms: number) => void;
  isCustomManualMode: boolean;
  manualKms: number;
}

function LiveRoutesHelper({
  pickupLoc,
  dropoffLoc,
  onRouteDistance
}: {
  pickupLoc: { lat: number; lng: number } | null;
  dropoffLoc: { lat: number; lng: number } | null;
  onRouteDistance: (kms: number) => void;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);

  useEffect(() => {
    if (!routesLib || !map || !pickupLoc || !dropoffLoc) return;

    polylinesRef.current.forEach(p => p.setMap(null));
    polylinesRef.current = [];

    const origin = { lat: pickupLoc.lat, lng: pickupLoc.lng };
    const destination = { lat: dropoffLoc.lat, lng: dropoffLoc.lng };

    routesLib.Route.computeRoutes({
      origin,
      destination,
      travelMode: 'DRIVING',
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    }).then(({ routes }) => {
      if (routes?.[0]) {
        const newPolylines = routes[0].createPolylines();
        newPolylines.forEach(polyline => {
          polyline.setOptions({
            strokeColor: '#ef4444', 
            strokeOpacity: 0.9,
            strokeWeight: 5
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (routes[0].viewport) {
          map.fitBounds(routes[0].viewport);
        }

        if (routes[0].distanceMeters) {
          const finalKms = parseFloat((routes[0].distanceMeters / 1000).toFixed(1));
          onRouteDistance(finalKms);
        }
      }
    }).catch(err => {
      console.warn("Falling back to mathematical distance", err);
      const direct = calculatePuneGeodesicDistance(pickupLoc, dropoffLoc);
      onRouteDistance(direct);
    });

    return () => {
      polylinesRef.current.forEach(p => p.setMap(null));
    };
  }, [routesLib, map, pickupLoc, dropoffLoc]);

  return null;
}

export default function PuneMapContainer({
  pickupLocation,
  dropoffLocation,
  onSetPickup,
  onSetDropoff,
  onRouteCalculated,
  isCustomManualMode,
  manualKms
}: PuneMapContainerProps) {
  const [accentedLocation, setAccentedLocation] = useState<PuneLocation | null>(null);
  const [showKeyInstructions, setShowKeyInstructions] = useState(false);

  const renderPuneFallbackSim = () => {
    const minLat = Math.min(pickupLocation?.lat ?? 18.44, dropoffLocation?.lat ?? 18.64) - 0.05;
    const maxLat = Math.max(pickupLocation?.lat ?? 18.44, dropoffLocation?.lat ?? 18.64) + 0.05;
    const minLng = Math.min(pickupLocation?.lng ?? 73.72, dropoffLocation?.lng ?? 73.93) - 0.05;
    const maxLng = Math.max(pickupLocation?.lng ?? 73.72, dropoffLocation?.lng ?? 73.93) + 0.05;

    const projectToPercent = (lat: number, lng: number) => {
      const x = ((lng - minLng) / (maxLng - minLng)) * 100;
      const y = (1 - (lat - minLat) / (maxLat - minLat)) * 100;
      return { x: Math.max(15, Math.min(85, x)), y: Math.max(15, Math.min(85, y)) };
    };

    if (showKeyInstructions) {
      return (
        <div id="pune-key-setup-canvas" className="w-[100%] h-[100%] bg-white p-5 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-3.5 text-xs text-slate-700">
            <h5 className="font-bold text-slate-900 border-b pb-2 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-600 block" />
              How to Connect Your Google Cloud API Key
            </h5>
            <p className="leading-relaxed">
              Your Google Cloud project <strong className="text-rose-600">Urgecare</strong> can easily connect to this app! It does not matter if your emails are different.
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[11px] text-slate-600">
              <li>
                In your Google Cloud Console, click on <strong className="text-slate-800">APIs & Services</strong>.
              </li>
              <li>
                Click <strong className="text-slate-800">+ Enable APIs & Services</strong> at the top. Enable these two APIs:
                <ul className="list-disc list-inside pl-4 mt-0.5 space-y-0.5 text-slate-500">
                  <li>Maps JavaScript API</li>
                  <li>Routes API</li>
                </ul>
              </li>
              <li>
                Go to the <strong className="text-slate-800">Credentials</strong> tab in the left sidebar, click <strong className="text-slate-800">+ Create Credentials</strong>, and select <strong className="text-slate-800">API Key</strong>.
              </li>
              <li>
                Copy the key and click the <strong className="text-slate-800">Settings (⚙️ Gear Icon)</strong> in the top-right corner of this AI Studio window.
              </li>
              <li>
                Select <strong className="text-slate-800">Secrets</strong>, add <code className="bg-slate-100 px-1 font-mono rounded">GOOGLE_MAPS_PLATFORM_KEY</code>, paste your key, and press Enter!
              </li>
            </ol>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowKeyInstructions(false)}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 rounded-lg text-xs"
            >
              Back to Map Simulator
            </button>
          </div>
        </div>
      );
    }

    return (
      <div id="pune-mock-canvas" className="w-[100%] h-[100%] bg-slate-50 flex flex-col justify-between relative overflow-hidden">
        {/* Simple grid background */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-40 bg-[linear-gradient(rgba(148,163,184,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.1)_1px,transparent_1px)] bg-[size:20px_20px]" />

        <svg id="fallback-svg-grid-lines" className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 100 100" preserveAspectRatio="none">
          {pickupLocation && dropoffLocation && (
            (() => {
              const p1 = projectToPercent(pickupLocation.lat, pickupLocation.lng);
              const p2 = projectToPercent(dropoffLocation.lat, dropoffLocation.lng);
              return (
                <>
                  <line 
                    x1={p1.x} y1={p1.y} 
                    x2={p2.x} y2={p2.y} 
                    stroke="#f43f5e" 
                    strokeWidth="2" 
                    strokeOpacity="0.8"
                  />
                  <line 
                    x1={p1.x} y1={p1.y} 
                    x2={p2.x} y2={p2.y} 
                    stroke="#dc2626" 
                    strokeWidth="1.5" 
                    strokeDasharray="4,4"
                  />
                </>
              );
            })()
          )}
        </svg>

        <div className="absolute inset-0 z-10 pointer-events-auto">
          {pickupLocation && (() => {
            const { x, y } = projectToPercent(pickupLocation.lat, pickupLocation.lng);
            return (
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 p-2.5 rounded-full bg-rose-600 ring-4 ring-rose-200 text-white shadow-md z-30"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <div className="relative flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                  <span className="absolute -top-7 px-1.5 py-0.5 text-[8px] bg-slate-900 rounded text-white font-mono font-bold whitespace-nowrap shadow-sm">
                    Pickup
                  </span>
                </div>
              </div>
            );
          })()}

          {dropoffLocation && (() => {
            const { x, y } = projectToPercent(dropoffLocation.lat, dropoffLocation.lng);
            return (
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 p-2.5 rounded-full bg-blue-600 ring-4 ring-blue-200 text-white shadow-md z-30"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <div className="relative flex items-center justify-center">
                  <Building className="w-4 h-4" />
                  <span className="absolute -top-7 px-1.5 py-0.5 text-[8px] bg-slate-900 rounded text-white font-mono font-bold whitespace-nowrap shadow-sm">
                    Dropoff
                  </span>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Small informational help text badge */}
        <div className="mt-auto p-3 z-20 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapIcon className="w-4 h-4 text-slate-400" />
            <div className="text-left">
              <span className="block text-[11px] font-bold text-slate-700">Dynamic Map Routing Simulator</span>
              <span className="block text-[9px] text-slate-400">
                Route: {pickupLocation?.name ? pickupLocation.name : 'Not Set'} → {dropoffLocation?.name ? dropoffLocation.name : 'Not Set'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowKeyInstructions(true)}
            className="text-[10px] bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold px-2 py-1 rounded"
          >
            How to Connect Key?
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full min-h-[300px] bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col relative shadow-sm">
      <div className="p-3.5 border-b border-slate-150 bg-slate-50/70 flex items-center justify-between gap-4 z-10">
        <div>
          <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <MapIcon className="w-4 h-4 text-slate-500" />
            Visual Map view
          </h4>
        </div>

        {pickupLocation && dropoffLocation && !isCustomManualMode && (
          <div className="bg-slate-100 border border-slate-200 px-3 py-1 rounded-full flex items-center gap-1.5">
            <Navigation className="w-3 h-3 text-slate-500 rotate-45" />
            <span className="text-[10px] font-mono font-bold text-slate-700">
              {calculatePuneGeodesicDistance(pickupLocation, dropoffLocation)} km
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 relative bg-slate-50">
        {isApiActive ? (
          <div className="w-full h-full min-h-[340px] relative">
            <Map
              defaultCenter={{ lat: 18.5204, lng: 73.8567 }} 
              defaultZoom={12}
              mapId="PUNE_DISPATCH_MAP_ID"
              disableDefaultUI={false}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
            >
              {/* Pickup Marker */}
              {pickupLocation && (
                <AdvancedMarker 
                  position={{ lat: pickupLocation.lat, lng: pickupLocation.lng }}
                  title={`Pickup: ${pickupLocation.name}`}
                >
                  <Pin background="#ea580c" glyphColor="#fff" scale={1.1}>
                    <span className="text-[9px] font-bold text-white font-mono">P</span>
                  </Pin>
                </AdvancedMarker>
              )}

              {/* Dropoff Marker */}
              {dropoffLocation && (
                <AdvancedMarker 
                  position={{ lat: dropoffLocation.lat, lng: dropoffLocation.lng }}
                  title={`Destination: ${dropoffLocation.name}`}
                >
                  <Pin background="#2563eb" glyphColor="#fff" scale={1.1}>
                    <span className="text-[9px] font-bold text-white font-mono">D</span>
                  </Pin>
                </AdvancedMarker>
              )}

              {pickupLocation && dropoffLocation && !isCustomManualMode && (
                <LiveRoutesHelper
                  pickupLoc={pickupLocation}
                  dropoffLoc={dropoffLocation}
                  onRouteDistance={onRouteCalculated}
                />
              )}
            </Map>
            
            <div className="absolute bottom-3 left-3 z-40 bg-white border border-slate-200 rounded-full px-3 py-1 flex items-center gap-1.5 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-700 tracking-wider">
                Live Google Map Active
              </span>
            </div>
          </div>
        ) : (
          renderPuneFallbackSim()
        )}
      </div>
    </div>
  );
}
