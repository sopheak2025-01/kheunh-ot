import { useEffect, useState } from "react";
import { DEFAULT_CATEGORIES, getActiveCategories } from "../services/categories";

/** Active category names; starts with the defaults so selects render immediately. */
export function useCategories() {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  useEffect(() => {
    let alive = true;
    getActiveCategories().then(list => { if (alive) setCategories(list); });
    return () => { alive = false; };
  }, []);
  return categories;
}
