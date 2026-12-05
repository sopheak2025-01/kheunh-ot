import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import { subscribeToNotifications } from "../services/notifications";

const NotificationsContext = createContext({ notifications: [], unreadCount: 0, loading: true, error: null });

/** One live Firestore listener per session, shared by the header badge and the Notifications page. */
export function NotificationsProvider({ children }) {
  const { user } = useAuth();
  const [state, setState] = useState({ notifications: [], loading: true, error: null });

  useEffect(() => {
    if (!user) {
      setState({ notifications: [], loading: false, error: null });
      return undefined;
    }
    setState(s => ({ ...s, loading: true, error: null }));
    return subscribeToNotifications(
      user.uid,
      (notifications) => setState({ notifications, loading: false, error: null }),
      (error) => setState({ notifications: [], loading: false, error })
    );
  }, [user]);

  const value = useMemo(() => ({
    ...state,
    unreadCount: state.notifications.filter(n => !n.isRead).length
  }), [state]);

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export const useNotifications = () => useContext(NotificationsContext);
