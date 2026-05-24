"use client"

import { useSearchParams } from "next/navigation"

import { useSafeLocaleNavigation } from "@/components/i18n/use-safe-locale-navigation"
import { useCallback, useEffect, useLayoutEffect, useMemo, useState, useTransition } from "react"
import type { CheckoutBootstrap } from "@/app/actions/checkout"
import { placeOrderAction } from "@/app/actions/checkout"
import { useAuthActionRedirect } from "@/components/checkout/use-auth-action-redirect"
import { CheckoutPayfortPayment } from "@/components/checkout/checkout-payfort-payment"
import { CheckoutBaseetaPayment } from "@/components/checkout/checkout-baseeta-payment"
import { CheckoutTabbyPayment } from "@/components/checkout/checkout-tabby-payment"
import { CheckoutTamaraPayment } from "@/components/checkout/checkout-tamara-payment"
import { CheckoutPaymentMethodPicker } from "@/components/checkout/checkout-payment-method-picker"
import { CheckoutAddressSection } from "@/components/checkout/checkout-address-section"
import { CheckoutShippingSection } from "@/components/checkout/checkout-shipping-section"
import {
  filterIntegratedPaymentMethods,
  getPaymentMethodDisplay,
} from "@/lib/checkout/integrated-payment-methods"
import type { CartViewModel } from "@/lib/cart/types"
import type { CheckoutAddress, PaymentMethodOption } from "@/lib/checkout/map-checkout-data"
import {
  canPlaceOrderWithoutGateway,
  isPayfortNewCardMethod,
  isBaseetaMethod,
  isTabbyMethod,
  isTamaraMethod,
} from "@/lib/checkout/payment-method-policy"
import {
  pickCheckoutAddressId,
  writeStoredCheckoutAddressId,
} from "@/lib/checkout/checkout-address-selection"
import { HeaderV2 } from "@/components/header-v2"
import { BottomNav } from "@/components/bottom-nav"
import { Footer } from "@/components/footer"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import {
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Truck,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Tag,
  Package,
  CalendarClock,
  Info,
} from "lucide-react"
type CheckoutPageClientProps = {
  bootstrap: CheckoutBootstrap
}

/* ─── Main Page ─── */
export function CheckoutPageClient({ bootstrap }: CheckoutPageClientProps) {
  const { navigate } = useSafeLocaleNavigation()
  const handleAuthRedirect = useAuthActionRedirect()
  const [addresses, setAddresses] = useState<CheckoutAddress[]>(bootstrap.addresses)

  const [cart, setCart] = useState<CartViewModel>(bootstrap.cart)
  const [apiPayments, setApiPayments] = useState<PaymentMethodOption[]>(
    () => filterIntegratedPaymentMethods(bootstrap.paymentMethods)
  )
  const [shippingApplied, setShippingApplied] = useState(false)
  const [selectedPaymentCode, setSelectedPaymentCode] = useState<string | null>(null)
  const [placeError, setPlaceError] = useState<string | null>(null)
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null)
  const [placingOrder, startPlaceOrder] = useTransition()

  const [addressSelectionReady, setAddressSelectionReady] = useState(false)
  const [selectedAddress, setSelectedAddress] = useState<number | string>("")
  const [showSummary, setShowSummary] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)

  const selectedAddr = addresses.find(
    (a) => String(a.id) === String(selectedAddress)
  )
  const regionId = selectedAddr?.regionId
  const usesApiAddress = Boolean(
    selectedAddr?.regionId != null && selectedAddr?.magento
  )

  const integratedPayments = useMemo(
    () => filterIntegratedPaymentMethods(apiPayments),
    [apiPayments]
  )

  useEffect(() => {
    setShippingApplied(false)
    setSelectedPaymentCode(null)
  }, [selectedAddress])

  // Resolve stored selection before paint to avoid flashing the wrong address.
  useLayoutEffect(() => {
    const next = pickCheckoutAddressId(addresses)
    if (next !== "") setSelectedAddress(next)
    setAddressSelectionReady(true)
  }, [addresses])

  useEffect(() => {
    if (!addressSelectionReady || addresses.length === 0) return
    const exists = addresses.some((a) => String(a.id) === String(selectedAddress))
    if (!exists) {
      const next = pickCheckoutAddressId(addresses)
      if (next !== "") setSelectedAddress(next)
    }
  }, [addresses, selectedAddress, addressSelectionReady])

  const selectAddress = useCallback((id: number | string) => {
    writeStoredCheckoutAddressId(id)
    setSelectedAddress(id)
  }, [])

  const onShippingApplied = useCallback(
    (result: { cart: CartViewModel; paymentMethods: PaymentMethodOption[] }) => {
      setCart(result.cart)
      if (result.paymentMethods.length > 0) {
        setApiPayments(filterIntegratedPaymentMethods(result.paymentMethods))
      }
      setShippingApplied(true)
    },
    []
  )

  const orderItems = useMemo(
    () =>
      cart.items.map((item) => ({
        id: item.itemId,
        name: item.name,
        image: item.imageUrl,
        price: item.price,
        originalPrice: item.originalPrice,
        qty: item.qty,
        variant: item.brandName,
      })),
    [cart.items]
  )

  const subtotal = cart.subtotal
  const savings = orderItems.reduce(
    (s, i) => s + ((i.originalPrice ?? i.price) - i.price) * i.qty,
    0
  )
  const appliedCouponCode = cart.couponCode ?? null
  const couponDiscount = cart.couponDiscount ?? 0
  const shippingAmount = cart.shippingAmount ?? 0
  const total = cart.grandTotal

  const paymentsReady = shippingApplied && integratedPayments.length > 0

  const selectedApiPayment = integratedPayments.find((p) => p.code === selectedPaymentCode)
  const isPayfortSelected =
    paymentsReady && selectedPaymentCode ? isPayfortNewCardMethod(selectedPaymentCode) : false
  const isBaseetaSelected =
    paymentsReady && selectedPaymentCode ? isBaseetaMethod(selectedPaymentCode) : false
  const isTabbySelected =
    paymentsReady && selectedPaymentCode ? isTabbyMethod(selectedPaymentCode) : false
  const isTamaraSelected =
    paymentsReady && selectedPaymentCode ? isTamaraMethod(selectedPaymentCode) : false
  const usesDedicatedPaymentUi =
    isPayfortSelected || isBaseetaSelected || isTabbySelected || isTamaraSelected
  const canCompleteCheckout =
    !!selectedPaymentCode && canPlaceOrderWithoutGateway(selectedPaymentCode)

  const isOrderReady =
    !!selectedAddress &&
    shippingApplied &&
    paymentsReady &&
    !usesDedicatedPaymentUi &&
    !!selectedPaymentCode &&
    canCompleteCheckout

  const selectedPaymentLabel = useMemo(() => {
    if (!selectedPaymentCode) return "—"
    const pm = integratedPayments.find((p) => p.code === selectedPaymentCode)
    if (pm) return getPaymentMethodDisplay(pm).label
    return selectedPaymentCode.replace(/_/g, " ")
  }, [selectedPaymentCode, integratedPayments])

  const handlePlaceOrder = () => {
    setPlaceError(null)
    if (!selectedPaymentCode) return

    startPlaceOrder(async () => {
      const result = await placeOrderAction(selectedPaymentCode)
      if (handleAuthRedirect(result)) return
      if (result.ok && result.orderId) {
        navigate(`/success?success=true&order_id=${encodeURIComponent(result.orderId)}`)
        return
      }
      if (result.ok) {
        setOrderPlaced(true)
        return
      }
      setPlaceError(result.message ?? result.code)
    })
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <HeaderV2 />
        <main className="mx-auto max-w-lg px-4 py-16 flex flex-col items-center text-center gap-6">
          <div className="rounded-full bg-green-100 p-6">
            <CheckCircle2 className="h-16 w-16 text-green-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Order Placed!</h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Your order <span className="font-semibold text-foreground">{placedOrderId ? `#${placedOrderId}` : "has been placed"}</span> has been confirmed.
              You will receive an SMS and email shortly.
            </p>
          </div>
          <div className="w-full rounded-2xl border border-border bg-card p-4 text-sm space-y-2.5">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Order Total</span>
              <span className="font-bold text-foreground">&#x20C1; {total.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estimated Delivery</span>
              <span className="font-semibold text-foreground">2-4 Business Days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment</span>
              <span className="font-semibold text-foreground">{selectedPaymentLabel}</span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <Button asChild className="flex-1 h-12 rounded-xl bg-brand-gradient text-white font-bold">
              <a href="#">Track Order</a>
            </Button>
            <Button asChild variant="outline" className="flex-1 h-12 rounded-xl">
              <a href="/">Continue Shopping</a>
            </Button>
          </div>
        </main>
        <Footer />
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-0">
      <HeaderV2 />

      <main className="mx-auto max-w-[1440px] px-4 py-6 lg:px-6">
        {/* Breadcrumb */}
        <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <a href="/" className="hover:text-primary transition-colors">Home</a>
          <ChevronRight className="h-3.5 w-3.5" />
          <a href="/cart" className="hover:text-primary transition-colors">Cart</a>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-foreground">Checkout</span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* ── LEFT COLUMN ── */}
          <div className="lg:col-span-2 space-y-4">

            <CheckoutAddressSection
              addresses={addresses}
              selectedId={selectedAddress}
              selectionLoading={!addressSelectionReady}
              onSelect={selectAddress}
              onAddressesChange={setAddresses}
            />

            <CheckoutShippingSection
              addressId={addressSelectionReady ? selectedAddress : ""}
              regionId={usesApiAddress ? regionId : undefined}
              disabled={!addressSelectionReady || !usesApiAddress}
              onApplied={onShippingApplied}
            />

            {/* ── 3. Payment Method ── */}
            <section className={`rounded-2xl border border-border bg-card p-4 md:p-5 ${!shippingApplied ? "opacity-60" : ""}`}>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">3</div>
                <h2 className="text-base font-bold text-foreground">Payment Method</h2>
              </div>

              {!shippingApplied ? (
                <p className="text-sm text-muted-foreground mb-4">Choose a delivery option to see payment methods.</p>
              ) : null}

              {shippingApplied ? (
                <div className="mb-4">
                  <CheckoutPaymentMethodPicker
                    methods={integratedPayments}
                    selectedCode={selectedPaymentCode}
                    onSelect={setSelectedPaymentCode}
                  />
                </div>
              ) : null}

              {placeError ? <p className="text-sm text-destructive mb-3">{placeError}</p> : null}

              {isPayfortSelected && selectedPaymentCode ? (
                <CheckoutPayfortPayment
                  paymentMethodCode={selectedPaymentCode}
                  savedCards={selectedApiPayment?.savedCards}
                  disabled={!shippingApplied}
                />
              ) : null}

              {isBaseetaSelected ? <CheckoutBaseetaPayment disabled={!shippingApplied} /> : null}

              {isTabbySelected ? <CheckoutTabbyPayment disabled={!shippingApplied} /> : null}

              {isTamaraSelected && selectedPaymentCode ? (
                <CheckoutTamaraPayment
                  paymentMethodCode={selectedPaymentCode}
                  disabled={!shippingApplied}
                />
              ) : null}


              {/* Secure badge */}
              <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <Lock className="h-3.5 w-3.5 text-green-500" />
                <span>Your payment info is encrypted and 100% secure</span>
                <ShieldCheck className="h-3.5 w-3.5 text-green-500 ml-auto" />
              </div>
            </section>
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div className="lg:col-span-1 space-y-3">

            {/* Mobile order summary toggle */}
            <button
              className="lg:hidden w-full flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3"
              onClick={() => setShowSummary(!showSummary)}
              style={{ minHeight: 0 }}
            >
              <span className="text-sm font-semibold text-foreground">Order Summary ({orderItems.length} items)</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-foreground">&#x20C1; {total.toLocaleString()}</span>
                {showSummary ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </button>

            {/* Order Summary Card */}
            <div className={`${showSummary ? "block" : "hidden"} lg:block`}>
              <div className="rounded-2xl border border-border bg-card p-4 md:p-5 space-y-4 lg:sticky lg:top-24">

                <h2 className="text-base font-bold text-foreground hidden lg:block">Order Summary</h2>

                {/* Items */}
                <div className="space-y-3">
                  {orderItems.map((item) => (
                    <div key={item.id} className="flex gap-2.5 items-center">
                      <div className="relative h-14 w-14 flex-shrink-0 rounded-xl overflow-hidden bg-secondary/40">
                        <Image src={item.image} alt={item.name} fill className="object-cover" />
                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-foreground text-[9px] font-bold text-background">
                          {item.qty}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground line-clamp-2 leading-snug">{item.name}</p>
                        {item.variant && <p className="text-[10px] text-muted-foreground">{item.variant}</p>}
                      </div>
                      <span className="text-sm font-bold text-foreground flex-shrink-0">
                        &#x20C1; {(item.price * item.qty).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border" />

                {/* Applied coupon (read-only — apply/remove on cart) */}
                {appliedCouponCode && couponDiscount > 0 ? (
                  <div className="flex items-center gap-2 rounded-xl bg-green-50 border border-green-200 px-3 py-2">
                    <Tag className="h-3.5 w-3.5 text-green-600 flex-shrink-0" />
                    <span className="text-xs font-semibold text-green-700 flex-1">
                      {appliedCouponCode} applied
                    </span>
                    <span className="text-xs font-bold text-green-700">
                      -&#x20C1; {couponDiscount.toLocaleString()}
                    </span>
                  </div>
                ) : null}

                {/* Price breakdown */}
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span className="font-medium text-foreground">&#x20C1; {subtotal.toLocaleString()}</span>
                  </div>
                  {savings > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Item savings</span>
                      <span className="font-semibold">-&#x20C1; {savings.toLocaleString()}</span>
                    </div>
                  )}
                  {appliedCouponCode && couponDiscount > 0 ? (
                    <div className="flex justify-between text-green-600">
                      <span>Coupon ({appliedCouponCode})</span>
                      <span className="font-semibold">-&#x20C1; {couponDiscount.toLocaleString()}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-muted-foreground">
                    <span>Delivery</span>
                    {!shippingApplied ? (
                      <span className="text-xs text-muted-foreground">After delivery step</span>
                    ) : shippingAmount === 0 ? (
                      <span className="font-medium text-green-600">FREE</span>
                    ) : (
                      <span className="font-medium text-foreground">
                        &#x20C1; {shippingAmount.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>

                <div className="border-t border-border pt-3 flex justify-between items-center">
                  <span className="text-base font-bold text-foreground">Total</span>
                  <div className="text-right">
                    <span className="text-xl font-bold text-foreground">&#x20C1; {total.toLocaleString()}</span>
                    <p className="text-[10px] text-muted-foreground">Inclusive of VAT</p>
                  </div>
                </div>

                {usesDedicatedPaymentUi ? (
                  <p className="text-xs text-center text-muted-foreground">
                    Complete payment using the form above.
                  </p>
                ) : (
                  <Button
                    onClick={handlePlaceOrder}
                    disabled={!isOrderReady || placingOrder}
                    className="w-full h-12 rounded-xl bg-brand-gradient text-white font-bold text-base transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Lock className="h-4 w-4 mr-2" />
                    {placingOrder ? "Placing order…" : "Place Order"}
                  </Button>
                )}

                {/* Payment logos */}
                <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
                  {["Visa", "MC", "Mada", "Tabby", "Tamara"].map((b) => (
                    <span key={b} className="rounded border border-border bg-secondary px-2 py-1 text-[9px] font-bold text-muted-foreground">
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Sticky mobile place order bar */}
      <div className="fixed bottom-16 left-0 right-0 z-40 md:hidden border-t border-border bg-card/95 backdrop-blur-md px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground">{orderItems.reduce((s, i) => s + i.qty, 0)} items</span>
          <span className="text-base font-bold text-foreground">&#x20C1; {total.toLocaleString()}</span>
        </div>
        {!usesDedicatedPaymentUi ? (
          <Button
            onClick={handlePlaceOrder}
            disabled={!isOrderReady || placingOrder}
            className="w-full h-12 rounded-xl bg-brand-gradient text-white font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Lock className="h-4 w-4 mr-2" />
            Place Order · &#x20C1; {total.toLocaleString()}
          </Button>
        ) : null}
      </div>

      <Footer />
      <BottomNav />
    </div>
  )
}
