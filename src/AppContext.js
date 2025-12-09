import React, { createContext, useState } from "react";

export const AppContext = createContext(null);

export function AppProvider({ children }) {
    const [bookingDetails, setBookingDetails] = useState({
        departureDate: "",
        returnDate: "",
        from: "",
        to: "",
        oneWay: false,
        passengers: 1,
    });

    return (
        <AppContext.Provider value={{ bookingDetails, setBookingDetails }}>
            {children}
        </AppContext.Provider>
    );
}
