import { municipalCityNames } from "@/lib/cityQuery";
import { orderProviderListings } from "@/lib/providerOrder";
import { fetchProviderPage } from "@/lib/providerPage";
import { pickScopedProperty, type LookupScope } from "@/lib/propertyLookup";
import { useQuery, useInfiniteQuery, useMutation, useQueryClient, queryOptions, infiniteQueryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Database } from "@/integrations/supabase/types";
import { PROPERTY_LIST_COLUMNS, restoreListingImages, type PropertyListRow } from "@/lib/propertyProjection";
import { nearbySearchSelection, SEARCH_ALTERNATIVE_RADIUS_KM } from "@/lib/searchAlternatives";

type Property = Database["public"]["Tables"]["properties"]["Row"];
type PropertyInsert = Database["public"]["Tables"]["properties"]["Insert"];
type PropertyUpdate = Database["public"]["Tables"]["properties"]["Update"];
type PropertyType = Database["public"]["Enums"]["property_type"];
type ListingType = Database["public"]["Enums"]["listing_type"];

interface PropertyFilters {
  city?: string;
  propertyType?: PropertyType;
  listingType?: ListingType;
  propertyTypes?: PropertyType[];
  minPrice?: number;
  maxPrice?: number;
  minSurface?: number;
  minBedrooms?: number;
  sourceSite?: string;
  includeInactive?: boolean;
  textMatch?: string; // ilike on title OR description (single term)
  page?: number;
  pageSize?: number;
  disablePagination?: boolean;
  sortBy?: SortOption;
}

export type SortOption = "newest" | "price_asc" | "price_desc";

const DEFAULT_BATCH_SIZE = 1000;
// Harde bovengrens voor "alles ophalen"-modi zodat een groeiende tabel nooit tot timeouts leidt.
const MAX_FULL_ROWS = 6000;
const MAX_MAP_ROWS = 15000;


// Shared ordering for already-loaded map and complete result sets.
const sortPropertiesClientSide = orderProviderListings;

const applyPropertyFilters = <T,>(query: T, filters?: PropertyFilters) => {
  let q: any = query;

  if (!filters?.includeInactive) {
    q = q.eq("status", "actief");
  } else {
    q = q.in("status", ["actief", "inactief", "verhuurd", "verkocht"]);
  }

  if (filters?.city) {
    const cityValue = filters.city.trim();
    const isPostalCode = /^\d/.test(cityValue);
    if (isPostalCode) {
      q = q.ilike("postal_code", `%${cityValue}%`);
    } else {
      const aliases = municipalCityNames(cityValue);
      q = aliases ? q.or(aliases.map(name => `city.ilike.${name}`).join(",")) : q.ilike("city", `%${cityValue}%`);
    }
  }

  if (filters?.propertyType) q = q.eq("property_type", filters.propertyType);
  if (filters?.propertyTypes && filters.propertyTypes.length > 0) q = q.in("property_type", filters.propertyTypes);
  if (filters?.listingType) q = q.eq("listing_type", filters.listingType);
  if (filters?.minPrice) q = q.gte("price", filters.minPrice);
  if (filters?.maxPrice) q = q.lte("price", filters.maxPrice);
  if (filters?.minSurface) q = q.gte("surface_area", filters.minSurface);
  if (filters?.minBedrooms) q = q.gte("bedrooms", filters.minBedrooms);
  if (filters?.sourceSite) q = q.eq("source_site", filters.sourceSite);
  if (filters?.textMatch) {
    const term = filters.textMatch.replace(/[%,()]/g, "");
    q = q.or(`title.ilike.%${term}%,description.ilike.%${term}%`);
  }

  return q as T;
};

export const propertiesOptions = (filters?: PropertyFilters) => {
  return queryOptions({
    queryKey: ["properties", filters],
    queryFn: async () => {
      // Paginated mode (default)
      if (!filters?.disablePagination) {
        const page = filters?.page || 1;
        const pageSize = filters?.pageSize || 12;
        const from = (page - 1) * pageSize;
        const result = await fetchProviderPage(
          (head) => applyPropertyFilters(supabase.from("properties")
            .select(head ? "id" : PROPERTY_LIST_COLUMNS, { count: "exact", head }), filters),
          from, pageSize, filters?.sortBy,
        );
        return { properties: result.properties.map(restoreListingImages), totalCount: result.totalCount };
      }

      // Full mode keeps bounded batches in global provider order too, so a cap
      // cannot select an arbitrary id subset before preferred providers.
      const allProperties: Property[] = [];
      let totalCount = 0;
      let from = 0;

      while (from < MAX_FULL_ROWS) {
        const batchSize = Math.min(DEFAULT_BATCH_SIZE, MAX_FULL_ROWS - from);
        const result = await fetchProviderPage(
          (head) => applyPropertyFilters(supabase.from("properties")
            .select(head ? "id" : PROPERTY_LIST_COLUMNS, { count: "exact", head }), filters),
          from, batchSize, filters?.sortBy,
        );
        totalCount = result.totalCount;
        if (result.properties.length === 0) break;
        allProperties.push(...result.properties.map(restoreListingImages));
        if (result.properties.length < batchSize) break;
        from += batchSize;
      }

      const sorted = sortPropertiesClientSide(allProperties, filters?.sortBy);
      return { properties: sorted, totalCount };

    },
  });
};

export const useProperties = (filters?: PropertyFilters) => useQuery(propertiesOptions(filters));

export const searchCityNamesOptions = () => queryOptions({
  queryKey: ["all-city-names"],
  queryFn: async () => {
    const { data, error } = await supabase.rpc("get_city_counts");
    if (error) throw error;
    return ((data ?? []) as { city: string }[]).map(row => row.city).filter(Boolean);
  },
  staleTime: 30 * 60 * 1000,
});

export const infinitePropertiesOptions = (filters?: Omit<PropertyFilters, "page" | "disablePagination"> & { pageSize?: number }) => {
  const pageSize = filters?.pageSize || 12;
  return infiniteQueryOptions({
    queryKey: ["infinite-properties", filters],
    queryFn: async ({ pageParam = 1 }) => {
      const from = (pageParam - 1) * pageSize;
      const result = await fetchProviderPage(
        (head) => applyPropertyFilters(supabase.from("properties")
          .select(head ? "id" : PROPERTY_LIST_COLUMNS, { count: "exact", head }), filters),
        from, pageSize, filters?.sortBy,
      );
      return { properties: result.properties.map(restoreListingImages), totalCount: result.totalCount, page: pageParam };
    },
    getNextPageParam: (lastPage) => {
      const totalPages = Math.ceil(lastPage.totalCount / pageSize);
      return lastPage.page < totalPages ? lastPage.page + 1 : undefined;
    },
    initialPageParam: 1,
  });
};

export const useInfiniteProperties = (filters?: Omit<PropertyFilters, "page" | "disablePagination">) => useInfiniteQuery(infinitePropertiesOptions(filters));

/** Search fallback only expands geography; all submitted requirements remain active. */
export const useSearchAlternatives = (city: string, filters: PropertyFilters, enabled: boolean) => useQuery({
  queryKey: ["search-alternatives", city, filters],
  enabled: enabled && !!city,
  staleTime: 60 * 1000,
  queryFn: async () => {
    const aliases = municipalCityNames(city) ?? [city];
    const { data: locations, error: locationError } = await supabase.from("properties")
      .select("latitude,longitude").in("city", aliases)
      .not("latitude", "is", null).not("longitude", "is", null)
      .order("id").limit(50);
    if (locationError) throw locationError;
    const points = (locations ?? []).filter(point => point.latitude !== null && point.longitude !== null && point.latitude > 50 && point.latitude < 54 && point.longitude > 3 && point.longitude < 8);
    if (!points.length) return [];
    const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
    const latitude = median(points.flatMap(point => point.latitude === null ? [] : [point.latitude]));
    const longitude = median(points.flatMap(point => point.longitude === null ? [] : [point.longitude]));
    if (latitude === undefined || longitude === undefined) return [];
    const origin = { latitude, longitude };
    const latRange = SEARCH_ALTERNATIVE_RADIUS_KM / 110;
    const lngRange = SEARCH_ALTERNATIVE_RADIUS_KM / (110 * Math.cos(latitude * Math.PI / 180));
    const { city: _city, ...requirements } = filters;
    const rows: Property[] = [];
    for (let from = 0; ; from += 500) {
      const { data, error } = await applyPropertyFilters(supabase.from("properties")
        .select(PROPERTY_LIST_COLUMNS)
        .gte("latitude", latitude - latRange).lte("latitude", latitude + latRange)
        .gte("longitude", longitude - lngRange).lte("longitude", longitude + lngRange)
        .order("id").range(from, from + 499), requirements);
      if (error) throw error;
      rows.push(...(data ?? []).map(restoreListingImages));
      if (!data || data.length < 500) break;
    }
    return nearbySearchSelection(rows, origin, city);
  },
});

export const useMapProperties = (filters?: Omit<PropertyFilters, "page" | "pageSize" | "disablePagination">, enabled = true) => {
  return useQuery({
    queryKey: ["map-properties", filters],
    queryFn: async () => {
      // Alleen de eerste foto ophalen (images->0) i.p.v. alle foto-URLs: veel minder data.
      const columns = "id, title, price, listing_type, property_type, city, street, house_number, slug, address_slug, first_image:images->0, latitude, longitude, status, bedrooms, surface_area, source_site, provider_priority, created_at";
      const fetchBatch = async (from: number, withCount = false) => {
        let query: any = (supabase as any)
          .from("properties")
          .select(columns, withCount ? { count: "exact" } : undefined)
          .not("latitude", "is", null)
          .not("longitude", "is", null)
          .order("id", { ascending: true })
          .range(from, from + DEFAULT_BATCH_SIZE - 1);
        query = applyPropertyFilters(query, filters);
        const { data, error, count } = await query;
        if (error) throw error;
        return { rows: (data || []) as any[], count: count ?? 0 };
      };

      // Eerste batch + totaal, daarna de rest parallel (max 4 tegelijk) i.p.v. 15 stappen na elkaar.
      const first = await fetchBatch(0, true);
      const total = Math.min(first.count || first.rows.length, MAX_MAP_ROWS);
      const offsets: number[] = [];
      for (let o = DEFAULT_BATCH_SIZE; o < total; o += DEFAULT_BATCH_SIZE) offsets.push(o);

      const results: any[][] = [first.rows];
      const CONCURRENCY = 4;
      for (let i = 0; i < offsets.length; i += CONCURRENCY) {
        const chunk = await Promise.all(offsets.slice(i, i + CONCURRENCY).map((o) => fetchBatch(o)));
        results.push(...chunk.map((c) => c.rows));
      }

      const seen = new Set<string>();
      const allMapProperties: Property[] = [];
      for (const r of results.flat()) {
        if (seen.has(r.id)) continue;
        seen.add(r.id);
        const { first_image, ...rest } = r;
        allMapProperties.push({ ...rest, images: first_image ? [first_image] : [] } as Property);
      }

      return sortPropertiesClientSide(allMapProperties, (filters as any)?.sortBy);
    },

    enabled,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

/** Shared by the property route loader (SSR) and the detail page, so both use one cache entry. */
export const propertyQueryOptions = (slugOrId: string, scope: LookupScope = {}) => queryOptions({
    queryKey: ["property", slugOrId, scope.city ?? null, scope.listingType ?? null],
    queryFn: async () => {
      const uuidRegex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slugOrId);

      // URL pattern: /woning/[stad]-[type]-[uuid] → extract trailing UUID and look up by id
      const embeddedUuid = !isUuid ? slugOrId.match(uuidRegex)?.[0] : null;

      if (isUuid || embeddedUuid) {
        const id = isUuid ? slugOrId : embeddedUuid;
        if (!id) return null;
        const { data, error } = await supabase
          .from("properties")
          .select("*")
          .eq("id", id)
          .maybeSingle();
        if (error) throw error;
        if (data) return data as Property;
      }

      // Adres-slug (canonieke URL: /huurwoning/[stad]/[straat-huisnummer])
      const { data: byAddress, error: addressError } = await supabase
        .from("properties")
        .select("*")
        .eq("address_slug", slugOrId)
        .order("created_at", { ascending: false })
        .limit(25);
      if (addressError) throw addressError;
      if (byAddress && byAddress.length > 0) {
        // Same street and number can exist in several cities: respect the city in the URL.
        return pickScopedProperty(byAddress as Property[], scope);
      }

      // Fallback: lookup by exact slug (legacy URLs)
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .eq("slug", slugOrId)
        .maybeSingle();

      if (error) throw error;
      return data as Property | null;
    },
    enabled: !!slugOrId,
  });

export const useProperty = (slugOrId: string, scope: LookupScope = {}) => useQuery(propertyQueryOptions(slugOrId, scope));

export const useCityList = () => {
  return useQuery({
    queryKey: ["city-list"],
    queryFn: async () => {
      // Use the get_city_counts RPC for fast aggregation (server-side GROUP BY)
      // instead of fetching every row and counting client-side.
      const { data, error } = await (supabase as any).rpc("get_city_counts");
      if (error) {
        // Fallback to old behaviour on error
        const { data: rows } = await supabase
          .from("properties")
          .select("city")
          .eq("status", "actief")
          .limit(1000);
        const counts = new Map<string, number>();
        for (const r of rows || []) {
          if (r.city) counts.set(r.city, (counts.get(r.city) || 0) + 1);
        }
        return Array.from(counts.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([name, count]) => ({ name, count }));
      }
      return (data || [])
        .map((r: any) => ({ name: r.city as string, count: Number(r.count) || 0 }))
        .filter((r: any) => r.name)
        .sort((a: any, b: any) => b.count - a.count);
    },
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
};

export const generatePropertySlug = (property: { street: string; house_number: string; city: string }) => {
  return `${property.street}-${property.house_number}-${property.city}`
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

export const useUserProperties = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["user-properties", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Property[];
    },
    enabled: !!user,
  });
};

export const useCreateProperty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (property: PropertyInsert) => {
      const { data, error } = await supabase
        .from("properties")
        .insert(property)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["user-properties"] });
    },
  });
};

export const useUpdateProperty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...property }: PropertyUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("properties")
        .update(property)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["property", data.id] });
      queryClient.invalidateQueries({ queryKey: ["user-properties"] });
    },
  });
};

export const useDeleteProperty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("properties")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["user-properties"] });
    },
  });
};

export const featuredPropertiesOptions = (listingType: "huur" | "koop" | "all" = "huur") => {
  return queryOptions({
    queryKey: ["featured-properties", listingType],
    queryFn: async () => {
      const result = await fetchProviderPage((head) => {
        let query = supabase.from("properties").select(head ? "id" : PROPERTY_LIST_COLUMNS, { count: "exact", head }).eq("status", "actief");
        if (listingType !== "all") query = query.eq("listing_type", listingType);
        return query;
      }, 0, 14); // One spare keeps 12 alternating cards after any random highlight is removed.
      return result.properties.map(restoreListingImages);
    },
  });
};

export const useFeaturedProperties = (listingType: "huur" | "koop" | "all" = "huur") => useSuspenseQuery(featuredPropertiesOptions(listingType));

export const useSimilarProperties = (currentId: string, city: string, listingType: string) => {
  return useQuery({
    queryKey: ["similar-properties", currentId, city, listingType],
    queryFn: async () => {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const result = await fetchProviderPage((head) => {
        let query = supabase.from("properties").select(head ? "id" : PROPERTY_LIST_COLUMNS, { count: "exact", head })
          .eq("status", "actief").eq("city", city).eq("listing_type", listingType as ListingType);
        if (currentId && uuidRegex.test(currentId)) query = query.neq("id", currentId);
        return query;
      }, 0, 4);
      return result.properties.map(restoreListingImages);
    },
    enabled: !!currentId && !!city && !!listingType,
  });
};

export interface FilterFacets {
  propertyTypes: Record<string, number>;
  listingTypes: Record<string, number>;
  bedroomCounts: Record<string, number>;
  surfaceRanges: Record<string, number>;
  priceOptions: Record<string, number>;
  priceMax: number;
}

interface FacetFilters {
  city?: string;
  propertyType?: string;
  listingType?: string;
  maxPrice?: number;
  minPrice?: number;
  minBedrooms?: number;
  includeInactive?: boolean;
}

export const useFilterFacets = (filters: FacetFilters) => {
  return useQuery({
    queryKey: ["filter-facets", filters.city, filters.propertyType, filters.listingType, filters.minPrice, filters.maxPrice, filters.minBedrooms, filters.includeInactive],
    queryFn: async () => {
      // We need to fetch minimal data to compute facets
      // Only select the fields we need for counting
      let query = supabase
        .from("properties")
        .select("property_type, listing_type, bedrooms, surface_area, price");

      if (!filters.includeInactive) {
        query = query.eq("status", "actief");
      }

      if (filters.city) {
        const isPostalCode = /^\d/.test(filters.city.trim());
        if (isPostalCode) {
          query = query.ilike("postal_code", `%${filters.city.trim()}%`);
        } else {
          query = query.ilike("city", `%${filters.city}%`);
        }
      }

      const { data, error } = await query.limit(10000);
      if (error) throw error;

      const propertyTypes: Record<string, number> = {};
      const listingTypes: Record<string, number> = {};
      const bedroomCounts: Record<string, number> = {};
      const surfaceRanges: Record<string, number> = { "25": 0, "50": 0, "75": 0, "100": 0 };
      const PRICE_THRESHOLDS = [750, 1000, 1250, 1500, 2000, 2500, 3000, 4000, 5000];
      const priceOptions: Record<string, number> = Object.fromEntries(PRICE_THRESHOLDS.map(p => [String(p), 0]));
      let priceMax = 0;

      // Apply cross-filtering: when computing facets for one dimension,
      // apply filters from OTHER dimensions
      for (const row of data || []) {
        const matchesType = !filters.propertyType || row.property_type === filters.propertyType;
        const matchesListing = !filters.listingType || row.listing_type === filters.listingType;
        const matchesPrice = (filters.minPrice === undefined || row.price >= filters.minPrice) && (filters.maxPrice === undefined || row.price <= filters.maxPrice);
        const matchesBedrooms = !filters.minBedrooms || (row.bedrooms != null && row.bedrooms >= filters.minBedrooms);

        // Count property types (cross-filter: apply all OTHER filters)
        if (matchesListing && matchesPrice && matchesBedrooms) {
          if (row.property_type) propertyTypes[row.property_type] = (propertyTypes[row.property_type] || 0) + 1;
        }

        // Count listing types (cross-filter: apply all OTHER filters)
        if (matchesType && matchesPrice && matchesBedrooms) {
          listingTypes[row.listing_type] = (listingTypes[row.listing_type] || 0) + 1;
        }

        // Count bedrooms (apply all filters EXCEPT minBedrooms)
        if (matchesType && matchesListing && matchesPrice) {
          if (row.bedrooms != null) {
            for (const threshold of [1, 2, 3, 4]) {
              if (row.bedrooms >= threshold) {
                bedroomCounts[String(threshold)] = (bedroomCounts[String(threshold)] || 0) + 1;
              }
            }
          }
        }

        // Count surfaces (apply all filters)
        if (matchesType && matchesListing && matchesPrice && matchesBedrooms) {
          if (row.surface_area != null) {
            for (const threshold of [25, 50, 75, 100]) {
              if (row.surface_area >= threshold) {
                surfaceRanges[String(threshold)] = (surfaceRanges[String(threshold)] || 0) + 1;
              }
            }
          }
          if (row.price > priceMax) priceMax = row.price;
        }

        // Count price options (apply all filters EXCEPT maxPrice)
        if (matchesType && matchesListing && matchesBedrooms) {
          for (const threshold of PRICE_THRESHOLDS) {
            if (row.price != null && row.price <= threshold) {
              priceOptions[String(threshold)] = (priceOptions[String(threshold)] || 0) + 1;
            }
          }
        }
      }

      return { propertyTypes, listingTypes, bedroomCounts, surfaceRanges, priceOptions, priceMax } as FilterFacets;
    },
    staleTime: 30 * 1000,
  });
};

/**
 * Fetch recent properties from the same province/region when a city has no listings.
 * Falls back to nationwide recent properties.
 */
export const useNearbyProperties = (
  cityName: string | undefined,
  listingType?: string,
  enabled = true,
  limit = 9
) => {
  return useQuery({
    queryKey: ["nearby-properties", cityName, listingType, limit],
    queryFn: async () => {
      const result = await fetchProviderPage((head) => {
        let query = supabase.from("properties").select(head ? "id" : PROPERTY_LIST_COLUMNS, { count: "exact", head }).eq("status", "actief");
        if (listingType) query = query.eq("listing_type", listingType as ListingType);
        return query;
      }, 0, limit);
      return result.properties.map(restoreListingImages);
    },
    enabled: enabled && !!cityName,
    staleTime: 60 * 1000,
  });
};
