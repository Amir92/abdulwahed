export type AddressLabel = "Home" | "Work" | "Other";

export type NationalAddressFormData = {
  label: AddressLabel;
  name: string;
  phone: string;
  shortCode: string;
  buildingNo: string;
  streetName: string;
  secondaryNo: string;
  unitNo: string;
  district: string;
  /** Geocoded locality (e.g. Riyadh) — display only; Magento `city` uses `regionName`. */
  city: string;
  postalCode: string;
  lat: number;
  lng: number;
  mapSynced: boolean;
  /** Magento region from `/customer/getCities` (required for save). */
  regionId?: string | number;
  regionName?: string;
};

export const emptyNationalAddressForm = (): NationalAddressFormData => ({
  label: "Home",
  name: "",
  phone: "",
  shortCode: "",
  buildingNo: "",
  streetName: "",
  secondaryNo: "",
  unitNo: "",
  district: "",
  city: "",
  postalCode: "",
  lat: 24.7136,
  lng: 46.6753,
  mapSynced: false,
});
