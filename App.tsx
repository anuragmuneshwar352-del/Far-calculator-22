/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { 
  PUNE_PRESET_LOCATIONS, 
  AMBULANCE_TYPES,
  calculatePuneGeodesicDistance 
} from './data';
import { 
  AmbulanceTypeId,
  OperatorEstimate
} from './types';
import { calculateAmbulanceFare } from './utils/pricing';
import PuneMapContainer from './components/PuneMapContainer';
import PlaceAutocomplete from './components/PlaceAutocomplete';
import FareBreakdown from './components/FareBreakdown';
import DispatchSimulator from './components/DispatchSimulator';
import { 
  Activity, 
  MapPin, 
  Navigation,
  Check, 
  PhoneCall,
  Map as MapIcon,
  ArrowRight
} from 'lucide-react';

const MAPS_API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const isApiActive = Boolean(MAPS_API_KEY) && MAPS_API_KEY !== 'YOUR_API_KEY' && MAPS_API_KEY.trim().length > 10;

export default function App() {
  // Main Searchable Locations State
  const [pickupLocation, setPickupLocation] = useState<{ name: string; lat: number; lng: number } | null>({
    name: 'Sassoon General Hospital, Station Road',
    lat: 18.5268,
    lng: 73.8711
  });

  const [dropoffLocation, setDropoffLocation] = useState<{ name: string; lat: number; lng: number } | null>({
    name: 'Ruby Hall Clinic, Sassoon Road (Haji Zakaria)',
    lat: 18.5317,
    lng: 73.8767
  });

  const [routeDistance, setRouteDistance] = useState<number>(3.2);

  // Selected Ambulance Type and AC controls
  const [selectedAmbulanceId, setSelectedAmbulanceId] = useState<AmbulanceTypeId>('bls_ecco');
  const [isAc, setIsAc] = useState<boolean>(true);
  const [isCalculated, setIsCalculated] = useState<boolean>(false);
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState<boolean>(false);

  // Retrieve selected ambulance details
  const selectedAmbulance = useMemo(() => {
    return AMBULANCE_TYPES.find(a => a.id === selectedAmbulanceId) || AMBULANCE_TYPES[0];
  }, [selectedAmbulanceId]);

  // Calculate distance
  const currentDistance = useMemo(() => {
    if (!pickupLocation || !dropoffLocation) return 0;
    return routeDistance;
  }, [pickupLocation, dropoffLocation, routeDistance]);

  // Detailed pricing calculation based on bracket system
  const pricingDetail = useMemo(() => {
    return calculateAmbulanceFare(selectedAmbulanceId, currentDistance, isAc);
  }, [selectedAmbulanceId, currentDistance, isAc]);

  // Read labels
  const pickupLabel = useMemo(() => {
    return pickupLocation ? pickupLocation.name : 'Not selected';
  }, [pickupLocation]);

  const dropoffLabel = useMemo(() => {
    return dropoffLocation ? dropoffLocation.name : 'Not selected';
  }, [dropoffLocation]);

  const totalAmount = useMemo(() => {
    return pricingDetail.fare;
  }, [pricingDetail]);

  // Operator estimate mock
  const activeEstimate: OperatorEstimate = useMemo(() => {
    return {
      ambulanceId: selectedAmbulance.id,
      distance: currentDistance,
      baseFare: 0,
      distanceFare: totalAmount,
      nightSurcharge: 0,
      outstationSurcharge: 0,
      trafficSurcharge: 0,
      medicalSurchargesTotal: 0,
      customSurchargesTotal: 0,
      helperStaffCharge: 0,
      total: totalAmount
    };
  }, [selectedAmbulance, currentDistance, totalAmount]);

  const handlePickupSelect = (place: { name: string; lat: number; lng: number } | null) => {
    setPickupLocation(place);
    setIsCalculated(false);
    if (place && dropoffLocation) {
      const geoDist = calculatePuneGeodesicDistance(place, dropoffLocation);
      setRouteDistance(geoDist);
    }
  };

  const handleDropoffSelect = (place: { name: string; lat: number; lng: number } | null) => {
    setDropoffLocation(place);
    setIsCalculated(false);
    if (pickupLocation && place) {
      const geoDist = calculatePuneGeodesicDistance(pickupLocation, place);
      setRouteDistance(geoDist);
    }
  };

  const handleMapDistanceCalculated = (kms: number) => {
    setRouteDistance(kms);
    setIsCalculated(false);
  };

  const mainContent = (
    <div id="pune-operator-dashboard-root" className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      
      {/* Top minimalistic banner */}
      <div className="bg-white border-b border-slate-200 py-3 px-6 flex flex-wrap items-center justify-between gap-y-2 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
          <span className="font-semibold text-slate-800">Ambulance Fare Calculator</span>
        </div>
        <div className="flex items-center gap-3 text-slate-500 text-[11px]">
          <span>Pune Regional Division Standard Fares</span>
        </div>
      </div>

      {/* Simplified, elegant Header */}
      <header className="max-w-6xl mx-auto w-full px-4 pt-6 pb-2">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Pune Ambulance Fare Estimator
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Select your pickup and drop-off points to calculate simple, transparent pricing directly.
            </p>
          </div>
        </div>
      </header>

      {/* Main Grid View */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Side: Inputs & Options - 5 columns */}
        <section className="lg:col-span-5 flex flex-col gap-5">

          {/* Form Segment */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-rose-600" />
                1. Trip Route
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="pickup-autocomplete" className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 pl-0.5">
                  Pickup Location (Search India)
                </label>
                <PlaceAutocomplete
                  id="pickup-autocomplete"
                  onPlaceSelect={handlePickupSelect}
                  placeholder="Type any pickup address in India..."
                  defaultValue={pickupLocation?.name || ''}
                  isApiActive={isApiActive}
                />
              </div>

              <div>
                <label htmlFor="dropoff-autocomplete" className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 pl-0.5">
                  Dropoff Location (Search India)
                </label>
                <PlaceAutocomplete
                  id="dropoff-autocomplete"
                  onPlaceSelect={handleDropoffSelect}
                  placeholder="Type any hospital, city, or dropoff spot..."
                  defaultValue={dropoffLocation?.name || ''}
                  isApiActive={isApiActive}
                />
              </div>

              {/* Simulated/fallback distance adjustor ONLY when Google Maps is not active */}
              {!isApiActive && pickupLocation && dropoffLocation && (
                <div className="p-3.5 bg-slate-50 border border-slate-150 rounded-lg space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Trip Distance (Fallback Adjust)
                    </span>
                    <strong className="text-rose-600 font-sans text-base font-extrabold">
                      {currentDistance} km
                    </strong>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    step="0.5"
                    value={routeDistance}
                    onChange={(e) => setRouteDistance(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-200 rounded accent-rose-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400">
                    <span>1 km</span>
                    <span>50 km</span>
                    <span>100 km</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Ambulance details choices */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <Activity className="w-4 h-4 text-rose-600" />
              2. Ambulance Type
            </h3>

            <div className="space-y-2.5">
              {AMBULANCE_TYPES.map((type) => {
                const isSelected = selectedAmbulanceId === type.id;

                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => {
                      setSelectedAmbulanceId(type.id);
                      setIsCalculated(false);
                      if (type.id === 'als') {
                        setIsAc(true);
                      }
                    }}
                    className={`w-full text-left p-3.5 rounded-lg border transition-all flex items-center justify-between cursor-pointer ${
                      isSelected 
                        ? 'bg-rose-50/50 border-rose-500 ring-1 ring-rose-500 shadow-sm'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    <div className="space-y-0.5 pr-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-800">
                          {type.name}
                        </span>
                        {isSelected && (
                          <span className="bg-rose-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="text-[10.5px] text-slate-500 line-clamp-1">
                        {type.tagline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cabin AC Option */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <span className="text-rose-600 font-bold">❆</span>
              3. Cabin Air Conditioning (AC)
            </h3>
            
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsAc(true);
                  setIsCalculated(false);
                }}
                className={`py-2.5 px-3 rounded-lg border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  isAc
                    ? 'bg-rose-50/50 border-rose-500 ring-1 ring-rose-500 text-slate-800'
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                }`}
              >
                <span className="text-xs font-bold">AC Ambulance</span>
                <span className="text-[9px] opacity-80">Air Conditioned Cabin</span>
              </button>

              <button
                type="button"
                disabled={selectedAmbulanceId === 'als'}
                onClick={() => {
                  setIsAc(false);
                  setIsCalculated(false);
                }}
                className={`py-2.5 px-3 rounded-lg border text-center transition-all flex flex-col items-center justify-center gap-0.5 ${
                  selectedAmbulanceId === 'als'
                    ? 'bg-slate-50 border-slate-150 text-slate-350 cursor-not-allowed opacity-40'
                    : !isAc
                      ? 'bg-rose-50/50 border-rose-500 ring-1 ring-rose-500 text-slate-800'
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 cursor-pointer'
                }`}
              >
                <span className="text-xs font-bold">Non-AC Ambulance</span>
                <span className="text-[9px] opacity-80">
                  {selectedAmbulanceId === 'als' ? 'Not Available for ALS' : 'Economy option'}
                </span>
              </button>
            </div>
            
            {selectedAmbulanceId === 'als' && (
              <p className="text-[10px] text-amber-700 font-medium bg-amber-50 border border-amber-200 rounded p-2.5 mt-1 leading-normal">
                ⚠️ ALS Ambulances carry advanced critical ICU electronics and require cooling. Cabin AC is mandatory and permanently enabled.
              </p>
            )}
          </div>

          {/* Calculate Button */}
          <button
            type="button"
            onClick={() => setIsCalculated(true)}
            className={`w-full py-3.5 px-6 rounded-xl font-bold uppercase tracking-wider text-xs shadow-md transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 ${
              isCalculated
                ? 'bg-slate-800 hover:bg-slate-700 text-white'
                : 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse hover:animate-none ring-4 ring-rose-100'
            }`}
          >
            {isCalculated ? 'Recalculate Fare' : 'Calculate Fare'}
          </button>
        </section>

        {/* Right Side: Map visual flow and simplified receipt invoice panel */}
        <section className="lg:col-span-7 flex flex-col gap-5 justify-between">
          
          <div className="flex-1 md:min-h-[280px] flex flex-col">
            <PuneMapContainer
              pickupLocation={pickupLocation}
              dropoffLocation={dropoffLocation}
              onSetPickup={setPickupLocation}
              onSetDropoff={setDropoffLocation}
              onRouteCalculated={handleMapDistanceCalculated}
              isCustomManualMode={false}
              manualKms={currentDistance}
            />
          </div>

          <div>
            <FareBreakdown
              ambulance={selectedAmbulance}
              distance={currentDistance}
              pickupName={pickupLabel}
              dropoffName={dropoffLabel}
              total={totalAmount}
              pricingDetail={pricingDetail}
              isAc={isAc}
              isCalculated={isCalculated}
              onCalculate={() => setIsCalculated(true)}
            />
          </div>

          {/* Simple Button to send text details or details popup */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-left">
              <span className="text-xs font-bold block text-slate-800">
                Need to assign a driver?
              </span>
              <p className="text-[10.5px] text-slate-500">
                Assign an ambulance driver and send them the pickup instructions.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsDispatchModalOpen(true)}
              className="bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold uppercase tracking-wider py-2.5 px-5 rounded-lg shadow-sm duration-150 cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              Assign & Message Driver
            </button>
          </div>
        </section>
      </main>

      {/* Driver SMS Modal */}
      <DispatchSimulator
        isOpen={isDispatchModalOpen}
        onClose={() => setIsDispatchModalOpen(false)}
        ambulance={selectedAmbulance}
        pickupName={pickupLabel}
        dropoffName={dropoffLabel}
        distance={currentDistance}
        estimate={activeEstimate}
      />
    </div>
  );

  if (isApiActive) {
    return (
      <APIProvider apiKey={MAPS_API_KEY} version="weekly">
        {mainContent}
      </APIProvider>
    );
  }

  return mainContent;
}
