import { Navigate, useLocation } from "react-router-dom";
import { legacyLinkToRoute } from "../../lib/links";
import NotFound from "../../pages/NotFound";

/** Sends old bookmarks such as /browse.html?type=found or /item-details.html?id=x to the new routes. */
export default function LegacyRedirect() {
  const { pathname, search } = useLocation();
  const target = legacyLinkToRoute(pathname.replace(/^\//, "") + search);
  return target ? <Navigate to={target} replace /> : <NotFound />;
}
