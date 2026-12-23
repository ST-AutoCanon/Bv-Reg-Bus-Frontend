import React, { useEffect, useMemo, useState } from "react";

interface AbbreviationProps {
  token: string | null;
  apiUrl: string;
}

interface AbbreviationItem {
  term: string;
  expansion: string;
  description: string;
}

interface AbbreviationData {
  metadata?: {
    title?: string;
    notes?: string[];
  };
  abbreviations: AbbreviationItem[];
  units: AbbreviationItem[];
  technical_codes: AbbreviationItem[];
}

type Category = "all" | "abbreviations" | "units" | "technical_codes";

const categories: {
  label: string;
  value: Category;
}[] = [
  { label: "All", value: "all" },
  { label: "Abbreviations", value: "abbreviations" },
  { label: "Units", value: "units" },
  { label: "Technical Codes", value: "technical_codes" },
];

const Abbreviation: React.FC<AbbreviationProps> = ({ token, apiUrl }) => {
  const [data, setData] = useState<AbbreviationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<Category>("all");

  // Fetch abbreviation data from backend
  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        if (!token) {
          throw new Error("Authentication token is missing.");
        }

        const response = await fetch(
          `${apiUrl.replace(/\/+$/, "")}/bus/abbreviations`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to fetch abbreviation data.",
          );
        }

        const responseData = result.data;

        if (!responseData) {
          throw new Error("No abbreviation data was returned.");
        }

        setData({
          metadata: responseData.metadata || {},
          abbreviations: Array.isArray(responseData.abbreviations)
            ? responseData.abbreviations
            : [],
          units: Array.isArray(responseData.units) ? responseData.units : [],
          technical_codes: Array.isArray(responseData.technical_codes)
            ? responseData.technical_codes
            : [],
        });
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading data.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => controller.abort();
  }, [apiUrl, token]);

  // Filter terms
const filteredItems = useMemo(() => {
  if (!data) return [];

  const items =
    activeCategory === "all"
      ? [
          ...data.abbreviations,
          ...data.units,
          ...data.technical_codes,
        ]
      : data[activeCategory];

  const searchText = search.toLowerCase().trim();

  if (searchText.length === 0) return items;

  return items.filter((item) => {
    const searchableText = [
      item.term,
      item.expansion,
      item.description,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(searchText);
  });
}, [data, activeCategory, search]);

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[350px] w-full items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#205F8F]" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading abbreviation data...
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="w-full rounded-xl border border-red-200 bg-red-50 p-6">
        <h3 className="font-semibold text-red-700">
          Unable to load abbreviation data
        </h3>

        <p className="mt-2 text-sm text-red-600">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  return (
<div className="w-full min-w-0 space-y-6 pb-16">      {/* Page heading */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#173B63]">
          Abbreviations & Technical Terms
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Vehicle specification abbreviations, units and technical codes.
        </p>
      </div>

      {/* Statistics cards */}
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
        <div className="flex min-h-[112px] flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Abbreviations</p>

          <h3 className="text-3xl font-bold text-blue-600">
            {data.abbreviations.length}
          </h3>
        </div>

        <div className="flex min-h-[112px] flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Units</p>

          <h3 className="text-3xl font-bold text-emerald-600">
            {data.units.length}
          </h3>
        </div>

        <div className="flex min-h-[112px] flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Technical Codes</p>

          <h3 className="text-3xl font-bold text-purple-600">
            {data.technical_codes.length}
          </h3>
        </div>
      </div>

      {/* Search field */}
      <div className="relative w-full">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search abbreviation, meaning or description..."
          className="!h-12 !w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-700 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#205F8F] focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* Category filters */}
      <div className="flex w-full flex-wrap items-center gap-2">
        {categories.map((category) => {
          const isActive = activeCategory === category.value;

          return (
            <button
              key={category.value}
              type="button"
              onClick={() => setActiveCategory(category.value)}
              className={`
                !h-10 !w-auto shrink-0 rounded-lg px-5 text-sm font-semibold
                transition-all duration-200
                ${
                  isActive
                    ? "!border border-[#205F8F] !bg-[#205F8F] !text-white shadow-sm"
                    : "!border border-slate-200 !bg-white !text-slate-600 hover:!border-blue-300 hover:!bg-blue-50 hover:!text-[#205F8F]"
                }
              `}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      {/* Available terms heading */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div>
          <h3 className="text-lg font-bold text-slate-800">Available Terms</h3>

          <p className="mt-1 text-xs text-slate-500">
            Browse vehicle specification terminology.
          </p>
        </div>

        <span className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-semibold text-[#205F8F]">
          {filteredItems.length} results
        </span>
      </div>

      {/* Terms grid */}
      {filteredItems.length === 0 ? (
        <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
          <h4 className="font-semibold text-slate-700">No terms found</h4>

          <p className="mt-2 text-sm text-slate-500">
            Try another search term or select a different category.
          </p>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setActiveCategory("all");
            }}
            className="mt-4 rounded-lg bg-[#205F8F] px-4 py-2 text-sm font-medium text-white hover:bg-[#17496F]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3">
          {filteredItems.map((item, index) => (
            <div
  key={`${item.term}-${index}`}
  className="
  group flex h-auto min-h-[170px] min-w-0 w-full
  flex-col overflow-visible
  rounded-xl border border-slate-200
  bg-white p-5 shadow-sm
  transition-all duration-200
  hover:-translate-y-0.5
  hover:border-blue-300
  hover:shadow-md
"
>
              {/* Term badge */}
              <div>
                {/* <span className="inline-flex rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 text-sm font-bold tracking-wide text-[#205F8F]">
                  {item.term}
                </span> */}
                <span
  className="
    inline-flex
    h-11
    min-w-[100px]
    max-w-full
    items-center
    justify-center
    rounded-lg
    border border-blue-200
    bg-blue-50
    px-4
    py-2
    text-center
    text-sm
    font-bold
    leading-5
    tracking-wide
    text-[#205F8F]
    whitespace-normal
    break-words
    [overflow-wrap:anywhere]
  "
>
  {item.term}
</span>
              </div>

              {/* Expansion */}
             <h4
  className="
    mt-4 min-w-0 max-w-full
    whitespace-normal
    break-words
    [overflow-wrap:anywhere]
    text-base font-semibold leading-6
    text-slate-800
  "
>
  {item.expansion}
</h4>

             {/* Description */}
{item.description && (
  <p
    className="
      mt-2 block w-full min-w-0
      whitespace-normal
      break-normal
      [overflow-wrap:anywhere]
      text-sm leading-6 text-slate-500
    "
  >
    {item.description}
  </p>
)}
            </div>
          ))}
        </div>
      )}

{/* Terminology Notes */}
{data.metadata?.notes && data.metadata.notes.length > 0 && (
  <section
    className="
      w-full min-w-0
      rounded-xl
      border-2 border-blue-200
      bg-blue-50
      p-5
      shadow-sm
    "
  >
    <h3 className="mb-4 text-left text-base font-bold leading-6 text-[#173B63]">
      Terminology Notes
    </h3>

    <div className="flex flex-col gap-3">
      {data.metadata.notes.map((note, index) => (
        <div
          key={index}
          className="flex w-full min-w-0 items-start gap-3"
        >
          <span
            className="
              mt-[9px]
              h-1.5 w-1.5
              shrink-0
              rounded-full
              bg-slate-600
            "
          />

          <p className="m-0 min-w-0 flex-1 text-left text-sm leading-7 text-slate-600 [overflow-wrap:anywhere]">
            {note}
          </p>
        </div>
      ))}
    </div>
  </section>
)}
    </div>
  );
};

export default Abbreviation;
