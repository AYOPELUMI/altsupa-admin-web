import React, { JSX, useEffect, useState } from "react";
import Select, { ActionMeta, MultiValue, SingleValue } from "react-select"
import { Controller, Control, ControllerRenderProps, ControllerFieldState, UseFormStateReturn } from "react-hook-form";

interface ISelect {
  label: string;
  value: string | number | boolean;
}

interface CustomSelectProps {
  fieldProp?: {
    required?: boolean;
    error?: string;
    description?: string;
    invalid?: boolean;
  };
  selectProp?: {
    placeholder?: string;
    isDisabled?: boolean;
    isClearable?: boolean;
    isSearchable?: boolean;
    isMultiple?: boolean;
    isLoading?: boolean;
    onInputChange?: (inputValue: string) => void;
  };
  data: Array<ISelect>;
  label: string;
  name?: string;
  control?: Control<any>;
  value?: string | string[] | number | number[] | boolean | boolean[];
  onChange?: (
    value: string | string[] | number | number[] | boolean | boolean[] | null
  ) => void;
  getId?: (value: any) => void;
}

export const CustomSelect = ({
  fieldProp,
  selectProp,
  data,
  label,
  name,
  control,
  value,
  getId,
  onChange,
}: CustomSelectProps): JSX.Element => {
  // Local state for direct control mode (when not using react-hook-form)
  const [localValue, setLocalValue] = useState<
    string | number | boolean | string[] | number[] | boolean[] | null | undefined
  >(value);

  useEffect(() => {
    setLocalValue(value);
    //console.log(value);
  }, [value]);

  // Handle direct changes when not using react-hook-form
  const handleDirectChange = (
    newValue: MultiValue<ISelect> | SingleValue<ISelect>,
    actionMeta: ActionMeta<ISelect>
  ) => {
    if (selectProp?.isMultiple) {
      const incomingValues = Array.isArray(newValue)
        ? newValue.map((item) => item.value)
        : [];

      const existingValues = Array.isArray(localValue) ? localValue : [];

      let nextValues: typeof incomingValues = [];

      switch (actionMeta.action) {
        case "select-option":
        case "create-option":
          nextValues = Array.from(
            new Set([...existingValues, ...incomingValues])
          );
          break;

        case "remove-value":
        case "pop-value":
        case "clear":
          nextValues = incomingValues;
          break;

        default:
          nextValues = incomingValues;
      }

      setLocalValue(nextValues);
      onChange?.(nextValues);
    } else {
      const singleValue = newValue ? (newValue as ISelect).value : null;
      setLocalValue(singleValue);
      onChange?.(singleValue);
    }
  };

  // Handle react-hook-form changes
  const handleControllerChange = (
    newValue: MultiValue<ISelect> | SingleValue<ISelect>,
    actionMeta: ActionMeta<ISelect>,
    field: ControllerRenderProps<any, string>
  ) => {
    if (selectProp?.isMultiple) {
      const incomingValues = Array.isArray(newValue)
        ? newValue.map((item) => item.value)
        : [];

      const existingValues = Array.isArray(field.value)
        ? field.value
        : [];

      let nextValues: typeof incomingValues = [];

      switch (actionMeta.action) {
        case "select-option":
        case "create-option":
          nextValues = Array.from(
            new Set([...existingValues, ...incomingValues])
          );
          break;

        case "remove-value":
        case "pop-value":
        case "clear":
          nextValues = incomingValues;
          break;

        default:
          nextValues = incomingValues;
      }

      field.onChange(nextValues);
    } else {
      field.onChange(newValue ? (newValue as ISelect).value : null);
    }
  };

  const renderSelect = (field?: ControllerRenderProps<any, string>, fieldState?: ControllerFieldState, formState?: UseFormStateReturn<any>) => {
    // Determine if we're using react-hook-form or direct control
    const isDirectControl = !field;
    const currentValue = isDirectControl ? localValue : field?.value;


    // For direct control, use the provided onChange handler
    const handleChange = isDirectControl
      ? handleDirectChange
      : (newValue: MultiValue<ISelect> | SingleValue<ISelect>, actionMeta: ActionMeta<ISelect>) =>
        handleControllerChange(newValue, actionMeta, field);

    // Calculate the correct value for the Select component
    const selectValue = selectProp?.isMultiple
      ? data.filter((option) =>
        Array.isArray(currentValue)
          ? currentValue.map(String).includes(option.value.toString()) // normalize
          : currentValue == option.value.toString()
      )
      : currentValue === null ||
        currentValue === undefined ||
        currentValue === ""
        ? null
        : data?.find((option) => option.value.toString() === currentValue.toString()) || null;


    // setFacilityName(currentValue)
    return (
      <div className="flex flex-col space-y-2">
        {/* Label */}
        <label className="text-sm font-medium text-gray-700">
          {label}{" "}
          {fieldProp?.required && <span className="text-red-500">*</span>}
        </label>

        {/* Select Component */}
        <Select
          options={data}
          placeholder={selectProp?.placeholder || "Select an option"}
          isDisabled={selectProp?.isDisabled}
          isClearable={selectProp?.isClearable}
          isSearchable={selectProp?.isSearchable}
          isMulti={selectProp?.isMultiple}
          className="react-select-container"
          classNamePrefix="react-select"
          value={selectValue}
          onChange={handleChange}
          onInputChange={selectProp?.onInputChange}
          isLoading={selectProp?.isLoading}



        />

        {/* Description */}
        {fieldProp?.description && (
          <p className="text-sm text-gray-500">{fieldProp.description}</p>
        )}

        {/* Error Message */}
        {fieldProp?.invalid && fieldProp?.error && (
          <p className="text-sm text-red-500">{fieldProp.error}</p>
        )}
        {/* Error Message */}
        {fieldState?.error && (
          <p className="text-sm text-red-500">{fieldState.error.message}</p>
        )}
      </div>
    );
  };

  if (control && name) {
    return (
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState, formState }) => renderSelect(field, fieldState, formState)}
      />
    );
  }

  return renderSelect();
};
