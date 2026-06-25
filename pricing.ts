/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AmbulanceTypeId } from '../types';

export interface PriceResult {
  fare: number;
  bracket: string;
  isExtrapolated: boolean;
  baseCharge: number;
  extraDistance: number;
  extraCharge: number;
}

export function calculateAmbulanceFare(
  ambulanceId: AmbulanceTypeId,
  distance: number,
  isAc: boolean
): PriceResult {
  const d = distance < 0 ? 0 : distance;

  if (ambulanceId === 'bls_ecco') {
    if (d <= 5) return { fare: isAc ? 1500 : 1200, bracket: '0-5 km', isExtrapolated: false, baseCharge: isAc ? 1500 : 1200, extraDistance: 0, extraCharge: 0 };
    if (d <= 10) return { fare: isAc ? 1800 : 1500, bracket: '5-10 km', isExtrapolated: false, baseCharge: isAc ? 1800 : 1500, extraDistance: 0, extraCharge: 0 };
    if (d <= 20) return { fare: isAc ? 2400 : 2100, bracket: '10-20 km', isExtrapolated: false, baseCharge: isAc ? 2400 : 2100, extraDistance: 0, extraCharge: 0 };
    if (d <= 30) return { fare: isAc ? 3500 : 3000, bracket: '20-30 km', isExtrapolated: false, baseCharge: isAc ? 3500 : 3000, extraDistance: 0, extraCharge: 0 };
    if (d <= 40) return { fare: isAc ? 4500 : 4000, bracket: '30-40 km', isExtrapolated: false, baseCharge: isAc ? 4500 : 4000, extraDistance: 0, extraCharge: 0 };
    if (d <= 50) return { fare: isAc ? 6000 : 5500, bracket: '40-50 km', isExtrapolated: false, baseCharge: isAc ? 6000 : 5500, extraDistance: 0, extraCharge: 0 };
    if (d <= 100) return { fare: isAc ? 8000 : 7000, bracket: '50-100 km', isExtrapolated: false, baseCharge: isAc ? 8000 : 7000, extraDistance: 0, extraCharge: 0 };
    if (d <= 150) return { fare: isAc ? 9000 : 8000, bracket: '100-150 km', isExtrapolated: false, baseCharge: isAc ? 9000 : 8000, extraDistance: 0, extraCharge: 0 };
    
    // Extrapolated (>150 km)
    const extra = d - 150;
    const ratePerKm = isAc ? 60 : 55;
    const baseCharge = isAc ? 9000 : 8000;
    const extraCharge = Math.round(extra * ratePerKm);
    return {
      fare: baseCharge + extraCharge,
      bracket: '>150 km',
      isExtrapolated: true,
      baseCharge,
      extraDistance: extra,
      extraCharge
    };
  }

  if (ambulanceId === 'bls_tempo') {
    if (d <= 5) return { fare: isAc ? 1500 : 1300, bracket: '0-5 km', isExtrapolated: false, baseCharge: isAc ? 1500 : 1300, extraDistance: 0, extraCharge: 0 };
    if (d <= 10) return { fare: isAc ? 2100 : 1800, bracket: '5-10 km', isExtrapolated: false, baseCharge: isAc ? 2100 : 1800, extraDistance: 0, extraCharge: 0 };
    if (d <= 20) return { fare: isAc ? 2900 : 2500, bracket: '10-20 km', isExtrapolated: false, baseCharge: isAc ? 2900 : 2500, extraDistance: 0, extraCharge: 0 };
    if (d <= 30) return { fare: isAc ? 3200 : 3200, bracket: '20-30 km', isExtrapolated: false, baseCharge: isAc ? 3200 : 3200, extraDistance: 0, extraCharge: 0 };
    if (d <= 40) return { fare: isAc ? 5000 : 4000, bracket: '30-40 km', isExtrapolated: false, baseCharge: isAc ? 5000 : 4000, extraDistance: 0, extraCharge: 0 };
    if (d <= 50) return { fare: isAc ? 6000 : 5000, bracket: '40-50 km', isExtrapolated: false, baseCharge: isAc ? 6000 : 5000, extraDistance: 0, extraCharge: 0 };
    if (d <= 100) return { fare: isAc ? 8000 : 7000, bracket: '50-100 km', isExtrapolated: false, baseCharge: isAc ? 8000 : 7000, extraDistance: 0, extraCharge: 0 };
    if (d <= 150) return { fare: isAc ? 9500 : 8000, bracket: '100-150 km', isExtrapolated: false, baseCharge: isAc ? 9500 : 8000, extraDistance: 0, extraCharge: 0 };
    
    // Extrapolated (>150 km)
    const extra = d - 150;
    const ratePerKm = isAc ? 70 : 60;
    const baseCharge = isAc ? 9500 : 8000;
    const extraCharge = Math.round(extra * ratePerKm);
    return {
      fare: baseCharge + extraCharge,
      bracket: '>150 km',
      isExtrapolated: true,
      baseCharge,
      extraDistance: extra,
      extraCharge
    };
  }

  // ALS Ambulance (always AC)
  if (d <= 5) return { fare: 4500, bracket: '0-5 km', isExtrapolated: false, baseCharge: 4500, extraDistance: 0, extraCharge: 0 };
  if (d <= 10) return { fare: 5500, bracket: '5-10 km', isExtrapolated: false, baseCharge: 5500, extraDistance: 0, extraCharge: 0 };
  if (d <= 20) return { fare: 6500, bracket: '10-20 km', isExtrapolated: false, baseCharge: 6500, extraDistance: 0, extraCharge: 0 };
  if (d <= 30) return { fare: 9000, bracket: '20-30 km', isExtrapolated: false, baseCharge: 9000, extraDistance: 0, extraCharge: 0 };
  if (d <= 40) return { fare: 10000, bracket: '30-40 km', isExtrapolated: false, baseCharge: 10000, extraDistance: 0, extraCharge: 0 };
  if (d <= 50) return { fare: 11000, bracket: '40-50 km', isExtrapolated: false, baseCharge: 11000, extraDistance: 0, extraCharge: 0 };
  if (d <= 100) return { fare: 14000, bracket: '50-100 km', isExtrapolated: false, baseCharge: 14000, extraDistance: 0, extraCharge: 0 };
  if (d <= 150) return { fare: 17000, bracket: '100-150 km', isExtrapolated: false, baseCharge: 17000, extraDistance: 0, extraCharge: 0 };

  // Extrapolated (>150 km)
  const extra = d - 150;
  const ratePerKm = 120;
  const baseCharge = 17000;
  const extraCharge = Math.round(extra * ratePerKm);
  return {
    fare: baseCharge + extraCharge,
    bracket: '>150 km',
    isExtrapolated: true,
    baseCharge,
    extraDistance: extra,
    extraCharge
  };
}
