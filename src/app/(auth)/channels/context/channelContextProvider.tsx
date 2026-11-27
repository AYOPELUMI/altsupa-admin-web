"use client"

import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useEffect } from 'react';
import { ChannelType } from '../api/get-all-channels';

// Types


interface ChannelContextType {

    loading: boolean;
    centralState: string | null;
    selected: ChannelType | null;

    setLoading: (loading: boolean) => void;
    setChannelCentralState: Dispatch<SetStateAction<string | null>>;
    setSelected: Dispatch<SetStateAction<ChannelType | null>>;
}

// Context
const ChannelContext = createContext<ChannelContextType | undefined>(undefined);

// Provider
export const ChannelProvider = ({ children }: { children: ReactNode }) => {


    const [loading, setLoading] = useState<boolean>(false);
    const [centralState, setChannelCentralState] = useState<string | null>(null);
    const [selected, setSelected] = useState<ChannelType | null>(null);


    useEffect(() => {
        if (centralState == null) {
            setSelected(null)
        }

    }, [centralState])

    const value: ChannelContextType = {
        centralState,
        loading,
        selected,

        setSelected,

        setChannelCentralState,
        setLoading,
    };

    return (
        <ChannelContext.Provider value={value}>
            {children}
        </ChannelContext.Provider>
    );
};

// Hook
export const useChannelContext = (): ChannelContextType => {
    const context = useContext(ChannelContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within a ChannelProvider');
    }
    return context;
};