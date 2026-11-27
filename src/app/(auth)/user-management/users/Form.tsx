"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useUserHook, UseUserHookType } from "./hook";
import { Controller, FieldValues, SubmitHandler } from "react-hook-form";
import FormFieldInput from "@/components/form fields/formFieldInput";
import { Form } from "@/components/ui/form";
import ModalComponent from "@/components/modals/ModalComponent";
import { useGetAllRolesApi } from "../roles/api/get-all-roles";
import { CustomSelect } from "@/components/form fields/custom-select";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format, parse } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import FormFieldCountryCode from "@/components/form fields/FormFieldCountryCode";
import { useUserContext } from "./context/userContextProvider";
import { STATE_KEYS } from "@/constant/state_key";
import { useGetAUserApi } from "./api/gat-a-user";
import { Role } from "@/types/role";
import FormFieldSelect from "@/components/form fields/formFieldSelect";
import { useGetUsersOnboardingSourceApi } from "./api/get-user-onboarding-source";

type UserFormValues = {
  firstName: string;
  middleName?: string;
  lastName: string;
  roleIds: string[];
  id?: string | number | null;
  email: string;
  portal: "ADMIN" | "PARTNER" | "USER";
  dateOfBirth: Date;
  phoneNumber: string;
  gender: string
};

const genders = [{ value: "Male", label: "MALE" }, { value: "Female", label: "FEMALE" }]

export function UserForm() {
  const { form, actionIsLoading } = useUserHook();
  const { centralState, setUserCentralState, setSelected, selected } =
    useUserContext();
  const [searchQuery, setSearchQuery] = useState("")
  const {
    control,
    handleSubmit,
    formState: { errors },
    onSubmit,
    setValue,
    watch,
  } = form;
  const id = selected?.id ?? null;
  const isEdit = !!id;
  const { data: roles } = useGetAllRolesApi({ pageSize: 50, search: searchQuery });


  const { data: sourceData } = useGetUsersOnboardingSourceApi();
  const selectedPortal = watch("portal") ?? "ADMIN";
  const rolesOptions = useMemo(
    () =>
      roles?.data?.filter((role) => {
        return role.portal === selectedPortal;
      }).map((role) => ({
        label: role.name,
        value: role.id.toString(), // Ensure value is string for consistency
      })) || [],
    [roles, selectedPortal]
  );
  const courceOptions = useMemo(
    () =>
      sourceData?.filter((role) => role.toLocaleLowerCase() != "app").map((role) => ({
        label: role.toLocaleUpperCase(),
        value: role.toString(), // Ensure value is string for consistency
      })) || [],
    [sourceData]
  );
  console.log([sourceData], { selected })
  const { data: userData } = useGetAUserApi(id?.toString() ?? "", {
    enabled: !!id && STATE_KEYS.CREATE_USER == centralState,
    refetchOnMount: isEdit,
  });

  useEffect(() => {
    if (userData) {
      console.log({ userData });
      setValue(
        "roleIds",
        userData.data.roles?.map((role: Role) => role.id.toString()) || [],
        {
          shouldDirty: true,
          shouldValidate: true,
        }
      );
      // console.log(userData.roles?.map((role: Role) => role.id))
    }
  }, [userData, isEdit]);
  console.log({ isEdit });

  const baseFieldProps = (name: keyof UserFormValues) => ({
    required: true,
    invalid: !!errors[name],
    error: errors[name]?.message ? String(errors[name].message) : undefined,
  });

  const handleClose = () => {
    form.reset({});
    setUserCentralState(null);
    setSelected(null);
  };

  console.log("in the form tsx", { errors });
  return (
    <ModalComponent
      variant={"default"}
      isOpen={STATE_KEYS.CREATE_USER == centralState}
      onOpen={() => {
        if (centralState) {
          setUserCentralState(null);
          form.reset({})
        } else {
          setUserCentralState(STATE_KEYS.CREATE_USER);
        }
      }}
      title={isEdit ? "Edit User" : "Create User"}
      buttonText={"Create User"}
    >
      <Form {...form}>
        <form
          onSubmit={handleSubmit(onSubmit as SubmitHandler<FieldValues>)}
          className="mt-6 max-w-full sm:mt-4 pb-8"
        >
          <div className="grid grid-cols-1 gap-6">
            {/* Hidden ID field for edit mode */}
            <Controller
              control={control}
              name="id"
              render={({ field }) => <input type="hidden" {...field} />}
            />

            <FormFieldInput
              control={control}
              name="firstName"
              placeholder="Enter first Name"
              label="First Name"
              {...baseFieldProps("firstName")}
            />

            <FormFieldInput
              control={control}
              name="middleName"
              placeholder="Enter middle name"
              label="Middle Name (Optional)"
              required={false}
            />

            <FormFieldInput
              label="Last Name"
              name="lastName"
              control={control}
              placeholder="Enter last Name"
              {...baseFieldProps("lastName")}
            />

            <FormFieldInput
              label="Email Address"
              name="email"
              control={control}
              placeholder="Enter email address"
              type="email"
              {...baseFieldProps("email")}
            />

            <FormFieldSelect
              label="Portal"
              name="portal"
              control={control}
              values={[
                { value: "ADMIN", label: "ADMIN PORTAL" },
                { value: "PARTNER", label: "PARTNER PORTAL" },
                { value: "USER", label: "USER APP" },
              ]}
              placeholder="Select destination portal"
              disabled={isEdit}
              clearable={false}
              onValueChange={(portal) => {
                setValue("roleIds", []);
                if (portal !== "USER") setValue("onboardingSource", "");
              }}
            />

            <Controller
              control={control}
              name="roleIds"
              render={({ field }) => {
                // Handle value normalization for both string and array formats
                const normalizedValue = Array.isArray(field.value)
                  ? field.value
                  : typeof field.value === "string" && field.value
                    ? field.value
                      .split(",")
                      .map((v) => v.trim())
                      .filter((v) => v)
                    : [];

                console.log({ normalizedValue })

                return (
                  <CustomSelect
                    label="Roles"
                    name="roleIds"
                    control={control}
                    data={rolesOptions}
                    value={normalizedValue}
                    fieldProp={baseFieldProps("roleIds")}
                    selectProp={{
                      placeholder: "Select Role",
                      isMultiple: true,
                      isClearable: true,
                      isSearchable: true,
                      onInputChange: (value) => {
                        setSearchQuery(value)
                      }
                    }}
                  />
                );
              }}
            />



            <FormFieldSelect
              label="Gender"
              name="gender"
              control={control}
              values={genders}
              placeholder="Select Gender"
            />
            {selectedPortal === "USER" && (
              <FormFieldSelect
                label="Onboarding Source"
                name="onboardingSource"
                control={control}
                values={courceOptions}
                placeholder="Select Source"
              />
            )}


            {/* Date of Birth Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Date of Birth *
              </label>
              <Controller
                control={control}
                name="dateOfBirth"
                render={({ field }) => (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="overflow-hidden p-0"
                      align="start"
                    >
                      <Calendar
                        mode="single"
                        captionLayout="dropdown"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => {
                          const today = new Date();
                          const eighteenYearsAgo = new Date(
                            today.getFullYear() - 18,
                            today.getMonth(),
                            today.getDate()
                          );
                          return date > eighteenYearsAgo;
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                )}
              />
              {errors.dateOfBirth && (
                <p className="text-sm text-red-600">
                  {String(errors.dateOfBirth.message)}
                </p>
              )}
            </div>

            {/* Phone Number Field */}
            <div className="grid grid-cols-3 gap-4">
              <FormFieldCountryCode
                control={control}
                name="phoneCountryCode"
                label="Country Code"
              />
              <div className="col-span-2">
                <FormFieldInput
                  control={control}
                  name="phoneNumber"
                  label="Phone Number"
                  placeholder="Enter phone number"
                  type="tel"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end mt-8 gap-4">
            <Button type="button" variant={"secondary"} onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={actionIsLoading}>
              {isEdit ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </Form>
    </ModalComponent>
  );
}
