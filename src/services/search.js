import { normalizeCategory } from "./categories";
import { toMillis } from "../lib/format";

export const DEFAULT_FILTERS = {
  keyword: "",
  type: "all",
  category: "all",
  status: "active",
  sortBy: "newest"
};

const SEARCH_FIELDS = ["itemName", "description", "location", "category"];

/** Pure filter + sort over already-loaded reports. */
export function filterReports(reports, filters) {
  const { keyword, type, category, status, sortBy } = { ...DEFAULT_FILTERS, ...filters };
  const term = normalizeCategory(keyword);
  const wantType = normalizeCategory(type) || "all";
  const wantCategory = normalizeCategory(category) || "all";
  const wantStatus = normalizeCategory(status) || "all";

  return reports
    .filter(item => {
      const matchesKeyword = !term ||
        SEARCH_FIELDS.some(f => item[f] && String(item[f]).toLowerCase().includes(term));
      const matchesType = wantType === "all" || normalizeCategory(item.reportType) === wantType;
      const matchesCategory = wantCategory === "all" || normalizeCategory(item.category) === wantCategory;
      const matchesStatus = wantStatus === "all" || normalizeCategory(item.status || "active") === wantStatus;
      return matchesKeyword && matchesType && matchesCategory && matchesStatus;
    })
    .sort((a, b) => {
      const diff = toMillis(a.createdAt) - toMillis(b.createdAt);
      return sortBy === "oldest" ? diff : -diff;
    });
}
