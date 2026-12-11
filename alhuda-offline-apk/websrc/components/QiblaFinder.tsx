
import React, { useState, useEffect, useRef } from 'react';
import { haptics } from '../services/haptics';

const KAABA_LAT = 21.4225;
const KAABA_LNG = 39.8262;

const QiblaFinder: React.FC = () => {
  const [heading, setHeading] = useState<number | null>(null);
  const [qiblaBearing, setQiblaBearing] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const lastHapticRef = useRef<number>(0);

  // Bearing calculation: From (lat1, lon1) to (lat2, lon2)
  const calculateBearing = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;
    const y = Math.sin(Δλ) * Math.cos(φ2);
    const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
    const θ = Math.atan2(y, x);
    return (θ * 180 / Math.PI + 360) % 360;
  };

  useEffect(() => {
    // 1. Get Location
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const bearing = calculateBearing(
            position.coords.latitude,
            position.coords.longitude,
            KAABA_LAT,
            KAABA_LNG
          );
          setQiblaBearing(bearing);
          setError(null);
        },
        (err) => {
          // Fallback to default London coordinates
          const defaultBearing = calculateBearing(51.5074, -0.1278, KAABA_LAT, KAABA_LNG);
          setQiblaBearing(defaultBearing);
          setError("Location access denied. Displaying Qibla direction relative to default location (London).");
        },
        { timeout: 8000 }
      );
    } else {
      const defaultBearing = calculateBearing(51.5074, -0.1278, KAABA_LAT, KAABA_LNG);
      setQiblaBearing(defaultBearing);
    }

    // 2. Handle Orientation
    const handleOrientation = (event: DeviceOrientationEvent) => {
      let compassHeading: number | null = null;
      
      // iOS specific
      if ((event as any).webkitCompassHeading !== undefined) {
        compassHeading = (event as any).webkitCompassHeading;
      } 
      // Android / Other absolute orientation
      else if (event.absolute && event.alpha !== null) {
        compassHeading = 360 - event.alpha;
      }

      if (compassHeading !== null) {
        setHeading(compassHeading);
      }
    };

    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', handleOrientation);
      // Some browsers require a user gesture to start orientation events or permission
      if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
        setIsSupported(false); // Signal that we need a button to request permission
      }
    } else {
      setIsSupported(false);
      setError("Device orientation is not supported on this browser.");
    }

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

  const requestPermission = async () => {
    try {
      const response = await (DeviceOrientationEvent as any).requestPermission();
      if (response === 'granted') {
        setIsSupported(true);
        window.addEventListener('deviceorientation', (e) => {
           // redundant but ensures update
        });
      } else {
        setError("Compass permission denied.");
      }
    } catch (err) {
      setError("Error requesting compass permission.");
    }
  };

  const rawRotation = heading !== null && qiblaBearing !== null 
    ? (qiblaBearing - heading) 
    : 0;
  
  const needleRotation = (rawRotation + 3600) % 360;
  const isAligned = Math.abs(needleRotation < 180 ? needleRotation : 360 - needleRotation) <= 5;

  useEffect(() => {
    if (isAligned && heading !== null) {
      const now = Date.now();
      if (now - lastHapticRef.current > 3000) {
        haptics.success();
        lastHapticRef.current = now;
      }
    }
  }, [isAligned, heading]);

  return (
    <div className="flex flex-col items-center justify-center space-y-8 py-8 animate-fadeIn pb-6">
      <div className="text-center max-w-md px-4">
        <h2 className="text-3xl font-extrabold tracking-tight text-stone-900 dark:text-stone-100 mb-2">Qibla Finder</h2>
        <p className="text-xs text-stone-500 dark:text-stone-400">Rotate your device flat to align with the direction of the Kaaba (Mecca).</p>
      </div>

      <div className="relative w-72 h-72 md:w-96 md:h-96">
        {/* Outer iOS Glass Compass Ring */}
        <div 
          className="absolute inset-0 ios-glass rounded-full transition-transform duration-500 border-2 border-white/80 dark:border-white/10 shadow-2xl"
          style={{ transform: `rotate(${-heading || 0}deg)` }}
        >
          {['N', 'E', 'S', 'W'].map((label, i) => (
            <span 
              key={label} 
              className="absolute font-extrabold text-stone-400 dark:text-stone-500 text-lg tracking-widest"
              style={{ 
                top: i === 0 ? '12px' : i === 2 ? 'auto' : '50%',
                bottom: i === 2 ? '12px' : 'auto',
                left: i === 3 ? '12px' : i === 1 ? 'auto' : '50%',
                right: i === 1 ? '12px' : 'auto',
                transform: i === 0 || i === 2 ? 'translateX(-50%)' : 'translateY(-50%)'
              }}
            >
              {label}
            </span>
          ))}
        </div>

        {/* Qibla Needle */}
        <div 
          className="absolute inset-0 flex items-center justify-center transition-transform duration-150 ease-out z-20"
          style={{ transform: `rotate(${needleRotation}deg)` }}
        >
          <div className="relative w-full h-full flex flex-col items-center justify-center">
             <div className="w-2 h-1/2 bg-amber-500 rounded-full shadow-lg absolute top-0 origin-bottom"></div>
             <div className="w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-b-[28px] border-b-amber-500 absolute top-[-6px]"></div>
             <i className="fa-solid fa-kaaba text-4xl text-amber-400 bg-stone-900 dark:bg-stone-950 p-5 rounded-full shadow-2xl border-4 border-amber-400 z-10"></i>
          </div>
        </div>
      </div>

      <div className="ios-glass p-6 rounded-[2rem] border border-white/60 dark:border-white/10 shadow-xl w-full max-w-xs text-center">
        {error ? (
          <div className="text-red-500 text-xs font-bold">
            <i className="fa-solid fa-triangle-exclamation mb-2 text-xl"></i>
            <p>{error}</p>
          </div>
        ) : !isSupported && typeof (DeviceOrientationEvent as any).requestPermission === 'function' ? (
          <button 
            onClick={requestPermission}
            className="bg-emerald-600 text-white px-6 py-3 rounded-full font-bold text-xs uppercase tracking-wider shadow-lg hover:bg-emerald-700 transition-colors active:scale-95"
          >
            Enable Compass
          </button>
        ) : (
          <div>
            <p className="text-[10px] font-bold text-stone-400 dark:text-stone-500 uppercase tracking-widest mb-1">Target Bearing</p>
            <p className="text-3xl font-extrabold text-stone-900 dark:text-stone-100">{qiblaBearing ? Math.round(qiblaBearing) : '--'}°</p>
            <p className="text-[10px] text-stone-500 dark:text-stone-400 mt-2 font-medium">
              {heading === null 
                ? "Compass inactive. Move phone in figure-8." 
                : `Current Heading: ${Math.round(heading)}°`}
            </p>
          </div>
        )}
      </div>

      <div className="flex gap-2 items-center text-[10px] text-stone-400 dark:text-stone-500 uppercase tracking-widest font-bold bg-stone-200/40 dark:bg-white/5 px-4 py-2 rounded-full border border-white/20 dark:border-white/5">
        <i className="fa-solid fa-circle-info text-emerald-600 dark:text-amber-400"></i>
        <span>Place phone flat on a level surface</span>
      </div>
    </div>
  );
};

export default QiblaFinder;
