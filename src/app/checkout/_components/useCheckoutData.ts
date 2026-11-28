"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { fetchPhoto, fetchPhotos, fetchPickupLocations } from "@/services/api";
import { fetchCurrentCustomer } from "@/services/customers";
import {
  type CheckoutForm,
  type CheckoutPhoto,
  type PickupLocation,
  getDefaultSize,
  getField,
  normalizePhotoResponse,
} from "./checkout-lib";

export interface AccountCustomer {
  id?: string | number;
  name?: string;
  email?: string;
  phone?: string;
}

interface Options {
  photoId: string | null;
  retryOrderId: string | null;
  setForm: Dispatch<SetStateAction<CheckoutForm>>;
}

const authToken = () => (typeof window === "undefined" ? null : window.localStorage.getItem("authToken"));

/** Loads everything checkout needs and pre-fills the form from the account or a retried order. */
export const useCheckoutData = ({ photoId, retryOrderId, setForm }: Options) => {
  // The loaded photo, tagged with the id it was loaded for
  const [loaded, setLoaded] = useState<{ id: string; photo: CheckoutPhoto | null } | null>(null);
  const [pickupLocations, setPickupLocations] = useState<PickupLocation[]>([]);
  const [account, setAccount] = useState<AccountCustomer | null>(null);
  const [retryOrder, setRetryOrder] = useState<Record<string, unknown> | null>(null);
  const [retryReady, setRetryReady] = useState(!retryOrderId);

  // Signed-in customer: their saved details are what the API uses for the order
  useEffect(() => {
    if (!authToken()) return;
    let alive = true;
    fetchCurrentCustomer()
      .then((result) => {
        const customer = (result.customer || null) as AccountCustomer | null;
        if (!alive || !customer) return;
        setAccount(customer);
        setForm((form) => ({
          ...form,
          name: customer.name ? String(customer.name) : form.name,
          email: customer.email ? String(customer.email) : form.email,
          phone: customer.phone ? String(customer.phone) : form.phone,
        }));
      })
      .catch(() => {
        window.localStorage.removeItem("authToken");
      });
    return () => { alive = false; };
  }, [setForm]);

  // "Try payment again" links pass ?order_id=; reuse that order's details
  useEffect(() => {
    if (!retryOrderId) return;
    let alive = true;
    const token = authToken();
    fetch(`/api/orders/${encodeURIComponent(retryOrderId)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!alive) return;
        const order = (data?.order ?? data ?? null) as Record<string, unknown> | null;
        setRetryOrder(order);
        if (order) {
          const text = (keys: string[]) => {
            const value = getField(order, keys);
            return typeof value === "string" ? value : undefined;
          };
          const deliveryType = text(["delivery_type"]);
          const pickup = getField(order, ["pickup_location_id"]);
          setForm((form) => ({
            ...form,
            name: text(["customer_name"]) ?? form.name,
            email: text(["customer_email"]) ?? form.email,
            phone: text(["customer_phone"]) ?? form.phone,
            deliveryType: deliveryType === "pickup" ? "pickup" : form.deliveryType,
            address: text(["delivery_address"]) ?? form.address,
            city: text(["delivery_city"]) ?? form.city,
            postalCode: text(["delivery_postal_code"]) ?? form.postalCode,
            country: text(["delivery_country"]) ?? form.country,
            pickupLocationId: pickup !== undefined ? String(pickup) : form.pickupLocationId,
          }));
        }
      })
      .catch(() => alive && setRetryOrder(null))
      .finally(() => alive && setRetryReady(true));
    return () => { alive = false; };
  }, [retryOrderId, setForm]);

  // The photo being bought (from the URL, or from the retried order)
  const retryPhotoId = retryOrder ? getField(retryOrder, ["photo_id"]) : undefined;
  const lookupId = retryReady ? (retryPhotoId !== undefined ? String(retryPhotoId) : photoId) : null;

  useEffect(() => {
    if (!lookupId) return;
    let alive = true;
    (async () => {
      let selected: CheckoutPhoto | null = null;
      try {
        selected = normalizePhotoResponse(await fetchPhoto(String(lookupId)));
      } catch {
        try {
          const photos = await fetchPhotos() as CheckoutPhoto[];
          selected = photos.find((item) => String(item.id) === String(lookupId)) || null;
        } catch {
          selected = null;
        }
      }
      if (!alive) return;

      setLoaded({ id: lookupId, photo: selected });
      if (selected) {
        const details = retryOrder?.details as Record<string, unknown> | undefined;
        const wanted = String(details?.size ?? "").toLowerCase();
        const match = selected.sizes?.find((size) =>
          String(size.key).toLowerCase() === wanted || String(size.label).toLowerCase() === wanted) || null;
        const finish = details?.finish === "frame" ? "frame" : details?.finish === "canvas" ? "canvas" : undefined;
        setForm((form) => ({
          ...form,
          size: match || getDefaultSize(selected!.sizes),
          finish: finish ?? form.finish,
        }));
      }
    })();
    return () => { alive = false; };
  }, [lookupId, retryOrder, setForm]);

  const loading = !retryReady || (lookupId !== null && loaded?.id !== lookupId);
  const photo = lookupId && loaded?.id === lookupId ? loaded.photo : null;

  useEffect(() => {
    fetchPickupLocations()
      .then((locations: PickupLocation[]) => {
        const usable = locations.filter((location) => location && location.id !== undefined && location.name);
        setPickupLocations(usable);
        setForm((form) => ({
          ...form,
          pickupLocationId: form.pickupLocationId || (usable[0] ? String(usable[0].id) : ""),
        }));
      })
      .catch(() => setPickupLocations([]));
  }, [setForm]);

  return { photo, loading, pickupLocations, account, isRetry: Boolean(retryOrder) };
};
