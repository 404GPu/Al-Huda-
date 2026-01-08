
import React, { useState, useEffect } from 'react';

const KAABA_LAT = 21.4225;
const KAABA_LNG = 39.8262;

const QiblaFinder: React.FC = () => {
  const [heading, setHeading] = useState<number | null>(null);
  const [qiblaBearing, setQiblaBearing] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState<boolean>(true);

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
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const bearing = calculateBearing(
          position.coords.latitude,
          position.coords.longitude,
          KAABA_LAT,
          KAABA_LNG
        );
        setQiblaBearing(bearing);
      },
      (err) => {
        setError("Location permission denied. Please enable location to find the Qibla direction.");
      }
    );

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

  const needleRotation = heading !== null && qiblaBearing !== null 
    ? (qiblaBearing - heading) 
    : 0;

  return (
    <div className="flex flex-col items-center justify-center space-y-8 py-12 animate-fadeIn">
      <div className="text-center max-w-md px-4">
        <h2 className="text-3xl font-bold text-stone-800 mb-2">Qibla Finder</h2>
        <p className="text-stone-500">Rotate your device to align with the direction of the Kaaba (Mecca).</p>
      </div>

      <div className="relative w-72 h-72 md:w-96 md:h-96">
        {/* Outer Compass Ring */}
        <div 
          className="absolute inset-0 border-4 border-stone-200 rounded-full transition-transform duration-500"
          style={{ transform: `rotate(${-heading || 0}deg)` }}
        >
          {['N', 'E', 'S', 'W'].map((label, i) => (
            <span 
              key={label} 
              className="absolute font-bold text-stone-400 text-lg"
              style={{ 
                top: i === 0 ? '4px' : i === 2 ? 'auto' : '50%',
                bottom: i === 2 ? '4px' : 'auto',
                left: i === 3 ? '4px' : i === 1 ? 'auto' : '50%',
                right: i === 1 ? '4px' : 'auto',
                transform: i === 0 || i === 2 ? 'translateX(-50%)' : 'translateY(-50%)'
              }}
            >
              {label}
            </span>
          ))}
        </div>

        {/* Qibla Needle */}
        <div 
          className="absolute inset-0 flex items-center justify-center transition-transform duration-150 ease-out"
          style={{ transform: `rotate(${needleRotation}deg)` }}
        >
          <div className="relative w-full h-full flex flex-col items-center justify-center">
             <div className="w-1.5 h-1/2 bg-amber-500 rounded-full shadow-lg absolute top-0 origin-bottom"></div>
             <div className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-b-[25px] border-b-amber-500 absolute top-[-5px]"></div>
             <i className="fa-solid fa-kaaba text-4xl text-stone-800 bg-white p-4 rounded-full shadow-xl border-4 border-amber-500 z-10"></i>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100 w-full max-w-xs text-center">
        {error ? (
          <div className="text-red-500 text-sm font-medium">
            <i className="fa-solid fa-triangle-exclamation mb-2 text-xl"></i>
            <p>{error}</p>
          </div>
        ) : !isSupported && typeof (DeviceOrientationEvent as any).requestPermission === 'function' ? (
          <button 
            onClick={requestPermission}
            className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-emerald-700 transition-colors"
          >
            Enable Compass
          </button>
        ) : (
          <div>
            <p className="text-xs font-bold text-stone-400 uppercase mb-1">Target Bearing</p>
            <p className="text-2xl font-bold text-stone-800">{qiblaBearing ? Math.round(qiblaBearing) : '--'}°</p>
            <p className="text-xs text-stone-400 mt-2">
              {heading === null 
                ? "Compass inactive. Try moving your phone." 
                : `Current Heading: ${Math.round(heading)}°`}
            </p>
          </div>
        )}
      </div>

      <div className="flex gap-4 items-center text-xs text-stone-400 uppercase tracking-widest font-bold">
        <i className="fa-solid fa-circle-info"></i>
        <span>Place your phone flat on a surface</span>
      </div>
    </div>
  );
};

export default QiblaFinder;
