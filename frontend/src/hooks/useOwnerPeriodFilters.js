import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

function parseInteger(value, fallback) {
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : fallback;
}

export function useOwnerPeriodFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const today = new Date();
  const defaultMonth = today.getMonth() + 1;
  const defaultYear = today.getFullYear();

  const month = useMemo(() => {
    const nextValue = parseInteger(searchParams.get("month"), defaultMonth);
    return nextValue >= 1 && nextValue <= 12 ? nextValue : defaultMonth;
  }, [defaultMonth, searchParams]);

  const year = useMemo(() => {
    const nextValue = parseInteger(searchParams.get("year"), defaultYear);
    return nextValue >= 2000 && nextValue <= 2100 ? nextValue : defaultYear;
  }, [defaultYear, searchParams]);

  const updateParams = (nextMonth, nextYear) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("month", String(nextMonth));
    nextParams.set("year", String(nextYear));
    setSearchParams(nextParams, { replace: true });
  };

  return {
    month,
    year,
    setMonth: (nextMonth) => updateParams(nextMonth, year),
    setYear: (nextYear) => updateParams(month, nextYear),
  };
}
