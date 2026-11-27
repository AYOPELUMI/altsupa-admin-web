"use client";

import { useEffect, useMemo, useState } from "react";
import { CustomSelect } from "@/components/form fields/custom-select";
import { useGetAllUsersApi } from "../../user-management/users/api/get-all-users";

interface ChannelOwnerSelectProps {
    value: string;
    onChange: (value: string) => void;
    initialOwner?: { userId: number; userName: string; email: string } | null;
    disabled?: boolean;
}

export function ChannelOwnerSelect({ value, onChange, initialOwner, disabled }: ChannelOwnerSelectProps) {
    const [search, setSearch] = useState("");
    const [selectedOption, setSelectedOption] = useState<{ value: string; label: string } | null>(null);
    const usersQuery = useGetAllUsersApi({
        pageSize: 100,
        search,
        "filters[isSystemUser]": true,
        "filters[isActive]": true,
    });

    const options = useMemo(() => {
        const users = usersQuery.data?.data ?? [];
        const mapped = users.map((user) => ({
            value: user.id?.toString() ?? "",
            label: `${user.firstName ?? ""} ${user.lastName ?? ""} (${user.email ?? ""})`.trim(),
        }));
        const retainedOption = selectedOption ?? (initialOwner ? {
            value: initialOwner.userId.toString(),
            label: `${initialOwner.userName} (${initialOwner.email})`,
        } : null);
        if (retainedOption && !mapped.some(option => option.value === retainedOption.value)) {
            mapped.unshift(retainedOption);
        }
        return mapped;
    }, [initialOwner, selectedOption, usersQuery.data]);

    useEffect(() => {
        if (!value) {
            setSelectedOption(null);
            return;
        }
        const matchingOption = options.find(option => option.value === value);
        if (matchingOption) {
            setSelectedOption(current =>
                current?.value === matchingOption.value && current.label === matchingOption.label
                    ? current
                    : matchingOption
            );
        }
    }, [options, value]);

    const handleChange = (selected: string | string[] | number | number[] | boolean | boolean[] | null) => {
        const selectedValue = selected?.toString() ?? "";
        const matchingOption = options.find(option => option.value === selectedValue) ?? null;
        setSelectedOption(matchingOption);
        onChange(selectedValue);
        if (selectedValue) setSearch("");
    };

    return (
        <div className="space-y-2">
            <CustomSelect
                label="Channel owner"
                data={options}
                value={value}
                onChange={handleChange}
                selectProp={{
                    placeholder: "Search by name or email",
                    isClearable: true,
                    isSearchable: true,
                    isDisabled: disabled,
                    isLoading: usersQuery.isLoading,
                    onInputChange: setSearch,
                }}
            />
            <p className="text-sm text-muted-foreground">
                Select an existing system user. Saving assigns the ChannelOwner role and Partner dashboard access.
            </p>
        </div>
    );
}
