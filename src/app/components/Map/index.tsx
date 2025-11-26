import dynamic from 'next/dynamic';

const MapComponent = dynamic(() => import('./MapContainer'), {
  ssr: false,
});

export default MapComponent;