"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { listCustomerRegionsAction } from "@/app/actions/addresses";
import {
  resolveRegionForCityName,
  resolveRegionFromCoordinates,
} from "@/lib/addresses/resolve-region";
import type { CustomerRegion } from "@/lib/checkout/map-checkout-data";
import {
  Briefcase,
  Check,
  Home,
  MapPin,
  MapPinned,
  Navigation,
  RefreshCw,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AddressLabel, NationalAddressFormData } from "@/lib/addresses/types";
import { emptyNationalAddressForm } from "@/lib/addresses/types";
import {
  isValidNationalAddressId,
  isValidSaudiMobileForAddress,
} from "@/lib/addresses/magento-address";

const MapPicker = dynamic(
  () => import("@/components/map-picker").then((m) => m.MapPicker),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[280px] rounded-xl bg-secondary animate-pulse" />
    ),
  }
);

const labelIcons = { Home, Work: Briefcase, Other: MapPin } as const;

export type NationalAddressFormProps = {
  initial?: Partial<NationalAddressFormData>;
  onSave: (data: NationalAddressFormData) => void;
  onCancel: () => void;
  saving?: boolean;
  saveLabel?: string;
};

export function NationalAddressForm({
  initial,
  onSave,
  onCancel,
  saving = false,
  saveLabel = "Save Address",
}: NationalAddressFormProps) {
  const [form, setForm] = useState<NationalAddressFormData>({
    ...emptyNationalAddressForm(),
    ...initial,
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof NationalAddressFormData, string>>
  >({});
  const [regions, setRegions] = useState<CustomerRegion[]>([]);
  const [regionsLoading, setRegionsLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [geocoding, setGeocoding] = useState(false);

  useEffect(() => {
    void listCustomerRegionsAction().then((res) => {
      if (res.ok) setRegions(res.regions);
      setRegionsLoading(false);
    });
  }, []);

  const applyRegion = (region: CustomerRegion) => {
    setForm((f) => ({
      ...f,
      regionId: region.id,
      regionName: region.name,
    }));
    setErrors((e) => ({ ...e, regionId: undefined }));
  };

  const suggestRegion = (lat: number, lng: number, cityHint?: string) => {
    if (regions.length === 0) return;
    const fromCoords = resolveRegionFromCoordinates(lat, lng, regions);
    const fromCity = cityHint ? resolveRegionForCityName(cityHint, regions) : null;
    const match = fromCoords ?? fromCity;
    if (match) applyRegion(match);
  };

  useEffect(() => {
    if (regions.length === 0 || form.regionId != null) return;
    suggestRegion(form.lat, form.lng, form.city);
  }, [regions, form.lat, form.lng, form.city, form.regionId]);

  const set = (
    key: keyof NationalAddressFormData,
    val: string | number | boolean,
    fromMap = false
  ) => {
    setForm((f) => ({
      ...f,
      [key]: val,
      mapSynced: fromMap ? f.mapSynced : false,
    }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const handleGeocode = (addr: Partial<{
    streetName: string;
    district: string;
    city: string;
    postalCode: string;
    buildingNo: string;
    secondaryNo: string;
  }>) => {
    setGeocoding(false);
    setForm((f) => {
      const next = { ...f, mapSynced: true };
      if (addr.streetName) next.streetName = addr.streetName;
      if (addr.district) next.district = addr.district;
      if (addr.city) next.city = addr.city;
      if (addr.postalCode) next.postalCode = addr.postalCode;
      if (addr.buildingNo) next.buildingNo = addr.buildingNo;
      return next;
    });
    if (addr.city) {
      setTimeout(() => {
        suggestRegion(form.lat, form.lng, addr.city);
      }, 0);
    }
  };

  const setNAField = (
    key: "buildingNo" | "secondaryNo" | "postalCode",
    val: string
  ) => {
    setForm((f) => ({ ...f, [key]: val, mapSynced: false }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = () => {
    const e: Partial<Record<keyof NationalAddressFormData, string>> = {};
    if (!form.name.trim()) e.name = "Full name is required";
    if (!form.phone.trim()) {
      e.phone = "Phone number is required";
    } else if (!isValidSaudiMobileForAddress(form.phone)) {
      e.phone = "Enter a valid Saudi mobile (9 digits starting with 5)";
    }
    if (!form.shortCode.trim()) {
      e.shortCode = "National address short code is required";
    } else if (!isValidNationalAddressId(form.shortCode)) {
      e.shortCode = "Use 4 letters + 4 numbers (e.g. RYNE6846)";
    }
    if (!form.buildingNo.trim()) e.buildingNo = "Building number is required";
    if (!form.streetName.trim()) e.streetName = "Street name is required";
    const streetLine = [
      form.buildingNo,
      form.streetName,
      form.secondaryNo,
      form.unitNo,
      form.district,
    ]
      .filter((p) => p.trim())
      .join(", ");
    if (streetLine.length < 10) {
      e.streetName = "Street address must be at least 10 characters total";
    }
    if (!form.secondaryNo.trim())
      e.secondaryNo = "Secondary number is required";
    if (!form.district.trim()) e.district = "District is required";
    if (!form.postalCode.trim()) e.postalCode = "Postal code is required";
    if (form.regionId == null || !form.regionName) {
      e.regionId = "Please select your region / province";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleGeolocate = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    setGeocoding(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        set("lat", pos.coords.latitude, true);
        set("lng", pos.coords.longitude, true);
        setLocating(false);
      },
      () => {
        setLocating(false);
        setGeocoding(false);
      }
    );
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-foreground">Pin Your Location</p>
          <button
            type="button"
            onClick={handleGeolocate}
            style={{ minHeight: 0 }}
            disabled={locating}
            className="flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors disabled:opacity-50"
          >
            <Navigation
              className={`h-3.5 w-3.5 ${locating ? "animate-pulse" : ""}`}
            />
            {locating ? "Locating..." : "Use My Location"}
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          Click or drag the pin on the map — address fields below will fill
          automatically.
        </p>
        <MapPicker
          lat={form.lat}
          lng={form.lng}
          onChange={(lat, lng) => {
            setForm((f) => {
              const next = { ...f, lat, lng, mapSynced: f.mapSynced };
              return next;
            });
            setGeocoding(true);
            suggestRegion(lat, lng, form.city);
          }}
          onGeocode={handleGeocode}
        />
        <div className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
            <span className="text-xs text-muted-foreground font-mono">
              {form.lat.toFixed(6)}, {form.lng.toFixed(6)}
            </span>
          </div>
          {geocoding ? (
            <div className="flex items-center gap-1 text-[11px] text-primary">
              <RefreshCw className="h-3 w-3 animate-spin" />
              Filling address...
            </div>
          ) : null}
          {form.mapSynced && !geocoding ? (
            <div className="flex items-center gap-1 text-[11px] text-green-600">
              <MapPinned className="h-3 w-3" />
              Filled from map
            </div>
          ) : null}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-foreground mb-2">Address Type</p>
        <div className="flex gap-2">
          {(["Home", "Work", "Other"] as AddressLabel[]).map((lbl) => {
            const Icon = labelIcons[lbl];
            return (
              <button
                key={lbl}
                type="button"
                onClick={() => set("label", lbl)}
                style={{ minHeight: 0 }}
                className={`flex items-center gap-1.5 rounded-xl border-2 px-4 py-2 text-sm font-medium transition-all ${
                  form.label === lbl
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/40"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {lbl}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-foreground mb-1.5">
          Region / Province *
        </label>
        <select
          value={form.regionId != null ? String(form.regionId) : ""}
          disabled={regionsLoading}
          onChange={(e) => {
            const region = regions.find((r) => String(r.id) === e.target.value);
            if (region) applyRegion(region);
          }}
          style={{ minHeight: 0 }}
          className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
            errors.regionId ? "border-red-400" : "border-border"
          }`}
        >
          <option value="">
            {regionsLoading ? "Loading regions..." : "Select region, state or province"}
          </option>
          {regions.map((region) => (
            <option key={String(region.id)} value={String(region.id)}>
              {region.title ?? region.name}
            </option>
          ))}
        </select>
        {errors.regionId ? (
          <p className="text-[11px] text-red-500 mt-1">{errors.regionId}</p>
        ) : (
          <p className="text-[11px] text-muted-foreground mt-1">
            Auto-selected from your map pin when possible — confirm it matches your delivery area.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-foreground mb-1.5">
            Full Name *
          </label>
          <input
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="e.g. Ahmed Al-Rashidi"
            style={{ minHeight: 0 }}
            className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
              errors.name ? "border-red-400" : "border-border"
            }`}
          />
          {errors.name ? (
            <p className="text-[11px] text-red-500 mt-1">{errors.name}</p>
          ) : null}
        </div>
        <div>
          <label className="block text-xs font-semibold text-foreground mb-1.5">
            Phone Number *
          </label>
          <input
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="+966 5X XXX XXXX"
            style={{ minHeight: 0 }}
            className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
              errors.phone ? "border-red-400" : "border-border"
            }`}
          />
          {errors.phone ? (
            <p className="text-[11px] text-red-500 mt-1">{errors.phone}</p>
          ) : null}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-semibold text-foreground">
            National Address Short Code *
          </label>
          <a
            href="https://splonline.com.sa/en/national-address-1/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-primary hover:underline"
          >
            Find your code on splonline.com.sa
          </a>
        </div>
        <p className="text-[11px] text-muted-foreground mb-2">
          Your unique address code from Saudi Post — find it at splonline.com.sa.
        </p>
        <input
          value={form.shortCode}
          onChange={(e) => set("shortCode", e.target.value)}
          placeholder="e.g. RYNE6846 (4 letters + 4 numbers)"
          style={{ minHeight: 0 }}
          className={`w-full rounded-xl border px-3 py-2.5 text-sm font-mono bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
            errors.shortCode ? "border-red-400" : "border-border"
          }`}
        />
        {errors.shortCode ? (
          <p className="text-[11px] text-red-500 mt-1">{errors.shortCode}</p>
        ) : null}
      </div>

      <div className="space-y-3">
        <p className="text-sm font-bold text-foreground">National Address Details</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Building Number *{" "}
              <span className="font-normal text-muted-foreground">(4 digits)</span>
            </label>
            <input
              value={form.buildingNo}
              onChange={(e) =>
                setNAField(
                  "buildingNo",
                  e.target.value.replace(/\D/g, "").slice(0, 4)
                )
              }
              placeholder="e.g. 3452"
              maxLength={4}
              style={{ minHeight: 0 }}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
                form.mapSynced && form.buildingNo
                  ? "border-green-400"
                  : errors.buildingNo
                    ? "border-red-400"
                    : "border-border"
              }`}
            />
            {errors.buildingNo ? (
              <p className="text-[11px] text-red-500 mt-1">{errors.buildingNo}</p>
            ) : null}
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Street Name *
            </label>
            <input
              value={form.streetName}
              onChange={(e) => set("streetName", e.target.value)}
              placeholder="e.g. King Fahd Road"
              style={{ minHeight: 0 }}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
                form.mapSynced && form.streetName
                  ? "border-green-400"
                  : errors.streetName
                    ? "border-red-400"
                    : "border-border"
              }`}
            />
            {errors.streetName ? (
              <p className="text-[11px] text-red-500 mt-1">{errors.streetName}</p>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Secondary Number *{" "}
              <span className="font-normal text-muted-foreground">(4 digits)</span>
            </label>
            <input
              value={form.secondaryNo}
              onChange={(e) =>
                setNAField(
                  "secondaryNo",
                  e.target.value.replace(/\D/g, "").slice(0, 4)
                )
              }
              placeholder="e.g. 6781"
              maxLength={4}
              style={{ minHeight: 0 }}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
                errors.secondaryNo ? "border-red-400" : "border-border"
              }`}
            />
            {errors.secondaryNo ? (
              <p className="text-[11px] text-red-500 mt-1">{errors.secondaryNo}</p>
            ) : null}
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Unit Number{" "}
              <span className="font-normal text-muted-foreground">(Optional)</span>
            </label>
            <input
              value={form.unitNo}
              onChange={(e) => set("unitNo", e.target.value)}
              placeholder="e.g. Apt 5, Office 301"
              style={{ minHeight: 0 }}
              className="w-full rounded-xl border border-border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              District *
            </label>
            <input
              value={form.district}
              onChange={(e) => set("district", e.target.value)}
              placeholder="e.g. Al Olaya"
              style={{ minHeight: 0 }}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
                form.mapSynced && form.district
                  ? "border-green-400"
                  : errors.district
                    ? "border-red-400"
                    : "border-border"
              }`}
            />
            {errors.district ? (
              <p className="text-[11px] text-red-500 mt-1">{errors.district}</p>
            ) : null}
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Locality{" "}
              <span className="font-normal text-muted-foreground">(from map)</span>
            </label>
            <input
              value={form.city}
              onChange={(e) => set("city", e.target.value)}
              placeholder="e.g. Riyadh"
              style={{ minHeight: 0 }}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
                form.mapSynced && form.city ? "border-green-400" : "border-border"
              }`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Postal Code *{" "}
              <span className="font-normal text-muted-foreground">(5 digits)</span>
            </label>
            <input
              value={form.postalCode}
              onChange={(e) =>
                setNAField(
                  "postalCode",
                  e.target.value.replace(/\D/g, "").slice(0, 5)
                )
              }
              placeholder="e.g. 12213"
              maxLength={5}
              style={{ minHeight: 0 }}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
                form.mapSynced && form.postalCode
                  ? "border-green-400"
                  : errors.postalCode
                    ? "border-red-400"
                    : "border-border"
              }`}
            />
            {errors.postalCode ? (
              <p className="text-[11px] text-red-500 mt-1">{errors.postalCode}</p>
            ) : null}
          </div>
        </div>

        {form.mapSynced ? (
          <p className="text-[11px] text-green-600 flex items-center gap-1">
            <MapPinned className="h-3 w-3" />
            Fields highlighted in green were filled from the map. You can still edit
            them manually.
          </p>
        ) : (
          <p className="text-[11px] text-muted-foreground flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            Click on the map above to auto-fill address fields from your pin location.
          </p>
        )}
      </div>

      <div className="flex gap-3 pt-1">
        <Button
          type="button"
          disabled={saving}
          onClick={() => {
            if (validate()) onSave(form);
          }}
          className="flex-1 h-11 rounded-xl bg-brand-gradient text-white font-bold hover:opacity-90 transition-opacity"
        >
          <Check className="h-4 w-4 mr-1.5" />
          {saving ? "Saving..." : saveLabel}
        </Button>
        <Button
          type="button"
          onClick={onCancel}
          variant="outline"
          disabled={saving}
          className="h-11 px-5 rounded-xl border-border font-medium"
        >
          <X className="h-4 w-4 mr-1.5" />
          Cancel
        </Button>
      </div>
    </div>
  );
}
