import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';

const CHENNAI = [13.0827, 80.2707];
const COLORS = { high: '#e5252a', medium: '#1677ff', low: '#16a34a' };
const resolvedColor = '#16a34a';

const icon = (issue) =>
  L.divIcon({
    className: 'pin-wrap',
    html: `<span class="map-pin" style="background:${issue.status === 'resolved' ? resolvedColor : COLORS[issue.severity]}"></span>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });

export default function MapView({ issues, height = 320 }) {
  const located = issues.filter((i) => typeof i.location?.lat === 'number' && typeof i.location?.lng === 'number');
  const center = located.length ? [located[0].location.lat, located[0].location.lng] : CHENNAI;

  return (
    <div className="map-box" style={{ height }}>
      <MapContainer key={center.join(',')} center={center} zoom={12} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {located.map((i) => (
          <Marker key={i._id} position={[i.location.lat, i.location.lng]} icon={icon(i)}>
            <Popup>
              <strong>{i.title}</strong>
              <br />
              {i.location.address}
              <br />
              <Link to={`/issues/${i._id}`}>View details</Link>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <div className="map-legend">
        <span><i style={{ background: COLORS.high }} /> High</span>
        <span><i style={{ background: COLORS.medium }} /> Medium</span>
        <span><i style={{ background: COLORS.low }} /> Low / Resolved</span>
      </div>
    </div>
  );
}
