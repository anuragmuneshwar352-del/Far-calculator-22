/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Phone, 
  Copy, 
  Check, 
  User, 
  Send,
  Smartphone,
  CheckCircle2
} from 'lucide-react';
import { AmbulanceType, OperatorEstimate } from '../types';

interface DispatchSimulatorProps {
  isOpen: boolean;
  onClose: () => void;
  ambulance: AmbulanceType;
  pickupName: string;
  dropoffName: string;
  distance: number;
  estimate: OperatorEstimate;
}

export default function DispatchSimulator({
  isOpen,
  onClose,
  ambulance,
  pickupName,
  dropoffName,
  distance,
  estimate
}: DispatchSimulatorProps) {
  if (!isOpen) return null;

  const [activeDriver, setActiveDriver] = useState<{name: string, phone: string, base: string}>({
    name: "Sandeep Thorat",
    phone: "+91 98230 45681",
    base: "Deccan Gymkhana"
  });

  const [isSmsSent, setIsSmsSent] = useState(false);
  const [smsSuccess, setSmsSuccess] = useState(false);
  const [copiedDriverMsg, setCopiedDriverMsg] = useState(false);

  // Pune driver list
  const drivers = [
    { name: "Sandeep Thorat", phone: "+91 98230 45681", base: "Deccan Gymkhana" },
    { name: "Rahul Deshmukh", phone: "+91 94220 89102", base: "Sassoon Hospital Gate" },
    { name: "Amol Shinde", phone: "+91 98905 11244", base: "Hinjewadi" },
    { name: "Milind Kadam", phone: "+91 88884 56701", base: "Hadapsar Stand" }
  ];

  const handleSimulateSms = () => {
    setIsSmsSent(true);
    setSmsSuccess(false);
    setTimeout(() => {
      setIsSmsSent(false);
      setSmsSuccess(true);
      setTimeout(() => {
        setSmsSuccess(false);
      }, 4000);
    }, 1000);
  };

  const getSmsRepresentation = () => {
    return `AMBULANCE TRIP DETAILS\nDriver: ${activeDriver.name} (${activeDriver.phone})\nVehicle: ${ambulance.name}\nPickup: ${pickupName}\nDropoff: ${dropoffName}\nDistance: ${distance} km\nTotal Fare: ₹${estimate.total.toLocaleString('en-IN')}`.trim();
  };

  const handleCopyDriverMsg = () => {
    navigator.clipboard.writeText(getSmsRepresentation());
    setCopiedDriverMsg(true);
    setTimeout(() => setCopiedDriverMsg(false), 2000);
  };

  return (
    <div id="dispatch-operator-backdrop" className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div id="dispatch-operator-container" className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl shadow-xl relative overflow-hidden flex flex-col md:flex-row">
        
        {/* Left Column: Driver Selection & SMS dispatch trigger */}
        <div className="p-6 flex-1 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-150">
          <div>
            <div className="flex items-center gap-2.5 mb-5">
              <User className="w-5 h-5 text-rose-600" />
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Select Ambulance Driver
                </h3>
                <p className="text-[11px] text-slate-500">
                  Choose a driver to assign to this trip
                </p>
              </div>
            </div>

            {/* Driver list */}
            <div className="space-y-2 mb-5">
              {drivers.map((drv, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveDriver(drv)}
                  className={`w-full text-left p-3 rounded-lg border text-xs flex items-center justify-between transition-all cursor-pointer ${
                    activeDriver.name === drv.name 
                      ? 'bg-rose-50 border-rose-500 text-slate-900 font-medium' 
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${activeDriver.name === drv.name ? 'bg-rose-600' : 'bg-slate-300'}`} />
                    <div>
                      <span className="font-bold block text-slate-800">{drv.name}</span>
                      <span className="text-[10px] text-slate-500 block">{drv.base}</span>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-slate-700">{drv.phone}</span>
                </button>
              ))}
            </div>

            {/* Summary Details */}
            <div className="bg-slate-50 rounded-lg p-3 text-[11px] text-slate-600 space-y-1 border border-slate-150">
              <div className="flex justify-between">
                <span>Vehicle Class:</span>
                <strong className="text-slate-800">{ambulance.name}</strong>
              </div>
              <div className="flex justify-between">
                <span>Distance:</span>
                <strong className="text-slate-800">{distance} km</strong>
              </div>
              <div className="flex justify-between">
                <span>Trip Fare:</span>
                <strong className="text-rose-600 font-bold">₹{estimate.total.toLocaleString('en-IN')}</strong>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={onClose}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs py-2 rounded-lg transition-all cursor-pointer border border-slate-200 font-medium"
            >
              Cancel
            </button>
          </div>
        </div>

        {/* Right Column: SMS Outbox */}
        <div className="p-6 flex-1 bg-slate-50 flex flex-col justify-between">
          <div className="flex flex-col h-full justify-between">
            <div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-200 mb-3">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-slate-500" />
                  Trip Details Summary
                </h4>
              </div>

              {/* Success Banner inside the Modal */}
              {smsSuccess && (
                <div className="mb-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs flex items-center gap-2 animate-fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <strong className="block font-bold">SMS Dispatched!</strong>
                    <span>Details successfully sent to {activeDriver.name}.</span>
                  </div>
                </div>
              )}

              {/* Text Block for Easy Copy */}
              <div className="relative">
                <textarea
                  readOnly
                  value={getSmsRepresentation()}
                  className="w-full text-left bg-white border border-slate-200 rounded-lg p-3.5 text-xs text-slate-700 leading-relaxed outline-none focus:outline-none min-h-[140px] resize-none shadow-inner font-sans"
                />
                <button
                  type="button"
                  onClick={handleCopyDriverMsg}
                  className="absolute right-2.5 bottom-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded text-[10px] flex items-center gap-1 border border-slate-250 cursor-pointer font-semibold"
                  title="Copy details"
                >
                  {copiedDriverMsg ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-600">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                      <span>Copy Text</span>
                    </>
                  )}
                </button>
              </div>

              {/* Primary action */}
              <div className="mt-4">
                <button
                  type="button"
                  onClick={handleSimulateSms}
                  disabled={isSmsSent}
                  className="w-full bg-rose-600 hover:bg-rose-500 text-white py-2.5 px-5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 duration-150 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isSmsSent ? 'Sending...' : 'Send Confirmation SMS'}
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 mt-4 text-[10px] text-slate-400">
              This will send the pickup and driver details directly to your clipboard or phone.
            </div>
          </div>
        </div>

        {/* Close button top right */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

      </div>
    </div>
  );
}
