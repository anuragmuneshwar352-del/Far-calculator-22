/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PuneLocation, AmbulanceType, MedicalSurchargeOption } from './types';

// Real-world latitudes and longitudes for key hubs and major hospitals in Pune, India
export const PUNE_PRESET_LOCATIONS: PuneLocation[] = [
  {
    name: 'Ruby Hall Clinic, Sassoon Road (Haji Zakaria)',
    lat: 18.5317,
    lng: 73.8767,
    description: 'Premier Multi-specialty Tertiary Hospital near Pune Station'
  },
  {
    name: 'Deenanath Mangeshkar Hospital, Erandwane',
    lat: 18.5106,
    lng: 73.8291,
    description: 'Large super-specialty medical complex, central West Pune'
  },
  {
    name: 'Jehangir Hospital, Bund Garden Road',
    lat: 18.5325,
    lng: 73.8785,
    description: 'Historic core healthcare provider near Pune Junction'
  },
  {
    name: 'Sahyadri Hospital, Deccan Gymkhana (Karyashala)',
    lat: 18.5134,
    lng: 73.8413,
    description: 'Highly accessible cardiac and neural trauma unit center'
  },
  {
    name: 'Sassoon General Hospital, Station Road',
    lat: 18.5268,
    lng: 73.8711,
    description: 'State government flagship teaching hospital & emergency wing'
  },
  {
    name: 'KEM Hospital, Rasta Peth',
    lat: 18.5202,
    lng: 73.8690,
    description: 'Heritage multi-wing diagnostic center and trauma bay'
  },
  {
    name: 'Noble Hospital, Hadapsar (Magarpatta)',
    lat: 18.5039,
    lng: 73.9189,
    description: 'Major emergency care hub serving East Pune IT corridor'
  },
  {
    name: 'Aditya Birla Memorial Hospital, Chinchwad',
    lat: 18.6253,
    lng: 73.7719,
    description: 'Major tertiary hospital serving outer PCMC / industrial zones'
  },
  {
    name: 'Pune Railway Junction (Central Station)',
    lat: 18.5289,
    lng: 73.8744,
    description: 'Main transit platform and high-congestion boarding gate'
  },
  {
    name: 'Swargate MSRTC Bus Transit Depot',
    lat: 18.5018,
    lng: 73.8629,
    description: 'Busiest south-bound intercity hub and junction'
  },
  {
    name: 'Hinjewadi Phase 2 IT Hub (Wipro Circle)',
    lat: 18.5912,
    lng: 73.7380,
    description: 'Distant high-tech commercial park corridor (North-West)'
  },
  {
    name: 'Kalyani Nagar (Cerebrum IT Park)',
    lat: 18.5478,
    lng: 73.9038,
    description: 'High-density commercial and residential suburb'
  },
  {
    name: 'Katraj Snake Park Junction',
    lat: 18.4529,
    lng: 73.8564,
    description: 'South landmark gateway intersection'
  },
  {
    name: 'Viman Nagar (Pune Airport Gate)',
    lat: 18.5793,
    lng: 73.9089,
    description: 'Municipal airport link and business hotels'
  }
];

export const AMBULANCE_TYPES: AmbulanceType[] = [
  {
    id: 'bls_ecco',
    name: 'BLS Ecco Ambulance',
    shortName: 'BLS Ecco',
    tagline: 'Compact, efficient Basic Life Support suitable for quick transits through narrow streets.',
    baseFare: 0,
    includedKms: 0,
    ratePerKm: 250,
    staff: ['Emergency Medical EMT / Nurse', 'Trained Rescue Driver'],
    equipment: ['Cylinder Oxygen System', 'Pulse Oximeter', 'Spine Board & Splints']
  },
  {
    id: 'bls_tempo',
    name: 'BLS Tempo Traveller',
    shortName: 'BLS Tempo',
    tagline: 'Spacious Basic Life Support with ample room for medical staff and patient family.',
    baseFare: 0,
    includedKms: 0,
    ratePerKm: 350,
    staff: ['Emergency Medical EMT / Nurse', 'Trained Rescue Driver'],
    equipment: ['Cylinder Oxygen System', 'Pulse Oximeter', 'Spine Board & Splints']
  },
  {
    id: 'als',
    name: 'ALS Ambulance',
    shortName: 'ALS ICU',
    tagline: 'Ready for severe emergencies, cardiac arrests, respiratory failure, or unstable status.',
    baseFare: 0,
    includedKms: 0,
    ratePerKm: 800,
    staff: ['Critical Care Specialist Dr / ICU Nurse', 'Advanced EMT'],
    equipment: ['Continuous Invasive Oxygen Support', 'Multiparameter Cardiac Monitor', 'Automatic Ventilator']
  }
];

export const MEDICAL_SURCHARGE_OPTIONS: MedicalSurchargeOption[] = [
  {
    id: 'oxygen_supply',
    name: 'Continuous Oxygen Cylinder Supply',
    cost: 300,
    description: 'Standard continuous oxygen feed used during patient journey'
  },
  {
    id: 'ventilator_setup',
    name: 'Premium Transport Ventilator Setup',
    cost: 1200,
    description: 'Required for mechanically assisted breathing (ALS category only)'
  },
  {
    id: 'cardiac_monitor',
    name: 'Multiparameter ECG Heart Telemetry',
    cost: 500,
    description: 'Continuous heart beat, pulse rate and oxygen level monitoring'
  },
  {
    id: 'dr_attendance',
    name: 'Onboard MD MD Specialist Physician Accompany',
    cost: 1500,
    description: 'Emergency doctor directly supervising critical transit parameters'
  },
  {
    id: 'ppe_disinfect',
    name: 'Deep Sanitization & Bio-waste Disposal',
    cost: 400,
    description: 'Sterilization protocol required for infectious disease patients'
  }
];

// Helper to calculate geodesic distance in km using Haversine formula
export function calculatePuneGeodesicDistance(loc1: {lat: number, lng: number}, loc2: {lat: number, lng: number}): number {
  const R = 6371; // Earth radius in km
  const dLat = (loc2.lat - loc1.lat) * Math.PI / 180;
  const dLng = (loc2.lng - loc1.lng) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(loc1.lat * Math.PI / 180) * Math.cos(loc2.lat * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const dist = R * c;
  
  // Real driving routes are rarely perfectly straight. Add a standard curvature correction factor of 1.25
  const correctedDist = dist * 1.25;
  return parseFloat(correctedDist.toFixed(1));
}
