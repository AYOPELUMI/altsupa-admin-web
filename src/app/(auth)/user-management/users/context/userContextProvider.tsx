import { UserProfile } from '@/store/auth';
import { Role } from '@/types/role';
import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useEffect } from 'react';

// Types


interface UserContextType {

    loading: boolean;
    centralState: string | null;
    selected: UserProfile | null;
    selectedRole: Role | null;
    users: UserProfile[]

    setLoading: (loading: boolean) => void;
    setUserCentralState: Dispatch<SetStateAction<string | null>>;
    setUsers: Dispatch<SetStateAction<UserProfile[] | []>>;
    setSelected: Dispatch<SetStateAction<UserProfile | null>>;
    setSelectedRole: Dispatch<SetStateAction<Role | null>>;
}

// Context
const UserContext = createContext<UserContextType | undefined>(undefined);

// Provider
export const UserProvider = ({ children }: { children: ReactNode }) => {


    const [loading, setLoading] = useState<boolean>(false);
    const [centralState, setUserCentralState] = useState<string | null>(null);
    const [selected, setSelected] = useState<UserProfile | null>(null);
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);
    const [users, setUsers] = useState<UserProfile[]>([]);


    useEffect(() => {
        if (centralState == null) {
            setSelected(null)
            setSelectedRole(null)
        }

    }, [centralState])

    const value: UserContextType = {
        centralState,
        loading,
        users,
        selected,
        selectedRole,

        setSelected,
        setSelectedRole,
        setUsers,
        setUserCentralState,
        setLoading,
    };

    return (
        <UserContext.Provider value={value}>
            {children}
        </UserContext.Provider>
    );
};

// Hook
export const useUserContext = (): UserContextType => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within a UserProvider');
    }
    return context;
};