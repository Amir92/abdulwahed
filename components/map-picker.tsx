"use client"

import { useEffect, useRef } from "react"

interface GeocodedAddress {
  streetName: string
  district: string
  city: string
  postalCode: string
  buildingNo: string
  secondaryNo: string
}

interface MapPickerProps {
  lat: number
  lng: number
  onChange: (lat: number, lng: number) => void
  onGeocode?: (address: Partial<GeocodedAddress>) => void
}

export function MapPicker({ lat, lng, onChange, onGeocode }: MapPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<any>(null)
  const markerRef = useRef<any>(null)

  const reverseGeocode = async (lat: number, lng: number) => {
    if (!onGeocode) return
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`,
        { headers: { "Accept-Language": "en" } }
      )
      const data = await res.json()
      const addr = data.address || {}
      onGeocode({
        streetName: addr.road || addr.street || "",
        district: addr.suburb || addr.neighbourhood || addr.quarter || addr.district || "",
        city: addr.city || addr.town || addr.village || addr.county || "",
        postalCode: addr.postcode ? addr.postcode.replace(/\D/g, "").slice(0, 5) : "",
        buildingNo: addr.house_number || "",
        secondaryNo: "",
      })
    } catch {
      // silently fail — user can still fill manually
    }
  }

  useEffect(() => {
    if (typeof window === "undefined" || !containerRef.current) return
    if (mapRef.current) return

    import("leaflet").then((L) => {
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      })

      const map = L.map(containerRef.current!).setView([lat, lng], 15)

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map)

      const marker = L.marker([lat, lng], { draggable: true }).addTo(map)

      marker.on("dragend", () => {
        const pos = marker.getLatLng()
        onChange(pos.lat, pos.lng)
        reverseGeocode(pos.lat, pos.lng)
      })

      map.on("click", (e: any) => {
        marker.setLatLng(e.latlng)
        onChange(e.latlng.lat, e.latlng.lng)
        reverseGeocode(e.latlng.lat, e.latlng.lng)
      })

      mapRef.current = map
      markerRef.current = marker
    })

    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
    document.head.appendChild(link)

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        markerRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (markerRef.current && mapRef.current) {
      markerRef.current.setLatLng([lat, lng])
      mapRef.current.setView([lat, lng], mapRef.current.getZoom())
    }
  }, [lat, lng])

  return (
    <div
      ref={containerRef}
      className="w-full rounded-xl overflow-hidden border border-border"
      style={{ height: "300px" }}
    />
  )
}
