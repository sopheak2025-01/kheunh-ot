import { useEffect } from "react";

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | KHEUNH-OT` : "KHEUNH-OT | Campus Lost & Found";
  }, [title]);
}
