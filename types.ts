/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PuneLocation {
  name: string;
  lat: number;
  lng: number;
  description: string;
}

export type AmbulanceTypeId = 'bls_ecco' | 'bls_tempo' | 'als';

export interface AmbulanceType {
  id: AmbulanceTypeId;
  name: string;
  shortName: string;
  tagline: string;
  baseFare: number;       // Base fare in INR
  includedKms: number;     // KMs included in base fare (e.g. first 5km)
  ratePerKm: number;      // Rate per extra KM in INR
  staff: string[];
  equipment: string[];
}

export interface MedicalSurchargeOption {
  id: string;
  name: string;
  cost: number;           // Cost in INR
  description: string;
}

export interface CustomFareItem {
  id: string;
  name: string;
  cost: number;
  isCustom: boolean;
}

export interface OperatorEstimate {
  ambulanceId: AmbulanceTypeId;
  distance: number;
  baseFare: number;
  distanceFare: number;
  nightSurcharge: number;
  outstationSurcharge: number;
  trafficSurcharge: number;
  medicalSurchargesTotal: number;
  customSurchargesTotal: number;
  helperStaffCharge: number;
  total: number;
}
