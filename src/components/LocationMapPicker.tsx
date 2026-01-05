import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface LocationMapPickerProps {
  latitude?: number;
  longitude?: number;
  onLocationChange: (lat: number, lng: number) => void;
  height?: string;
}

function LocationMarker({ 
  position, 
  setPosition 
}: { 
  position: [number, number] | null; 
  setPosition: (pos: [number, number]) => void;
}) {
  const map = useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
    },
  });

  useEffect(() => {
    if (position) {
      map.setView(position, map.getZoom());
    }
  }, [position, map]);

  return position === null ? null : (
    <Marker position={position} />
  );
}

export function LocationMapPicker({
  latitude,
  longitude,
  onLocationChange,
  height = '400px',
}: LocationMapPickerProps) {
  // Default center to New York City if no coordinates provided
  const defaultCenter: [number, number] = [40.7128, -74.0060];
  
  const [position, setPosition] = useState<[number, number] | null>(() => {
    if (latitude !== undefined && longitude !== undefined && latitude !== null && longitude !== null) {
      return [latitude, longitude];
    }
    return null;
  });

  const [mapCenter, setMapCenter] = useState<[number, number]>(() => {
    if (latitude !== undefined && longitude !== undefined && latitude !== null && longitude !== null) {
      return [latitude, longitude];
    }
    return defaultCenter;
  });

  useEffect(() => {
    if (latitude !== undefined && longitude !== undefined && latitude !== null && longitude !== null) {
      const newPosition: [number, number] = [latitude, longitude];
      setPosition(newPosition);
      setMapCenter(newPosition);
    } else if (latitude === undefined && longitude === undefined) {
      // Reset if both are cleared
      setPosition(null);
    }
  }, [latitude, longitude]);

  const handlePositionChange = (newPosition: [number, number]) => {
    setPosition(newPosition);
    setMapCenter(newPosition);
    onLocationChange(newPosition[0], newPosition[1]);
  };

  return (
    <div className="w-full rounded-md border overflow-hidden" style={{ height }}>
      <MapContainer
        center={mapCenter}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        className="z-0"
        key={`${mapCenter[0]}-${mapCenter[1]}`}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker position={position} setPosition={handlePositionChange} />
      </MapContainer>
      <div className="p-2 bg-muted text-sm text-center border-t">
        {position ? (
          <>
            <span className="font-medium">Selected:</span> {position[0].toFixed(6)}, {position[1].toFixed(6)}
            <span className="text-muted-foreground ml-2">
              (Click on the map to change location)
            </span>
          </>
        ) : (
          <span className="text-muted-foreground">
            Click on the map to select a location
          </span>
        )}
      </div>
    </div>
  );
}
