import { queryOptions } from "@tanstack/react-query";
import { getBrand } from "@/server-fns/brand";

export const brandQuery = queryOptions({
  queryKey: ["brand"],
  queryFn: async () => {
    const brand = await getBrand();
    if (!brand) throw new Error("The brand is still loading. Try again shortly.");
    return brand;
  },
  staleTime: Infinity,
});
