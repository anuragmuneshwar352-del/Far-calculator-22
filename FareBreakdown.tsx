/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AmbulanceType } from '../types';
import { PriceResult } from '../utils/pricing';
import { 
  FileText, 
  Copy, 
  Check, 
  HelpCircle,
  Calculator,
  Compass,
  Coins
} from 'lucide-react';

interface FareBreakdownProps {
  ambulance: AmbulanceType;
  distance: number;
  pickupName: string;
  dropoffName: string;
  total: number;
  pricingDetail: PriceResult;
  isAc: boolean;
  isCalculated: boolean;
  onCalculate: () => void;
}

export default function FareBreakdown({
  ambulance,
  distance,
  pickupName,
  dropoffName,
  total,
  pricingDetail,
  isAc,
  isCalculated,
  onCalculate
}: FareBreakdownProps) {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopySummary = () => {
    if (!isCalculated) return;
    
    let formulaText = `• Distance Bracket: ${pricingDetail.bracket} (Flat ₹${pricingDetail.baseCharge})`;
    if (pricingDetail.isExtrapolated) {
      formulaText += `\n• Extrapolated: +${pricingDetail.extraDistance.toFixed(1)} km × ₹${pricingDetail.extraCharge / pricingDetail.extraDistance}/km (₹${pricingDetail.extraCharge})`;
    }

    const textDetails = `
=== PUNE AMBULANCE FARE ESTIMATE ===

[ROUTE]
• From: ${pickupName}
• To: ${dropoffName}
• Distance: ${distance.toFixed(1)} km

[AMBULANCE]
• Type: ${ambulance.name} (${isAc ? 'AC' : 'Non-AC'})

[PRICING BREAKDOWN]
${formulaText}

TOTAL FARE: ₹${total.toLocaleString('en-IN')}
(Standard verified Pune regulatory rates. No extra hidden fees)
    `.trim();

    navigator.clipboard.writeText(textDetails);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div id="operator-fare-billing-card" className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm relative flex flex-col justify-between h-full min-h-[300px]">
      <div>
        {/* Card Header */}
        <div id="operator-invoice-head" className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <div id="invoice-tag-icon-bg" className="bg-rose-50 p-2 rounded-lg border border-rose-100">
              <FileText id="invoice-icon" className="w-4 h-4 text-rose-600" />
            </div>
            <div>
              <h3 id="invoice-label-operator" className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                Price Breakdown
              </h3>
              <p className="text-[10px] text-slate-500 font-sans">
                Type: Regulatory Flat Brackets
              </p>
            </div>
          </div>

          {isCalculated && (
            <button
              onClick={handleCopySummary}
              type="button"
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all text-xs font-semibold flex items-center gap-1.5 cursor-pointer border border-slate-200"
              title="Copy details"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-600 font-medium">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy Estimate</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Route Details (Always visible) */}
        <div className="space-y-2 text-xs border-b border-slate-100 pb-3 mb-4">
          <div className="flex justify-between text-slate-600">
            <span>Pickup point</span>
            <span className="text-slate-800 font-medium truncate max-w-[200px] text-right font-sans" title={pickupName}>
              {pickupName}
            </span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Dropoff destination</span>
            <span className="text-slate-800 font-medium truncate max-w-[200px] text-right font-sans" title={dropoffName}>
              {dropoffName}
            </span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Selected Vehicle</span>
            <span className="text-slate-800 font-bold text-right font-sans">
              {ambulance.name} <span className="text-rose-600 font-extrabold text-[10px] uppercase ml-1">({isAc ? 'AC' : 'Non-AC'})</span>
            </span>
          </div>
        </div>
      </div>

      {isCalculated ? (
        <div className="space-y-3">
          {/* Pricing Calculation details */}
          <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-150 text-xs animate-fade-in space-y-2.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block border-b border-slate-200 pb-1">
              Pricing Breakdown Tiers
            </span>
            <div className="space-y-1.5 text-slate-600">
              <div className="flex justify-between">
                <span>Category Class</span>
                <strong className="text-slate-800">{ambulance.shortName}</strong>
              </div>
              <div className="flex justify-between">
                <span>Calculated Distance</span>
                <strong className="text-slate-800">{distance.toFixed(1)} km</strong>
              </div>
              <div className="flex justify-between">
                <span>Distance Bracket</span>
                <strong className="text-rose-600 font-bold bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100 text-[11px]">{pricingDetail.bracket}</strong>
              </div>
              <div className="flex justify-between pt-1">
                <span>Bracket Base Charge</span>
                <strong className="text-slate-800">₹{pricingDetail.baseCharge.toLocaleString('en-IN')}</strong>
              </div>
              
              {pricingDetail.isExtrapolated && (
                <>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Overage Distance</span>
                    <span>+{pricingDetail.extraDistance.toFixed(1)} km</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Overage Rate</span>
                    <span>₹{ambulance.id === 'als' ? '120' : isAc ? (ambulance.id === 'bls_tempo' ? '70' : '60') : (ambulance.id === 'bls_tempo' ? '60' : '55')}/km</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-200">
                    <span>Overage Fee</span>
                    <strong className="text-slate-800">₹{pricingDetail.extraCharge.toLocaleString('en-IN')}</strong>
                  </div>
                </>
              )}

              {/* Formula description */}
              <div className="pt-2 border-t border-slate-200 text-slate-400 text-[9px] flex items-center gap-1">
                <Coins className="w-3 h-3 text-slate-400" />
                <span>
                  {pricingDetail.isExtrapolated 
                    ? `Formula: Base (₹${pricingDetail.baseCharge}) + Overage (₹${pricingDetail.extraCharge})`
                    : `Formula: Flat rate for ${pricingDetail.bracket} bracket`
                  }
                </span>
              </div>
            </div>
          </div>

          {/* Footer Total */}
          <div id="operator-total-footer" className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                  Estimated Total Fare
                </span>
                <span className="text-[10px] text-slate-400 block">
                  Standard regulatory rates
                </span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-rose-600 font-sans tracking-tight">
                  ₹{total.toLocaleString('en-IN')}
                </span>
                <span className="block text-[9px] text-slate-400 mt-0.5">
                  No extra hidden taxes or fees
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Pending state with visual guidance card */
        <div className="bg-slate-50 border border-dashed border-slate-250 rounded-xl p-5 text-center space-y-3 my-2 flex flex-col items-center justify-center animate-pulse">
          <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center text-rose-600 border border-rose-100 animate-bounce">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">Estimate Pending</h4>
            <p className="text-[10px] text-slate-500 mt-1 max-w-xs leading-relaxed">
              Click the <strong className="text-rose-600 uppercase font-sans">"Calculate Fare"</strong> button under the controls to view pricing breakdown and route estimate.
            </p>
          </div>
          <button
            type="button"
            onClick={onCalculate}
            className="bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold uppercase tracking-wider py-2 px-4 rounded-lg shadow-sm duration-150 cursor-pointer inline-flex items-center gap-1.5"
          >
            Calculate Now
          </button>
        </div>
      )}
    </div>
  );
}
