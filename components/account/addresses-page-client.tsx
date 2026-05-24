"use client";

import { useEffect, useState, useTransition } from "react";
import { ChevronRight, MapPin, Plus, CheckCircle2 } from "lucide-react";

import {
  deleteCustomerAddressAction,
  listCustomerAddressesAction,
  saveCustomerAddressAction,
} from "@/app/actions/addresses";
import { AccountSidebarNav } from "@/components/account/account-sidebar-nav";
import { AddressCard } from "@/components/addresses/address-card";
import { NationalAddressForm } from "@/components/addresses/national-address-form";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { HeaderV2 } from "@/components/header-v2";
import { Button } from "@/components/ui/button";
import { checkoutAddressToFormInitial } from "@/lib/addresses/address-form-initial";
import type { NationalAddressFormData } from "@/lib/addresses/types";
import { emptyNationalAddressForm } from "@/lib/addresses/types";
import type { CheckoutAddress } from "@/lib/checkout/map-checkout-data";
import type { AccountCustomerView } from "@/lib/customer/account-mappers";

export type AddressesPageClientProps = {
  customer: AccountCustomerView | null;
  initialAddresses: CheckoutAddress[];
  initialLoadError: string | null;
};

export function AddressesPageClient({
  customer,
  initialAddresses,
  initialLoadError,
}: AddressesPageClientProps) {
  const [addresses, setAddresses] = useState<CheckoutAddress[]>(initialAddresses);
  const [loadError, setLoadError] = useState<string | null>(initialLoadError);
  const [actionError, setActionError] = useState<string | null>(null);
  const [mode, setMode] = useState<"list" | "add" | "edit">("list");
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [loading, startLoad] = useTransition();
  const [saving, startSave] = useTransition();

  const editingAddress = addresses.find((a) => String(a.id) === String(editingId));

  useEffect(() => {
    setAddresses(initialAddresses);
    setLoadError(initialLoadError);
  }, [initialAddresses, initialLoadError]);

  const loadAddresses = () => {
    startLoad(async () => {
      const result = await listCustomerAddressesAction();
      if (!result.ok) {
        setLoadError(result.message ?? "Could not load addresses.");
        return;
      }
      setLoadError(null);
      setAddresses(result.addresses);
    });
  };

  const handleSave = (data: NationalAddressFormData) => {
    setActionError(null);
    startSave(async () => {
      const result = await saveCustomerAddressAction(data, {
        addressId: mode === "edit" && editingId != null ? editingId : undefined,
        makeDefault: mode === "add" && addresses.length === 0,
      });
      if (!result.ok) {
        setActionError(result.message ?? "Could not save address.");
        return;
      }
      setAddresses(result.addresses);
      setMode("list");
      setEditingId(null);
      setSavedMsg(result.message ?? "Address saved successfully.");
      setTimeout(() => setSavedMsg(null), 3000);
    });
  };

  const handleDelete = (id: number | string) => {
    setActionError(null);
    startSave(async () => {
      const result = await deleteCustomerAddressAction(id);
      if (!result.ok) {
        setActionError(result.message ?? "Could not delete address.");
        return;
      }
      setAddresses(result.addresses);
      setDeleteConfirmId(null);
    });
  };

  const handleSetDefault = (address: CheckoutAddress) => {
    const form: NationalAddressFormData = {
      ...emptyNationalAddressForm(),
      ...checkoutAddressToFormInitial(address),
    };
    setActionError(null);
    startSave(async () => {
      const result = await saveCustomerAddressAction(form, {
        addressId: address.id,
        makeDefault: true,
      });
      if (!result.ok) {
        setActionError(result.message ?? "Could not update default address.");
        return;
      }
      setAddresses(result.addresses);
    });
  };

  const showEmpty = addresses.length === 0 && !loading && !loadError;

  return (
    <div className="min-h-screen bg-background">
      <HeaderV2 />

      <main className="mx-auto max-w-6xl px-4 py-6 pb-24 md:pb-10">
        <nav className="mb-6 flex items-center gap-1.5 text-xs text-muted-foreground">
          <a href="/" className="hover:text-primary transition-colors">
            Home
          </a>
          <ChevronRight className="h-3 w-3" />
          <a href="/account" className="hover:text-primary transition-colors">
            Account
          </a>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">Addresses</span>
        </nav>

        <div className="flex gap-6">
          <AccountSidebarNav activeLabel="Saved Addresses" customer={customer} />

          <div className="flex-1 min-w-0 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-foreground">Saved Addresses</h1>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {loading && addresses.length === 0
                    ? "Loading..."
                    : `${addresses.length} address${addresses.length !== 1 ? "es" : ""} saved`}
                </p>
              </div>
              {mode === "list" ? (
                <Button
                  onClick={() => setMode("add")}
                  className="h-9 rounded-xl bg-brand-gradient text-white text-sm font-semibold hover:opacity-90 transition-opacity px-4"
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  Add New Address
                </Button>
              ) : null}
            </div>

            {loadError ? (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive space-y-2">
                <p>{loadError}</p>
                <Button type="button" variant="outline" size="sm" className="rounded-lg" onClick={() => loadAddresses()}>
                  Try again
                </Button>
              </div>
            ) : null}
            {actionError ? <p className="text-sm text-destructive">{actionError}</p> : null}

            {savedMsg ? (
              <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-400">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                {savedMsg}
              </div>
            ) : null}

            {(mode === "add" || mode === "edit") && (
              <div>
                <h2 className="text-base font-bold text-foreground mb-3">
                  {mode === "add" ? "Add New Address" : "Edit Address"}
                </h2>
                <NationalAddressForm
                  initial={
                    mode === "edit" && editingAddress ? checkoutAddressToFormInitial(editingAddress) : undefined
                  }
                  onSave={handleSave}
                  onCancel={() => {
                    setMode("list");
                    setEditingId(null);
                  }}
                  saving={saving}
                />
              </div>
            )}

            {mode === "list" && (
              <>
                {showEmpty ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card py-16 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary mb-4">
                      <MapPin className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <h3 className="text-base font-bold text-foreground mb-1">No saved addresses</h3>
                    <p className="text-sm text-muted-foreground mb-5">Add a delivery address for faster checkout.</p>
                    <Button
                      onClick={() => setMode("add")}
                      className="h-10 rounded-xl bg-brand-gradient text-white text-sm font-semibold hover:opacity-90 px-5"
                    >
                      <Plus className="h-4 w-4 mr-1.5" />
                      Add Address
                    </Button>
                  </div>
                ) : !loadError ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {addresses.map((address) => (
                      <div key={String(address.id)}>
                        {deleteConfirmId === address.id ? (
                          <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-5 space-y-3 dark:border-red-900/50 dark:bg-red-950/30">
                            <p className="text-sm font-semibold text-red-700 dark:text-red-400">Delete this address?</p>
                            <p className="text-xs text-red-500 dark:text-red-400/90">
                              {address.line1}, {address.city}
                            </p>
                            <div className="flex gap-2">
                              <Button
                                onClick={() => handleDelete(address.id)}
                                disabled={saving}
                                className="flex-1 h-9 rounded-xl bg-red-500 text-white text-sm font-semibold hover:bg-red-600"
                              >
                                Yes, Delete
                              </Button>
                              <Button
                                onClick={() => setDeleteConfirmId(null)}
                                variant="outline"
                                className="flex-1 h-9 rounded-xl border-red-200 text-red-500 text-sm font-semibold hover:bg-red-100 dark:border-red-800 dark:hover:bg-red-950/50"
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <AddressCard
                            address={address}
                            onEdit={() => {
                              setEditingId(address.id);
                              setMode("edit");
                            }}
                            onDelete={() => setDeleteConfirmId(address.id)}
                            onSetDefault={() => handleSetDefault(address)}
                          />
                        )}
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => setMode("add")}
                      style={{ minHeight: 0 }}
                      className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-card p-8 text-muted-foreground hover:border-primary/40 hover:text-primary transition-all"
                    >
                      <Plus className="h-6 w-6" />
                      <span className="text-sm font-medium">Add New Address</span>
                    </button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
