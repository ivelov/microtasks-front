'use client'

import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface MapSelectorProps {
  latitude: number
  longitude: number
  onLocationSelect: (lat: number, lng: number) => void
}

export default function MapSelector({ latitude, longitude, onLocationSelect }: MapSelectorProps) {
  const mapRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isClient, setIsClient] = useState(false)
  const prevCoordsRef = useRef({ latitude, longitude })

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!isClient || !containerRef.current) return

    // Initialize map only once
    if (!mapRef.current) {
      mapRef.current = L.map(containerRef.current).setView([latitude, longitude], 13)

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(mapRef.current)

      // Add click handler
      mapRef.current.on('click', (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng
        onLocationSelect(lat, lng)
      })

      // Fix icon issue
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      })

      // Create initial marker
      if (latitude && longitude) {
        markerRef.current = L.marker([latitude, longitude]).addTo(mapRef.current)
      }
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        markerRef.current = null
      }
    }
  }, [isClient])

  // Only update marker when coordinates actually change meaningfully
  useEffect(() => {
    if (!mapRef.current || !latitude || !longitude) return

    const latChanged = Math.abs(prevCoordsRef.current.latitude - latitude) > 0.00001
    const lngChanged = Math.abs(prevCoordsRef.current.longitude - longitude) > 0.00001

    if (latChanged || lngChanged) {
      prevCoordsRef.current = { latitude, longitude }

      if (markerRef.current) {
        markerRef.current.setLatLng([latitude, longitude])
      } else {
        markerRef.current = L.marker([latitude, longitude]).addTo(mapRef.current)
      }
      mapRef.current.setView([latitude, longitude], mapRef.current.getZoom())
    }
  }, [latitude, longitude])

  if (!isClient) {
    return <div className="w-full h-64 bg-slate-100 rounded-xl animate-pulse" />
  }

  return <div ref={containerRef} className="w-full h-64" />
}
