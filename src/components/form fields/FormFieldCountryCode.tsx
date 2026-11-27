"use client";

import { useState, useMemo } from "react";
import {
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getCountries, getCountryCallingCode } from "react-phone-number-input";
import enLabels from "react-phone-number-input/locale/en.json";
import { ChevronDown } from "lucide-react";
import { Path } from "react-hook-form";

function countryCodeToFlag(code: string): string {
    return code
        .toUpperCase()
        .split("")
        .map((char) => String.fromCodePoint(0x1f1e6 + char.charCodeAt(0) - 65))
        .join("");
}

const ALL_COUNTRIES = getCountries().map((code) => ({
    code,
    name: (enLabels as Record<string, string>)[code] ?? code,
    dialCode: `+${getCountryCallingCode(code)}`,
    flag: countryCodeToFlag(code),
}));

// ─── Standalone (non-RHF) component ─────────────────────────────────────────
interface CountryCodeSelectProps {
    value: string;
    onChange: (dialCode: string) => void;
    label?: string;
}

export function CountryCodeSelect({ value, onChange, label = "Country Code" }: CountryCodeSelectProps) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        if (!q) return ALL_COUNTRIES;
        return ALL_COUNTRIES.filter(
            (c) => c.name.toLowerCase().includes(q) || c.dialCode.includes(q)
        );
    }, [search]);

    const selected = ALL_COUNTRIES.find((c) => c.dialCode === value);

    return (
        <div className="space-y-2">
            {label && <label className="text-sm font-medium leading-none">{label}</label>}
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button type="button" variant="outline" className="w-full justify-between font-normal">
                        {selected ? (
                            <span className="flex items-center gap-2">
                                <span className="text-base">{selected.flag}</span>
                                <span>{selected.dialCode}</span>
                            </span>
                        ) : (
                            <span className="text-muted-foreground">Select code</span>
                        )}
                        <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-72 p-2" align="start">
                    <Input
                        placeholder="Search country..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="mb-2"
                    />
                    <ScrollArea className="h-64">
                        {filtered.map((country) => (
                            <button
                                key={country.code}
                                type="button"
                                onClick={() => {
                                    onChange(country.dialCode);
                                    setOpen(false);
                                    setSearch("");
                                }}
                                className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-accent ${value === country.dialCode ? "bg-accent" : ""}`}
                            >
                                <span className="text-base">{country.flag}</span>
                                <span className="flex-1 text-left">{country.name}</span>
                                <span className="text-muted-foreground shrink-0">{country.dialCode}</span>
                            </button>
                        ))}
                        {filtered.length === 0 && (
                            <p className="py-4 text-center text-sm text-muted-foreground">No results</p>
                        )}
                    </ScrollArea>
                </PopoverContent>
            </Popover>
        </div>
    );
}

// ─── React Hook Form wrapper ──────────────────────────────────────────────────
interface FormFieldCountryCodeProps<T extends Record<string, any>> {
    control: any;
    name: Path<T>;
    label?: string;
    description?: string;
}

const FormFieldCountryCode = <T extends Record<string, any>>({
    control,
    name,
    label = "Country Code",
    description,
}: FormFieldCountryCodeProps<T>) => {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        if (!q) return ALL_COUNTRIES;
        return ALL_COUNTRIES.filter(
            (c) => c.name.toLowerCase().includes(q) || c.dialCode.includes(q)
        );
    }, [search]);

    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => {
                const selected = ALL_COUNTRIES.find((c) => c.dialCode === field.value);

                return (
                    <FormItem>
                        {label && <FormLabel>{label}</FormLabel>}
                        <FormControl>
                            <Popover open={open} onOpenChange={setOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="w-full justify-between font-normal"
                                    >
                                        {selected ? (
                                            <span className="flex items-center gap-2">
                                                <span className="text-base">{selected.flag}</span>
                                                <span>{selected.dialCode}</span>
                                            </span>
                                        ) : (
                                            <span className="text-muted-foreground">Select code</span>
                                        )}
                                        <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-72 p-2" align="start">
                                    <Input
                                        placeholder="Search country..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="mb-2"
                                    />
                                    <ScrollArea className="h-64">
                                        {filtered.map((country) => (
                                            <button
                                                key={country.code}
                                                type="button"
                                                onClick={() => {
                                                    field.onChange(country.dialCode);
                                                    setOpen(false);
                                                    setSearch("");
                                                }}
                                                className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-accent ${field.value === country.dialCode ? "bg-accent" : ""}`}
                                            >
                                                <span className="text-base">{country.flag}</span>
                                                <span className="flex-1 text-left">{country.name}</span>
                                                <span className="text-muted-foreground shrink-0">{country.dialCode}</span>
                                            </button>
                                        ))}
                                        {filtered.length === 0 && (
                                            <p className="py-4 text-center text-sm text-muted-foreground">No results</p>
                                        )}
                                    </ScrollArea>
                                </PopoverContent>
                            </Popover>
                        </FormControl>
                        {description && <FormDescription>{description}</FormDescription>}
                        <FormMessage />
                    </FormItem>
                );
            }}
        />
    );
};

export default FormFieldCountryCode;
