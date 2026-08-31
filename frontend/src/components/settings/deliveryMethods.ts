"use client";

import { createListStore } from "@/lib/createListStore";

export type DeliveryMethod = { id: string; name: string };

// Real carrier names already used by the Sales > Shipment feature -- not
// invented here, just given one shared, editable home instead of being
// hardcoded separately in each place that needs the list.
export const INITIAL_DELIVERY_METHODS: DeliveryMethod[] = [
  { id: "pathao-courier", name: "Pathao Courier" },
  { id: "sundarban-courier", name: "Sundarban Courier" },
  { id: "redx", name: "RedX" },
  { id: "ecourier", name: "eCourier" },
];

const deliveryMethodsStore = createListStore<DeliveryMethod>(INITIAL_DELIVERY_METHODS);
export const DeliveryMethodsProvider = deliveryMethodsStore.Provider;
export const useDeliveryMethodsStore = deliveryMethodsStore.useListStore;
