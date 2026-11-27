"use client"

import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useEffect } from 'react';
import { Category } from '../api/get-all-categories';

interface CategoryContextType {

    loading: boolean;
    centralState: string | null;
    selected: Category | null;

    setLoading: (loading: boolean) => void;
    setCategoryCentralState: Dispatch<SetStateAction<string | null>>;
    setSelected: Dispatch<SetStateAction<Category | null>>;
}

// Context
const CategoryContext = createContext<CategoryContextType | undefined>(undefined);

// Provider
export const CategoryProvider = ({ children }: { children: ReactNode }) => {


    const [loading, setLoading] = useState<boolean>(false);
    const [centralState, setCategoryCentralState] = useState<string | null>(null);
    const [selected, setSelected] = useState<Category | null>(null);


    useEffect(() => {
        if (centralState == null) {
            setSelected(null)
        }

    }, [centralState])

    const value: CategoryContextType = {
        centralState,
        loading,
        selected,

        setSelected,

        setCategoryCentralState,
        setLoading,
    };

    return (
        <CategoryContext.Provider value={value}>
            {children}
        </CategoryContext.Provider>
    );
};

// Hook
export const useCategoryContext = (): CategoryContextType => {
    const context = useContext(CategoryContext);
    if (context === undefined) {
        throw new Error('useCategory must be used within a CategoryProvider');
    }
    return context;
};