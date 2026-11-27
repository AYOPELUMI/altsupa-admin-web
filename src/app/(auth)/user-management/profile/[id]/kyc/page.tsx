"use client"

import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { kycSchema, KycValues } from "../../../users/api/kyc-schema"
import { useCreateUserKycApi } from "../../../users/api/create-user-kyc"
import toast from "react-hot-toast"
import FormFieldInput from "@/components/form fields/formFieldInput"
import FormFieldCountryCode from "@/components/form fields/FormFieldCountryCode"
import FormFieldSelect from "@/components/form fields/formFieldSelect"
import FormFieldCheckbox from "@/components/form fields/FormFieldCheckbox"
import { useGetKycOptionsApi } from "../../../users/api/get-kyc-options"
import { useMemo } from "react"
import { useParams, useRouter } from "next/navigation"

export default function ProfileForm() {
  const params = useParams()
  const { data } = useGetKycOptionsApi();
  const router = useRouter()
  const form = useForm<KycValues>({
    resolver: zodResolver(kycSchema),
    defaultValues: {
      bvn: "",
      maritalStatus: "SINGLE",
      accommodations: [],
      employments: [],
      dependants: []
    }
  })

  const createKycMutation = useCreateUserKycApi();

  const accommodations = useFieldArray({
    control: form.control,
    name: "accommodations"
  })

  const employments = useFieldArray({
    control: form.control,
    name: "employments"
  })

  const dependants = useFieldArray({
    control: form.control,
    name: "dependants"
  })

  async function onSubmit(data: KycValues) {
    try {
      await createKycMutation.mutateAsync({ userId: params.id as string, payload: data });
      toast.success("KYC Details Created Successfully!");
      form.reset();
      router.replace(`/user-management/profile/${params.id}`)
    } catch (err) {
      toast.error("Failed to create KYC details");
      console.error(err);
    }
  }

  const relationshipOptions = useMemo(() => {
    return data?.relationshipTypes.map((relationship) => ({
      label: relationship.value,
      value: relationship.key
    }))
  }, [data])

  const accomodationOptions = useMemo(() => {
    return data?.accommodationTypes.map((relationship) => ({
      label: relationship.value,
      value: relationship.key
    }))
  }, [data])

  const maritalOptions = useMemo(() => {
    return data?.maritalStatuses.map((relationship) => ({
      label: relationship.value,
      value: relationship.key
    }))
  }, [data])


  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-8 max-w-2xl mx-auto p-6"
      >

        {/* BVN Section */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Bank Verification Number</h2>
          <FormFieldInput
            control={form.control}
            name="bvn"
            label="BVN"
            placeholder="Enter your 11-digit BVN"
            type="text"
            maxLength={11}
          />
        </div>

        {/* BVN Section */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Marital Status</h2>

          <FormFieldSelect
            control={form.control}
            name={`maritalStatus`}
            label=""
            values={maritalOptions ?? []}
            placeholder="Select marital status"
          />
        </div>


        {/* ACCOMMODATIONS Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">

            <h2 className="text-xl font-semibold">Accommodations</h2>
            <Button
              type="button"
              variant={"outline"}
              size={"icon"}
              onClick={() =>
                accommodations.append({
                  address: "",
                  city: "",
                  state: "",
                  country: "",
                  postalCode: "",
                  startDate: "",
                  isCurrentAccommodation: true,
                  accommodationType: "OWNED"
                })
              }
            >
              +
            </Button>
          </div>
          {accommodations.fields.map((field, index) => (
            <div key={field.id} className="border p-4 rounded-lg space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-medium">Accommodation {index + 1}</h3>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => accommodations.remove(index)}
                >
                  Remove
                </Button>
              </div>

              <FormFieldInput
                control={form.control}
                name={`accommodations.${index}.address`}
                label="Address"
                placeholder="Enter street address"
              />

              <div className="grid grid-cols-2 gap-4">
                <FormFieldInput
                  control={form.control}
                  name={`accommodations.${index}.city`}
                  label="City"
                  placeholder="e.g., Ikeja"
                />

                <FormFieldInput
                  control={form.control}
                  name={`accommodations.${index}.state`}
                  label="State"
                  placeholder="e.g., Lagos"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormFieldInput
                  control={form.control}
                  name={`accommodations.${index}.country`}
                  label="Country"
                  placeholder="e.g., Nigeria"
                />

                <FormFieldInput
                  control={form.control}
                  name={`accommodations.${index}.postalCode`}
                  label="Postal Code (Optional)"
                  placeholder="e.g., 100001"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormFieldInput
                  control={form.control}
                  name={`accommodations.${index}.startDate`}
                  label="Start Date"
                  type="date"
                />

                {!form.watch(`accommodations.${index}.isCurrentAccommodation`) && (
                  <FormFieldInput
                    control={form.control}
                    name={`accommodations.${index}.endDate`}
                    label="End Date"
                    type="date"
                  />
                )}
              </div>

              <FormFieldCheckbox
                control={form.control}
                name={`accommodations.${index}.isCurrentAccommodation`}
                label="This is my current accommodation"
              />

              <FormFieldSelect
                control={form.control}
                name={`accommodations.${index}.accommodationType`}
                label="Accommodation Type"
                values={accomodationOptions ?? []}
                placeholder="Select accommodation type"
              />
            </div>
          ))}


        </div>

        {/* EMPLOYMENTS Section */}
        <div className="space-y-4">
          <div className="flex itc justify-between">
            <h2 className="text-xl font-semibold">Employment History</h2>
            <Button
              type="button"
              variant={"outline"}
              size={"icon"}
              onClick={() =>
                employments.append({
                  role: "",
                  companyName: "",
                  companyAddress: "",
                  startDate: "",
                  isCurrentEmployment: true
                })
              }
            >
              +
            </Button>
          </div>
          {employments.fields.map((field, index) => (
            <div key={field.id} className="border p-4 rounded-lg space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-medium">Employment {index + 1}</h3>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => employments.remove(index)}
                >
                  Remove
                </Button>
              </div>

              <FormFieldInput
                control={form.control}
                name={`employments.${index}.role`}
                label="Job Role"
                placeholder="e.g., Software Engineer"
              />

              <FormFieldInput
                control={form.control}
                name={`employments.${index}.companyName`}
                label="Company Name"
                placeholder="Enter company name"
              />

              <FormFieldInput
                control={form.control}
                name={`employments.${index}.companyAddress`}
                label="Company Address"
                placeholder="Enter company address"
              />

              <div className="grid grid-cols-2 gap-4">
                <FormFieldInput
                  control={form.control}
                  name={`employments.${index}.startDate`}
                  label="Start Date"
                  type="date"
                />

                {!form.watch(`employments.${index}.isCurrentEmployment`) && (
                  <FormFieldInput
                    control={form.control}
                    name={`employments.${index}.endDate`}
                    label="End Date"
                    type="date"
                  />
                )}
              </div>

              <FormFieldCheckbox
                control={form.control}
                name={`employments.${index}.isCurrentEmployment`}
                label="This is my current employment"
              />
            </div>
          ))}


        </div>

        {/* DEPENDANTS Section */}
        <div className="space-y-4">
          <div className="flex itc justify-between">

            <h2 className="text-xl font-semibold">Dependants</h2>

            <Button
              type="button"
              variant={"outline"}
              size={"icon"}
              onClick={() =>
                dependants.append({
                  fullName: "",
                  phone: {
                    countryCode: "",
                    number: ""
                  },
                  relationShip: "FATHER",
                  isPrimary: false
                })
              }
            >
              +
            </Button>
          </div>
          {dependants.fields.map((field, index) => (
            <div key={field.id} className="border p-4 rounded-lg space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-medium">Dependant {index + 1}</h3>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => dependants.remove(index)}
                >
                  Remove
                </Button>
              </div>

              <FormFieldInput
                control={form.control}
                name={`dependants.${index}.fullName`}
                label="Full Name"
                placeholder="Enter full name"
              />

              <div className="grid grid-cols-3 gap-4">
                <FormFieldCountryCode
                  control={form.control}
                  name={`dependants.${index}.phone.countryCode`}
                  label="Country Code"
                />
                <div className="col-span-2">
                  <FormFieldInput
                    control={form.control}
                    name={`dependants.${index}.phone.number`}
                    label="Phone Number"
                    placeholder="Enter phone number"
                    type="tel"
                  />
                </div>
              </div>

              <FormFieldSelect
                control={form.control}
                name={`dependants.${index}.relationShip`}
                label="Relationship"
                values={relationshipOptions ?? []}
                placeholder="Select relationship"
              />

              <FormFieldCheckbox
                control={form.control}
                name={`dependants.${index}.isPrimary`}
                label="Next of Kin"
              />
            </div>
          ))}

        </div>

        <div className="pt-4">
          <Button type="submit" className="w-full" disabled={createKycMutation.isPending}>
            {createKycMutation.isPending ? "Submitting..." : "Submit KYC Details"}
          </Button>
        </div>

      </form>
    </Form>
  )
}
