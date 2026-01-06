import { MapContainer as LeafletMap, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { useEffect } from 'react'

// Fix default icon issue with React-Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom Marker Component
const CustomMarker = ({ target }) => {
    // Determine color based on status
    let color = '#94a3b8'; // Default grey
    if (target.lastStatus === 'online') color = '#22c55e'; // Green
    if (target.lastStatus === 'offline') color = '#ef4444'; // Red

    const customIcon = L.divIcon({
        className: 'custom-marker',
        html: `<div class="marker-pin" style="border-color: ${color}; transform: rotate(-45deg);"></div>`,
        iconSize: [30, 42],
        iconAnchor: [15, 42]
    });

    return (
        <Marker position={[target.lat, target.lng]} icon={customIcon}>
            <Popup className="premium-popup">
                <div style={{ textAlign: 'center' }}>
                    <strong>{target.name}</strong><br />
                    {target.ip}<br />
                    Status: <span style={{ color, fontWeight: 'bold' }}>{target.lastStatus || 'Unknown'}</span><br />
                    Latency: {target.latency ? `${target.latency} ms` : '-'}
                </div>
            </Popup>
        </Marker>
    )
}

const MapEvents = ({ onClick }) => {
    useMapEvents({
        contextmenu: (e) => {
            onClick(e.latlng);
        }
    });
    return null;
}

export const MapContainer = ({ targets, onMapClick }) => {
    return (
        <LeafletMap
            center={[20.0, -0.0]}
            zoom={3}
            scrollWheelZoom={true}
            zoomControl={false}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            <MapEvents onClick={onMapClick} />

            {targets.map(target => (
                <CustomMarker key={target.id} target={target} />
            ))}
        </LeafletMap>
    )
}
