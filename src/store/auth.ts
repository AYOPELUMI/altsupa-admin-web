import { Role } from "@/types/role";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface Company {
  companyId: number;
  companyName: string;
  companyCode?: string;
  companyAddress?: string | null;
  companyEmail?: string | null;
  companyPhone?: string | null;
  fhirId?: string | number | null;
  companyWebsite?: string | null;
  companyLogo?: string | null;
  companyPrimaryColor?: string | null;
  companySecondaryColor?: string | null;
  companyStatus?: string;
}

export type AccommodationType = 'OWNED' | 'RENTED' | 'LEASED' | 'OTHER';

export interface Accommodation {
  id: number;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  startDate: string;
  endDate: string;
  isCurrentAccommodation: boolean;
  accommodationType: AccommodationType;
}

export interface Employment {
  id: number;
  role: string;
  companyName: string;
  companyAddress: string;
  startDate: string;
  endDate: string;
  isCurrentEmployment: boolean;
}
export type RelationshipType =
  | 'FATHER'
  | 'MOTHER'
  | 'SPOUSE'
  | 'CHILD'
  | 'SIBLING'
  | 'OTHER'

export interface Dependant {
  id: number;
  fullName: string;
  phone: Phone;
  relationShip: RelationshipType;
  isPrimary: boolean;
}

export interface KycDetails {
  accommodations: Accommodation[];
  employments: Employment[];
  dependants: Dependant[];
}

export interface Phone {
  countryCode: string;
  number: string;
}

export interface UserProfile {
  id?: number;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  email?: string;
  createdAt?: string;
  updatedAt?: string;
  dateOfBirth?: string;
  emailVerified?: boolean;
  phone?: Phone;
  lastLoginAt?: string;
  shouldChangePassword?: boolean;
  roles?: Role[];
  profilePicture?: string;
  isKycVerified?: boolean;
  kycVerifiedAt?: string;
  referralCode?: string;
  kycDetails?: KycDetails;
  isSystemUser?: boolean
  isActive?: boolean
  roleIds?: number[]
  status?: boolean
  is2FaEnabled?: boolean
  gender?: string
  maritalStatus?: string
  bvn?: string
  onboardingSource?: string
  eligibilityAmount?: number
  creditScore?: number;
  bankCredentials?: AccountItem[];
  isBvnVerified?: boolean
  bvnVerifiedAt?: string
  isKycCompleted?: boolean
  kycCompletedAt?: string
}

export interface AccountItem {
  id: number,
  accountNumber: string,
  bankName: string,
  accountName: string,
  isAltBankCustomer: boolean,
  isPrimaryAccount: boolean,
  isVerified: boolean
}

export interface AuthUser extends UserProfile {
  accessToken?: string;
  refreshToken?: string;
};

export interface AuthState {
  user: AuthUser | null;
  userCompanies: Company[];
  selectedCompany: Company | null;
  permissions: string[];
  _hasHydrated: boolean; // Add hydration state
  setUser: (user: AuthUser | null) => void;
  setUserCompanies: (companies: Company[]) => void;
  setSelectedCompany: (company: Company) => void;
  setPermissions: (permissions: string[]) => void;
  setHasHydrated: (state: boolean) => void; // Method to set hydration state
}

const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      userCompanies: [],
      selectedCompany: null,
      permissions: [],
      _hasHydrated: false,
      setUser: (user: AuthUser | null) => set({ user }),
      setUserCompanies: (companies) =>
        set({ userCompanies: companies, selectedCompany: companies[0] }),
      setSelectedCompany: (company) => set({ selectedCompany: company }),
      setPermissions: (permissions) => set({ permissions }),
      setHasHydrated: (state) => set({ _hasHydrated: state }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => sessionStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export default useAuthStore;
