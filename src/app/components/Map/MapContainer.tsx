import { MapContainer } from 'react-leaflet';
import Map from './MapComponent';

export default function MapContainerWrapper() {
  const MOCK_USER_START_POS = { lat: 50.41420606283159, lng: 30.430412292480472 }; // Kyiv

  return <MapContainer
    center={[MOCK_USER_START_POS.lat, MOCK_USER_START_POS.lng]}
    zoom={13}
    className="h-full w-full outline-none"
    zoomControl={false} // We can add custom zoom controls if needed
  >
    <Map />
  </MapContainer>;
}