/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { MapPin } from 'lucide-react';

interface PlaceAutocompleteProps {
  onPlaceSelect: (place: { name: string; lat: number; lng: number } | null) => void;
  placeholder: string;
  id: string;
  defaultValue?: string;
  isApiActive: boolean;
}

export default function PlaceAutocomplete({
  onPlaceSelect,
  placeholder,
  id,
  defaultValue = '',
  isApiActive
}: PlaceAutocompleteProps) {
  const [inputValue, setInputValue] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement>(null);
  const placesLibrary = useMapsLibrary('places');

  // Handle Autocomplete instantiation
  useEffect(() => {
    if (!isApiActive || !placesLibrary || !inputRef.current) return;

    const options: google.maps.places.AutocompleteOptions = {
      fields: ['geometry', 'name', 'formatted_address'],
      componentRestrictions: { country: 'in' }, // Restrict search to India as requested
    };

    const autocomplete = new placesLibrary.Autocomplete(inputRef.current, options);

    const listener = autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      if (place.geometry && place.geometry.location) {
        const name = place.formatted_address || place.name || '';
        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();
        
        setInputValue(name);
        onPlaceSelect({ name, lat, lng });
      }
    });

    return () => {
      if (listener) {
        google.maps.event.removeListener(listener);
      }
    };
  }, [placesLibrary, isApiActive, onPlaceSelect]);

  // Keep input value in sync with external defaultValue updates (e.g. initial load)
  useEffect(() => {
    if (defaultValue) {
      setInputValue(defaultValue);
    }
  }, [defaultValue]);

  // Fallback direct text input handler for when API is inactive or still loading
  const handleManualChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    
    // In fallback mode, we notify parent of the name string change (coordinates will stay simulated)
    if (!isApiActive) {
      if (!val.trim()) {
        onPlaceSelect(null);
      } else {
        onPlaceSelect({
          name: val,
          // We can assign a default simulated Pune coordinate or let parent handle it
          lat: 18.5204,
          lng: 73.8567
        });
      }
    }
  };

  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
        <MapPin className="w-4 h-4" />
      </div>
      <input
        id={id}
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={handleManualChange}
        placeholder={placeholder}
        className="w-full bg-white border border-slate-250 rounded-lg pl-9 pr-3 py-2.5 text-xs font-medium text-slate-800 placeholder-slate-400 focus:ring-1 focus:ring-rose-500 focus:border-rose-500 outline-none transition-all"
      />
    </div>
  );
}
