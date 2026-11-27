import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useEffect } from "react";
import { TagCategory } from "../api/get-all-tag-categories";


interface TagCategoryContextType {
    loading: boolean;
    centralState: string | null;
    selected: TagCategory | null;
    setLoading: (loading: boolean) => void;
    setCentralState: Dispatch<SetStateAction<string | null>>;
    setSelected: Dispatch<SetStateAction<TagCategory | null>>;
}

// Create Context
const TagCategoryContext = createContext<TagCategoryContextType | undefined>(undefined);

// Provider
export const TagCategoryProvider = ({ children }: { children: ReactNode }) => {
    const [loading, setLoading] = useState(false);
    const [centralState, setCentralState] = useState<string | null>(null);
    const [selected, setSelected] = useState<TagCategory | null>(null);

    useEffect(() => {
        if (centralState === null) {
            setSelected(null);
        }
    }, [centralState]);

    const value: TagCategoryContextType = {
        loading,
        centralState,
        selected,
        setLoading,
        setCentralState,
        setSelected,
    };

    return (
        <TagCategoryContext.Provider value={value} >
            {children}
        </TagCategoryContext.Provider>
    );
};

// Hook
export const useTagCategoryContext = (): TagCategoryContextType => {
    const context = useContext(TagCategoryContext);
    if (context === undefined) {
        throw new Error("useTabCategoryContext must be used within a TagCategoryProvider");
    }
    return context;
};
