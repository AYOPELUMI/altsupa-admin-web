import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useEffect } from "react";
import { Product } from "../api/get-all-products";

interface ProductContextType {
    loading: boolean;
    centralState: string | null;
    selected: Product | null;
    setLoading: (loading: boolean) => void;
    setCentralState: Dispatch<SetStateAction<string | null>>;
    setSelected: Dispatch<SetStateAction<Product | null>>;
}

// Create Context
const ProductContext = createContext<ProductContextType | undefined>(undefined);

// Provider
export const ProductProvider = ({ children }: { children: ReactNode }) => {
    const [loading, setLoading] = useState(false);
    const [centralState, setCentralState] = useState<string | null>(null);
    const [selected, setSelected] = useState<Product | null>(null);

    useEffect(() => {
        if (centralState === null) {
            setSelected(null);
        }
    }, [centralState]);

    const value: ProductContextType = {
        loading,
        centralState,
        selected,
        setLoading,
        setCentralState,
        setSelected,
    };

    return (
        <ProductContext.Provider value={value} >
            {children}
        </ProductContext.Provider>
    );
};

// Hook
export const useProductContext = (): ProductContextType => {
    const context = useContext(ProductContext);
    if (context === undefined) {
        throw new Error("useProductContext must be used within a ProductProvider");
    }
    return context;
};
