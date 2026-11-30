"use server";

import { getProductsByIds } from "@/lib/data";

export async function getWishlistProducts(ids: string[]) {
    return getProductsByIds(ids);
}
