import React, { useEffect, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import FormFieldSelect from "../form fields/formFieldSelect";
import { Button } from "../ui/button";
import { format } from "date-fns";
import ModalComponent from "../modals/ModalComponent";
import { Form } from "../ui/form";
import useModal from "@/hooks/useModal";
import { FilterIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

export type FilterData = {
  label: string;
  options?: Array<{ label: string; value: string | number | boolean }>;
  inputType?: string;
  name: string;
  placeholder?: string;
  type: "select" | "input" | "checkbox" | "dateRange" | "range";
};

interface FilterProps {
  title?: string;
  filterData?: FilterData[];
  onFilter?: (data: Record<string, unknown>) => void;
}
export function Filter({ filterProps }: { filterProps: FilterProps }) {
  const { title, filterData, onFilter } = filterProps;
  const searchParams = useSearchParams();
  const router = useRouter()

  const form = useForm();
  const { control, handleSubmit, reset, trigger } = form
  const { toggle, isOpen, close, open } = useModal();


  const defaultValues = useMemo(() => {
    const values: Record<string, unknown> = {};
    filterData?.forEach((filter) => {
      values[filter.name] =
        filter.type === "dateRange"
          ? { startDate: "", endDate: "" }
          : "";
    });
    return values;
  }, [filterData]);

  /* --------------------------------------------
   Hydrate form from URL
  ---------------------------------------------*/
  useEffect(() => {
    const values: Record<string, any> = { ...defaultValues };
    console.log("hydrating filter form", searchParams, { defaultValues });
    filterData?.forEach((filter) => {
      if (filter.type === "dateRange") {
        values[filter.name] = {
          startDate:
            searchParams?.get(`dateRanges[${filter.name}][startDate]`) || "",
          endDate:
            searchParams?.get(`dateRanges[${filter.name}][endDate]`) || "",
        };
      } else {
        values[filter.name] =
          searchParams?.get(`${filter.name}`) || "";
      }
    });
    onFilter?.(values);

    reset(values);
  }, []);


  const onSubmit = async (data: Record<string, unknown>) => {
    const processedData: Record<string, unknown> = {};
    const params = new URLSearchParams(searchParams.toString());

    // Create a lookup map for faster type checking
    const dateRangeFields = new Set(
      filterData?.filter((filter) => filter.type === "dateRange")
        .map((filter) => filter.name)
    );

    // Single loop through data entries
    Object.entries(data).forEach(([key, value]) => {
      if (dateRangeFields.has(key)) {
        if (value && typeof value === "object") {
          const rangeData = value as Record<string, unknown>;

          const startDate = rangeData.startDate
            ? format(new Date(rangeData.startDate as string), "yyyy-MM-dd")
            : undefined;
          const endDate = rangeData.endDate
            ? format(new Date(rangeData.endDate as string), "yyyy-MM-dd")
            : undefined;

          // Add formatted date ranges if at least one date exists
          if (startDate || endDate) {
            processedData[`dateRanges[${key}][startDate]`] = startDate;
            processedData[`dateRanges[${key}][endDate]`] = endDate;
          }
        }
      } else {
        // Only add non-empty values to filters
        if (value !== "" && value !== undefined && value !== null) {
          processedData[`filters[${key}]`] = value;
        }
      }
    });
    filterData?.forEach((filter) => {
      const value = data[filter.name];

      if (filter.type === "dateRange") {
        const rangeData = value as { startDate?: string; endDate?: string } | undefined;
        if (rangeData?.startDate) {
          params.set(
            `dateRanges[${filter.name}][startDate]`,
            format(new Date(rangeData.startDate), "yyyy-MM-dd")
          );
        }
        if (rangeData?.endDate) {
          params.set(
            `dateRanges[${filter.name}][endDate]`,
            format(new Date(rangeData.endDate), "yyyy-MM-dd")
          );
        }
      } else if (value !== "" && value !== undefined && value !== null) {
        params.set(`${filter.name}`, String(value));
      }
    });

    close();
    onFilter?.(processedData);
    window.history.replaceState(null, "", `?${params.toString()}`);
  };

  const handleReset = () => {
    // Reset to default values instead of empty object
    reset(defaultValues);
    const params = new URLSearchParams(searchParams.toString());
    filterData?.forEach((filter) => {
      if (filter.type === "dateRange") {
        params.delete(`dateRanges[${filter.name}][startDate]`);
        params.delete(`dateRanges[${filter.name}][endDate]`);
      } else {
        params.delete(`${filter.name}`);
      }
    }
    );

    // Trigger form validation to clear any errors
    trigger();
    close()
    // Optional: You might want to call onFilter with empty data to clear filters
    onFilter?.({});
    window.history.replaceState(null, "", `?${params.toString()}`);
  };

  return (
    <ModalComponent
      onOpen={() => {
        toggle();
      }}
      isOpen={isOpen}
      title={`Filter ${title}`}
      buttonText={""}
      icon={FilterIcon}
    >
      <Form {...form}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-8 px-4"
        >
          {filterData?.map((filter, index) => (
            <div key={`${filter.name}-${index}`}>
              {filter.type === "input" && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">{filter.label}</label>
                  <Controller
                    control={control}
                    name={filter.name}
                    defaultValue=""
                    render={({ field }) => (
                      <Input
                        type={filter.inputType || "text"}
                        placeholder={filter.placeholder || `Enter ${filter.label}`}
                        {...field}
                        value={field.value || ""}
                      />
                    )}
                  />
                </div>
              )}

              {filter.type === "select" && filter.options && (
                <FormFieldSelect
                  placeholder={filter.placeholder || `Select ${filter.label}`}
                  name={filter.name}
                  label={filter.label}
                  values={filter.options}
                  control={control}

                />
              )}

              {filter.type === "dateRange" && (
                <div className="col-span-1 lg:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {filter.label}
                  </label>
                  <div className="flex flex-col md:flex-row gap-2">
                    <div className="flex-1">
                      <Controller
                        control={control}
                        name={`${filter.name}.startDate`}
                        defaultValue=""
                        render={({ field }) => (
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">
                              Start Date
                            </label>
                            <Input
                              type="date"
                              className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                              {...field}
                              value={field.value || ""}
                            />
                          </div>
                        )}
                      />
                    </div>
                    <div className="flex-1">
                      <Controller
                        control={control}
                        name={`${filter.name}.endDate`}
                        defaultValue=""
                        render={({ field }) => (
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">
                              End Date
                            </label>
                            <Input
                              type="date"
                              className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                              {...field}
                              value={field.value || ""}
                            />
                          </div>
                        )}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          <div className="col-span-2 flex justify-end space-x-4 pb-4">
            <Button
              variant={"ghost"}
              type="button"
              onClick={handleReset}
              className="bg-gray-200 text-gray-800"
            >
              Reset
            </Button>
            <Button
              variant={"default"}
              type="submit"
              className="px-4 py-2 text-center text-sm font-semibold"
            >
              Apply Filter
            </Button>
          </div>
        </form>
      </Form>
    </ModalComponent>
  );
}