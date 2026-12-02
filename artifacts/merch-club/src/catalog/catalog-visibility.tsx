import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useLocation } from "wouter";
import { products } from "./catalog-routes";

export const CatalogVisibility = createContext({
  hiddenIds: [] as string[],
  ready: true,
  error: "",
});

export function CatalogVisibilityProvider({
  initialIds,
  initialReady,
  children,
}: {
  initialIds: string[];
  initialReady: boolean;
  children: ReactNode;
}) {
  const [location] = useLocation();
  const [state, setState] = useState({
    hiddenIds: initialIds,
    ready: initialReady,
    error: "",
  });
  useEffect(() => {
    if (!/^\/(products|yard-signs|trade-show)(\/|$)/.test(location)) return;
    const controller = new AbortController();
    fetch("/api/catalog/visibility", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok)
          throw new Error("The current collection could not be loaded.");
        const data = await response.json();
        setState({ hiddenIds: data.hiddenIds, ready: true, error: "" });
      })
      .catch((error) => {
        if (error.name !== "AbortError")
          setState((current) => ({ ...current, error: error.message }));
      });
    return () => controller.abort();
  }, [location]);
  return (
    <CatalogVisibility.Provider value={state}>
      {children}
    </CatalogVisibility.Provider>
  );
}

export function useCatalogProducts() {
  const { hiddenIds } = useContext(CatalogVisibility);
  return useMemo(() => {
    const hidden = new Set(hiddenIds);
    return products.filter((product) => !hidden.has(product.id));
  }, [hiddenIds]);
}
