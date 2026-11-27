import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useEffect } from "react";
import { Vendor} from "../api/get-all-vendors";

interface VendorContextType {
    loading: boolean;
    centralState: string | null;
    selected: Vendor | null;
    setLoading: (loading: boolean) => void;
    setCentralState: Dispatch<SetStateAction<string | null>>;
    setSelected: Dispatch<SetStateAction<Vendor | null>>;
}

// Create Context
const VendorContext = createContext<VendorContextType | undefined>(undefined);

// Provider
export const VendorProvider = ({ children }: { children: ReactNode }) => {
    const [loading, setLoading] = useState(false);
    const [centralState, setCentralState] = useState<string | null>(null);
    const [selected, setSelected] = useState<Vendor | null>(null);

    useEffect(() => {
        if (centralState === null) {
            setSelected(null);
        }
    }, [centralState]);

    const value: VendorContextType = {
        loading,
        centralState,
        selected,
        setLoading,
        setCentralState,
        setSelected,
    };

    return (
        <VendorContext.Provider value={value} >
            {children}
        </VendorContext.Provider>
    );
};

// Hook
export const useVendorContext = (): VendorContextType => {
    const context = useContext(VendorContext);
    if (context === undefined) {
        throw new Error("useVendorContext must be used within a ProductProvider");
    }
    return context;
};
