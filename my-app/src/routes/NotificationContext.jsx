import React, { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import axios from "axios";

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]); // Store notifications array

  useEffect(() => {
    const socket = io("https://api.imwcrm.in/");

    // Fetch the initial notifications data
    const fetchNotifications = async () => {
      try {
        // console.log("Fetching notifications...");
        const { data } = await axios.get(
          "https://api.imwcrm.in/notificationsData"
        );
        // console.log("Fetched data:", data);

        if (data && data.length > 0) {
          setNotifications(data); // Assuming the backend sends an array of notifications
          // console.log("Notifications set:", data);
        } else {
          // console.log("No notifications available.");
        }
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    };

    fetchNotifications();

    // Listen for new notifications
    socket.on("newNotification", (newNotification) => {
      // console.log("New notification received:", newNotification);
      setNotifications((prevNotifications) => {
        const updatedNotifications = [...prevNotifications, newNotification];
        // console.log("Updated notifications array:", updatedNotifications);
        return updatedNotifications;
      });
    });

    return () => {
      console.log("Disconnecting socket...");
      socket.disconnect();
    };
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, setNotifications }}>
      {children}
    </NotificationContext.Provider>
  );
};
