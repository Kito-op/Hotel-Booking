import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getExchangeRates } from "@/lib/server-fns";

export const CURRENCIES = ["MNT", "USD", "EUR", "CNY", "KRW"];

const SYMBOLS = { MNT: "₮", USD: "$", EUR: "€", CNY: "¥", KRW: "₩" };
const STORAGE_KEY = "altai_nomad_currency";

const formatMnt = (amount) =>
  `₮${new Intl.NumberFormat("en-US").format(Math.round(Number(amount) || 0))}`;

const CurrencyContext = createContext(null);

// Prices are stored in MNT; the visitor picks a display currency and every
// guest-facing price is converted with rates pulled on the server.
export function CurrencyProvider({ children }) {
  const fetchRates = useServerFn(getExchangeRates);
  const [currency, setCurrency] = useState("MNT");
  const [rates, setRates] = useState(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && CURRENCIES.includes(stored)) setCurrency(stored);

    let active = true;
    fetchRates()
      .then((data) => {
        if (active) setRates(data?.rates ?? null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => {
    const rate = Number(rates?.[currency] ?? 0);
    const convert = (amountMnt) => {
      const amount = Number(amountMnt) || 0;
      if (currency === "MNT" || !(rate > 0)) return formatMnt(amount);
      const converted = amount * rate;
      const digits = converted >= 100 ? 0 : converted >= 10 ? 1 : 2;
      return `${SYMBOLS[currency]}${new Intl.NumberFormat("en-US", {
        maximumFractionDigits: digits,
      }).format(converted)}`;
    };

    return {
      currency,
      rates,
      convert,
      formatMnt,
      changeCurrency: (code) => {
        if (!CURRENCIES.includes(code)) return;
        setCurrency(code);
        window.localStorage.setItem(STORAGE_KEY, code);
      },
    };
  }, [currency, rates]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  return (
    useContext(CurrencyContext) ?? {
      currency: "MNT",
      rates: null,
      convert: formatMnt,
      formatMnt,
      changeCurrency: () => {},
    }
  );
}