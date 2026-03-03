// client/src/components/DeliveryChecker.jsx
// Premium delivery availability checker using Leaflet + OpenStreetMap (no API key needed)
import { useState, useEffect, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { checkDelivery, getDeliveryZones } from '../services/api';

// Fix Leaflet's broken default icon paths in Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// ── Custom marker icons ────────────────────────────────────────────────────
const storeIcon = L.divIcon({
    html: `<div class="dc-map-pin dc-map-pin--store">🏪</div>`,
    className: '',
    iconSize: [44, 44],
    iconAnchor: [22, 44],
});

const customerIcon = L.divIcon({
    html: `<div class="dc-map-pin dc-map-pin--customer">📍</div>`,
    className: '',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
});

// ── Delivery zone colours ──────────────────────────────────────────────────
const ZONE_COLORS = {
    zone_1: '#22c55e',
    zone_2: '#f59e0b',
    zone_3: '#ef4444',
};

// ── Animated dashed polyline (Leaflet plugin-free) ────────────────────────
function AnimatedRoute({ from, to }) {
    const map = useMap();
    const polyRef = useRef(null);
    const animRef = useRef(null);
    const offsetRef = useRef(0);

    useEffect(() => {
        if (!map || !from || !to) return;

        // Remove previous
        if (polyRef.current) { map.removeLayer(polyRef.current); polyRef.current = null; }
        if (animRef.current) { cancelAnimationFrame(animRef.current); animRef.current = null; }

        // Draw dashed line via canvas — use a plain SVG polyline with stroke-dashoffset
        const line = L.polyline([from, to], {
            color: '#e8192c',
            weight: 3,
            opacity: 0.9,
            dashArray: '10, 10',
            lineCap: 'round',
        }).addTo(map);
        polyRef.current = line;

        // Animate dashOffset using CSS
        const el = line.getElement();
        if (el) {
            el.style.strokeDashoffset = '0';
            let offset = 0;
            const animate = () => {
                offset -= 0.8;
                if (el) el.style.strokeDashoffset = String(offset);
                animRef.current = requestAnimationFrame(animate);
            };
            animRef.current = requestAnimationFrame(animate);
        }

        // Fit bounds to show both points
        map.fitBounds([from, to], { padding: [60, 60], maxZoom: 13 });

        return () => {
            if (polyRef.current) { map.removeLayer(polyRef.current); }
            if (animRef.current) { cancelAnimationFrame(animRef.current); }
        };
    }, [map, from, to]);

    return null;
}

// ── Pan map to new center ─────────────────────────────────────────────────
function MapController({ center, zoom }) {
    const map = useMap();
    useEffect(() => {
        if (center) map.flyTo(center, zoom, { duration: 1.2 });
    }, [map, center, zoom]);
    return null;
}

// ── Haversine (client-side, for zoom calc) ────────────────────────────────
function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371, toR = d => d * Math.PI / 180;
    const a = Math.sin(toR((lat2 - lat1) / 2)) ** 2 +
        Math.cos(toR(lat1)) * Math.cos(toR(lat2)) * Math.sin(toR((lng2 - lng1) / 2)) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ── Main component ─────────────────────────────────────────────────────────
export default function DeliveryChecker({ onConfirm, onPickup }) {
    const STORE = { lat: 6.9022, lng: 79.8564 };

    const [addressText, setAddressText] = useState('');
    const [customerPos, setCustomerPos] = useState(null); // { lat, lng, address }
    const [result, setResult] = useState(null);
    const [checking, setChecking] = useState(false);
    const [geocoding, setGeocoding] = useState(false);
    const [geolocating, setGeolocating] = useState(false);
    const [zones, setZones] = useState([]);
    const [mapCenter, setMapCenter] = useState([STORE.lat, STORE.lng]);
    const [mapZoom, setMapZoom] = useState(12);

    // Fetch zones on mount
    useEffect(() => {
        getDeliveryZones()
            .then(res => setZones(res.data.data?.zones || []))
            .catch(() => { });
    }, []);

    // Run delivery check when customer location changes
    useEffect(() => {
        if (!customerPos) return;
        (async () => {
            setChecking(true);
            setResult(null);
            try {
                const res = await checkDelivery({ lat: customerPos.lat, lng: customerPos.lng, address: customerPos.address });
                setResult(res.data);
                const dist = haversineKm(STORE.lat, STORE.lng, customerPos.lat, customerPos.lng);
                const mid = [(STORE.lat + customerPos.lat) / 2, (STORE.lng + customerPos.lng) / 2];
                setMapCenter(mid);
                setMapZoom(dist < 4 ? 13 : dist < 12 ? 11 : dist < 30 ? 9 : 7);
            } catch {
                setResult({ success: false, available: false, message: 'Could not check delivery. Please try again.' });
            } finally {
                setChecking(false);
            }
        })();
    }, [customerPos]);

    // Nominatim geocode (free, OpenStreetMap)
    const geocode = useCallback(async () => {
        const q = addressText.trim();
        if (!q) return;
        setGeocoding(true);
        try {
            const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q + ', Sri Lanka')}&format=json&limit=1`;
            const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
            const data = await res.json();
            if (data?.[0]) {
                setCustomerPos({
                    lat: parseFloat(data[0].lat),
                    lng: parseFloat(data[0].lon),
                    address: data[0].display_name,
                });
            } else {
                setResult({ success: false, available: false, message: 'Address not found. Try being more specific (e.g. "Bambalapitiya, Colombo").' });
            }
        } catch {
            setResult({ success: false, available: false, message: 'Geocoding failed. Check your connection.' });
        } finally {
            setGeocoding(false);
        }
    }, [addressText]);

    // GPS "use my location"
    const useMyLocation = useCallback(() => {
        if (!navigator.geolocation) return;
        setGeolocating(true);
        navigator.geolocation.getCurrentPosition(
            ({ coords: { latitude: lat, longitude: lng } }) => {
                setCustomerPos({ lat, lng, address: 'Your current location' });
                setAddressText('📍 Your current location');
                setGeolocating(false);
            },
            () => { setGeolocating(false); }
        );
    }, []);

    const canProceed = !!result?.available;

    const handleConfirm = () => {
        if (!canProceed) return;
        onConfirm({
            address: customerPos?.address || addressText,
            lat: customerPos?.lat,
            lng: customerPos?.lng,
            zone: result.zone,
            zoneName: result.zoneName,
            fee: result.fee,
            eta: result.eta,
        });
    };

    return (
        <div className="dc-wrap">
            {/* Header */}
            <div className="dc-header">
                <span className="dc-icon">📍</span>
                <div>
                    <h3 className="dc-title">Check Delivery Availability</h3>
                    <p className="dc-sub">
                        We deliver within 20 km of <strong style={{ color: 'var(--text)' }}>Colombo 03</strong>
                    </p>
                </div>
            </div>

            {/* Address search row */}
            <div className="dc-search-row">
                <input
                    className="dc-address-input"
                    placeholder="Enter your delivery address (e.g. Bambalapitiya, Colombo)…"
                    value={addressText}
                    onChange={e => setAddressText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && geocode()}
                    id="deliveryAddressInput"
                />
                <button
                    type="button"
                    className="dc-geocode-btn"
                    onClick={geocode}
                    disabled={geocoding || !addressText.trim()}
                    title="Search address"
                >
                    {geocoding ? <span className="dc-spinner" /> : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                    )}
                </button>
                <button
                    type="button"
                    className="dc-gps-btn"
                    onClick={useMyLocation}
                    disabled={geolocating}
                    title="Use my current location"
                >
                    {geolocating ? <span className="dc-spinner" /> : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                        </svg>
                    )}
                </button>
            </div>

            {/* Map */}
            <div className="dc-map-wrap">
                <MapContainer
                    center={[STORE.lat, STORE.lng]}
                    zoom={12}
                    className="dc-map"
                    zoomControl={false}
                    attributionControl={false}
                >
                    {/* Dark OpenStreetMap tiles */}
                    <TileLayer
                        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com">CARTO</a>'
                        subdomains="abcd"
                        maxZoom={19}
                    />

                    {/* Delivery zone circles */}
                    {zones.map(zone => (
                        <Circle
                            key={zone.id}
                            center={[STORE.lat, STORE.lng]}
                            radius={zone.maxKm * 1000}
                            pathOptions={{
                                color: ZONE_COLORS[zone.id] || '#e8192c',
                                fillColor: ZONE_COLORS[zone.id] || '#e8192c',
                                fillOpacity: 0.06,
                                weight: 1.5,
                                opacity: 0.5,
                                dashArray: '6 4',
                            }}
                        />
                    ))}

                    {/* Store marker */}
                    <Marker position={[STORE.lat, STORE.lng]} icon={storeIcon} />

                    {/* Customer marker */}
                    {customerPos && (
                        <Marker position={[customerPos.lat, customerPos.lng]} icon={customerIcon} />
                    )}

                    {/* Animated route polyline */}
                    {customerPos && (
                        <AnimatedRoute
                            from={[STORE.lat, STORE.lng]}
                            to={[customerPos.lat, customerPos.lng]}
                        />
                    )}

                    {/* Fly-to controller */}
                    <MapController center={mapCenter} zoom={mapZoom} />
                </MapContainer>

                {/* Checking overlay */}
                {checking && (
                    <div className="dc-map-checking">
                        <span className="dc-spinner dc-spinner--lg" />
                        <span>Checking delivery…</span>
                    </div>
                )}

                {/* Zoom controls */}
                <div className="dc-zoom-controls">
                    <button className="dc-zoom-btn" onClick={() => setMapZoom(z => Math.min(z + 1, 19))}>+</button>
                    <button className="dc-zoom-btn" onClick={() => setMapZoom(z => Math.max(z - 1, 4))}>−</button>
                </div>
            </div>

            {/* Zone legend */}
            <div className="dc-zones-legend">
                {(zones.length ? zones : [
                    { id: 'zone_1', name: 'Colombo City', fee: 0, color: '#22c55e' },
                    { id: 'zone_2', name: 'Greater Colombo', fee: 150, color: '#f59e0b' },
                    { id: 'zone_3', name: 'Metro Area', fee: 250, color: '#ef4444' },
                ]).map(z => (
                    <div key={z.id} className="dc-zone-pill">
                        <span className="dc-zone-dot" style={{ background: ZONE_COLORS[z.id] || z.color }} />
                        <span className="dc-zone-label">{z.name}</span>
                        <span className="dc-zone-fee">{(z.fee || 0) === 0 ? 'Free' : `Rs. ${z.fee}`}</span>
                    </div>
                ))}
            </div>

            {/* Result card */}
            {result && (
                <div className={`dc-result ${result.available ? 'dc-result--ok' : 'dc-result--no'}`}>
                    <div className="dc-result__icon">
                        {result.available ? '✅' : result.storeOpen === false ? '⏰' : '🚫'}
                    </div>
                    <div className="dc-result__body">
                        <div className="dc-result__status">
                            {result.available
                                ? `Delivery Available — ${result.zoneName}`
                                : result.storeOpen === false
                                    ? 'Store Currently Closed'
                                    : 'Outside Delivery Area'}
                        </div>
                        <div className="dc-result__detail">{result.message}</div>
                        {result.available && (
                            <div className="dc-result__meta">
                                <span className="dc-meta-chip">📏 {result.distance} km</span>
                                <span className="dc-meta-chip">⏱ ~{result.eta} min</span>
                                <span className="dc-meta-chip">
                                    {result.fee === 0 ? '🚚 Free delivery' : `🚚 Rs. ${result.fee} fee`}
                                </span>
                            </div>
                        )}
                        {result.store && (
                            <div className="dc-result__hours">🕐 {result.store.message}</div>
                        )}
                    </div>
                </div>
            )}

            {/* Action buttons */}
            <div className="dc-actions">
                <button type="button" className="dc-btn-pickup" onClick={onPickup}>
                    🏪 Pickup Instead
                </button>
                <button
                    type="button"
                    className={`dc-btn-proceed${canProceed ? '' : ' dc-btn-proceed--disabled'}`}
                    onClick={handleConfirm}
                    disabled={!canProceed}
                    id="deliveryProceedBtn"
                >
                    {canProceed ? (
                        <>Continue to Order <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg></>
                    ) : checking ? 'Checking…' : 'Enter your address to continue'}
                </button>
            </div>
        </div>
    );
}
