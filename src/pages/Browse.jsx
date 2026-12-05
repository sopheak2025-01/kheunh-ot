import { useMemo, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import ReportCard from "../components/reports/ReportCard";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/States";
import { useCategories } from "../hooks/useCategories";
import { useLoader } from "../hooks/useLoader";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { getApprovedReports } from "../services/reports";
import { DEFAULT_FILTERS, filterReports } from "../services/search";
import { normalizeCategory } from "../services/categories";

const PAGE_SIZE = 30;
const RESET_FILTERS = { ...DEFAULT_FILTERS, status: "all" };

/** Match a URL value like "keys" to its option value "Keys"; unknown values become "all". */
function matchOption(options, raw) {
  const target = normalizeCategory(raw);
  if (!target) return "all";
  return options.find(o => normalizeCategory(o) === target) || "all";
}

/** Remount when the query string changes (e.g. clicking "View All Found" while already on Browse). */
export default function BrowseRoute() {
  const { search } = useLocation();
  return <Browse key={search} />;
}

function Browse() {
  useDocumentTitle("Browse Items");
  const [searchParams] = useSearchParams();
  const categories = useCategories();
  const { data: reports, loading, error, reload } = useLoader(getApprovedReports, [], []);

  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    keyword: searchParams.get("q") || "",
    type: matchOption(["lost", "found"], searchParams.get("type")),
    category: searchParams.get("category") || "all"
  }));
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Resolve a URL category (any casing) against the loaded list
  const selectedCategory = filters.category === "all" ? "all" : matchOption(categories, filters.category);

  const results = useMemo(
    () => filterReports(reports, { ...filters, category: selectedCategory }),
    [reports, filters, selectedCategory]
  );

  const update = (patch) => {
    setFilters(f => ({ ...f, ...patch }));
    setVisibleCount(PAGE_SIZE);
  };
  const reset = () => update(RESET_FILTERS);
  const bind = (key) => ({ value: filters[key], onChange: (e) => update({ [key]: e.target.value }) });

  return (
    <main className="page-wrapper">
      <div className="page-header">
        <div className="page-header-text">
          <h1>Browse Lost &amp; Found Items</h1>
          <p>Search active campus reports, apply filters, and help belongings return home.</p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <Link to="/report/lost" className="btn btn-danger btn-sm"><i className="fa-solid fa-plus" /> Lost Item</Link>
          <Link to="/report/found" className="btn btn-accent btn-sm"><i className="fa-solid fa-plus" /> Found Item</Link>
        </div>
      </div>

      <div style={{ background: "white", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "1.25rem", marginBottom: "2rem", boxShadow: "var(--shadow-xs)" }}>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ flex: 2, minWidth: 240 }}>
            <input type="text" className="form-control" placeholder="Search item, location, keyword..." aria-label="Search" {...bind("keyword")} />
          </div>
          <div style={{ flex: 1, minWidth: 140 }}>
            <select className="form-control" aria-label="Type" {...bind("type")}>
              <option value="all">All Types</option>
              <option value="lost">Lost Only</option>
              <option value="found">Found Only</option>
            </select>
          </div>
          <div style={{ flex: 1, minWidth: 160 }}>
            <select className="form-control" aria-label="Category" value={selectedCategory} onChange={(e) => update({ category: e.target.value })}>
              <option value="all">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ flex: 1, minWidth: 130 }}>
            <select className="form-control" aria-label="Status" {...bind("status")}>
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="claimed">Owner Verified</option>
              <option value="resolved">Returned</option>
            </select>
          </div>
          <div style={{ flex: 1, minWidth: 140 }}>
            <select className="form-control" aria-label="Sort" {...bind("sortBy")}>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
          <button type="button" className="btn btn-outline" title="Reset all filters" onClick={reset}>
            <i className="fa-solid fa-rotate-left" /> Reset
          </button>
        </div>

        <div style={{ marginTop: "0.9rem", display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
          {["all", ...categories].map(c => (
            <button
              key={c}
              type="button"
              className={`btn btn-sm ${selectedCategory === c ? "btn-primary" : "btn-outline"}`}
              onClick={() => update({ category: c })}
            >
              {c === "all" ? "All Categories" : c}
            </button>
          ))}
        </div>

        <div style={{ marginTop: "1rem", fontSize: "0.85rem", color: "var(--text-muted)" }}>
          {loading ? "Loading reports..." : `${results.length} reports found`}
        </div>
      </div>

      {loading && <LoadingState message="Loading reports..." />}

      {!loading && error && (
        <ErrorState error={error} title="Could not load reports" onRetry={reload} />
      )}

      {!loading && !error && results.length === 0 && (
        <EmptyState icon="fa-solid fa-magnifying-glass" title="No matching reports found">
          <p>Try modifying your keyword, switching filters, or resetting the search.</p>
          <button type="button" className="btn btn-outline" onClick={reset}>Clear Filters</button>
        </EmptyState>
      )}

      {!loading && results.length > 0 && (
        <>
          <div className="item-grid">
            {results.slice(0, visibleCount).map(r => <ReportCard key={r.id} report={r} />)}
          </div>
          {visibleCount < results.length && (
            <div style={{ textAlign: "center", marginTop: "2rem" }}>
              <button type="button" className="btn btn-outline" onClick={() => setVisibleCount(n => n + PAGE_SIZE)}>
                Show more ({results.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
