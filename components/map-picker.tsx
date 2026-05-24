"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap, Marker as LeafletMarker } from "leaflet";

interface GeocodedAddress {
  streetName: string;
  district: string;
  city: string;
  postalCode: string;
  buildingNo: string;
  secondaryNo: string;
}

interface MapPickerProps {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
  onGeocode?: (address: Partial<GeocodedAddress>) => void;
}

function resetLeafletContainer(el: HTMLDivElement) {
  const withLeafletId = el as HTMLDivElement & { _leaflet_id?: number };
  if (withLeafletId._leaflet_id != null) {
    el.replaceChildren();
    delete withLeafletId._leaflet_id;
  }
}

let leafletCssInjected = false;

export function MapPicker({ lat, lng, onChange, onGeocode }: MapPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<LeafletMarker | null>(null);
  const onChangeRef = useRef(onChange);
  const onGeocodeRef = useRef(onGeocode);

  onChangeRef.current = onChange;
  onGeocodeRef.current = onGeocode;

  const reverseGeocode = async (latVal: number, lngVal: number) => {
    if (!onGeocodeRef.current) return;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latVal}&lon=${lngVal}&format=json&addressdetails=1`,
        { headers: { "Accept-Language": "en" } }
      );
      const data = await res.json();
      const addr = data.address || {};
      onGeocodeRef.current({
        streetName: addr.road || addr.street || "",
        district:
          addr.suburb ||
          addr.neighbourhood ||
          addr.quarter ||
          addr.district ||
          "",
        city: addr.city || addr.town || addr.village || addr.county || "",
        postalCode: addr.postcode
          ? String(addr.postcode).replace(/\D/g, "").slice(0, 5)
          : "",
        buildingNo: addr.house_number || "",
        secondaryNo: "",
      });
    } catch {
      // user can fill fields manually
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (typeof window === "undefined" || !container) return;

    let cancelled = false;

    if (!leafletCssInjected) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
      leafletCssInjected = true;
    }

    void import("leaflet").then((L) => {
      if (cancelled || !containerRef.current) return;

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }

      resetLeafletContainer(containerRef.current);

      delete (L.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl:
          "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl:
          "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(containerRef.current, {
        preferCanvas: true,
      }).setView([lat, lng], 15);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      const marker = L.marker([lat, lng], { draggable: true }).addTo(map);

      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        onChangeRef.current(pos.lat, pos.lng);
        void reverseGeocode(pos.lat, pos.lng);
      });

      map.on("click", (e) => {
        marker.setLatLng(e.latlng);
        onChangeRef.current(e.latlng.lat, e.latlng.lng);
        void reverseGeocode(e.latlng.lat, e.latlng.lng);
      });

      mapRef.current = map;
      markerRef.current = marker;
    });

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
      if (containerRef.current) {
        resetLeafletContainer(containerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!markerRef.current || !mapRef.current) return;
    markerRef.current.setLatLng([lat, lng]);
    mapRef.current.setView([lat, lng], mapRef.current.getZoom());
  }, [lat, lng]);

  return (
    <div
      className="map-picker-root relative isolate z-0 w-full overflow-hidden rounded-xl border border-border [&_.leaflet-bottom]:!z-[2] [&_.leaflet-container]:!z-0 [&_.leaflet-control]:!z-[2] [&_.leaflet-pane]:!z-[1] [&_.leaflet-top]:!z-[2]"
      style={{ height: "300px" }}
    >
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
