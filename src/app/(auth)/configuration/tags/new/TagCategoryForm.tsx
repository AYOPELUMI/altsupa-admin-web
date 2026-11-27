// components/TagCategoryForm.tsx
"use client"

import React, { useEffect, useMemo } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TagCategoryFormData, tagCategorySchema } from './schema';
import { useSearchParams } from 'next/navigation';
import { useGetTagCategoryApi } from '../api/get-a-tag-category';
import { useTagCategoryHook } from '../hook';
import FormFieldInput from '@/components/form fields/formFieldInput';
import FormFieldSelect from '@/components/form fields/formFieldSelect';
import { useGetAllChannelsApi } from '@/app/(auth)/channels/api/get-all-channels';
import FormFieldTextArea from '@/components/form fields/formFieldTextArea';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { Form } from '@/components/ui/form';
import { Input } from '@/components/ui/input';


const TagCategoryForm = () => {

    const searchParams = useSearchParams();
    const id = searchParams?.get("id");
    const tagCategory = useGetTagCategoryApi(id ?? "", { enabled: !!id });
    const channels = useGetAllChannelsApi({});
    console.log(channels.data?.data)
    const channelOptions =
        useMemo(() => {

            return channels.data?.data?.map((channel) => ({
                value: channel.id,
                label: channel.name,
            })) || [];
        }, [channels, tagCategory])
    const { onSubmit, actionIsLoading: isLoading } = useTagCategoryHook()
    const form = useForm<TagCategoryFormData>({
        resolver: zodResolver(tagCategorySchema),
        defaultValues: {
            name: '',
            channelId: undefined,
            description: '',
            tags: [],
        },
        mode: 'onChange'
    });

    const {
        control,
        handleSubmit,
        watch,
        reset,
        formState: { errors, isValid }
    } = form;
    const { fields, append, remove } = useFieldArray({
        control,
        name: 'tags' as never
    });

    useEffect(() => {
        if (tagCategory.data) {
            const data = tagCategory?.data.data;

            console.log(`channel id is ${data.channels[0].id}`)
            reset({
                channelId: data.channels[0].id, // Assuming channelId is stored as id in the API response
                name: data.name,
                description: data.description, // API uses 'value' for description
                tags: data.tags?.map((tag) => tag.value),
                id: data.id
            })
        }

    }, [tagCategory?.data, channels?.data])
    const [currentTag, setCurrentTag] = React.useState('');

    const handleAddTag = () => {
        if (currentTag.trim() && !watch('tags')?.includes(currentTag.trim())) {
            append(currentTag.trim());
            setCurrentTag('');
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddTag();
        }
    };

    const handleRemoveTag = (index: number) => {
        remove(index);
    };

    return (
        <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
                {id ? "Edit" : " Create"} Tag Category
            </h2>
            <Form {...form}>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    {/* Name Field */}
                    <div className="space-y-2">

                        <FormFieldInput
                            control={control}
                            type="text"
                            name="name"
                            label='Category Name'
                            placeholder="Enter category name"
                            disabled={isLoading}
                        />

                    </div>

                    {/* Channel ID Field */}
                    <div className="space-y-2">
                        <FormFieldSelect
                            control={control}
                            disabled={isLoading}
                            name="channelId"
                            placeholder="Select channel ID"
                            label="Channel ID"
                            values={channelOptions ?? []}
                        />
                    </div>

                    {/* Description Field */}
                    <div className="space-y-2">

                        <FormFieldTextArea
                            control={control}
                            name="description"
                            rows={4}
                            label="Description"
                            placeholder="Enter a detailed description for this tag category"
                            disabled={isLoading}
                        />
                        <div className="flex justify-between text-sm text-gray-500">
                            <span>Describe the purpose of this tag category</span>
                            <span>{watch('description')?.length || 0}/500</span>
                        </div>
                    </div>

                    {/* Tags Field */}
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700">
                            Tags (Optional)
                        </label>

                        {/* Tag Input */}
                        <div className="flex gap-2">
                            <Input
                                type="text"
                                value={currentTag}
                                onChange={(e) => setCurrentTag(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Enter a tag and press Enter or click Add"

                                disabled={isLoading}
                            />
                            <Button
                                type="button"
                                onClick={handleAddTag}
                                disabled={!currentTag.trim() || isLoading}
                            >
                                Add
                            </Button>
                        </div>

                        {/* Tags Display */}
                        {fields.length > 0 && (
                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="flex flex-wrap gap-2">
                                    {fields.map((field, index) => (
                                        <div
                                            key={field.id}
                                            className="flex items-center gap-2 bg-blue-100 text-blue-800 px-3 py-2 rounded-full text-sm font-medium"
                                        >
                                            <span>{watch('tags')?.[index]}</span>
                                            <Button
                                                type="button"
                                                variant={"outline"}
                                                onClick={() => handleRemoveTag(index)}
                                                disabled={isLoading}
                                            >
                                                ×
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-2 text-sm text-gray-500">
                                    {fields.length}/20 tags added
                                </div>
                            </div>
                        )}

                        {errors.tags && (
                            <p className="text-red-600 text-sm flex items-center gap-1">
                                <span>⚠️</span>
                                {errors.tags.message}
                            </p>
                        )}
                    </div>

                    {/* Submit Button */}
                    <div className="pt-4 flex justify-end">
                        <Button
                            type="submit"
                            disabled={!isValid || isLoading}

                        >
                            {isLoading ? (
                                <div className="flex items-center justify-center gap-2">
                                    {id ? "Updating Tag Category..." : "Creating Tag Category..."}
                                    <Loader2 className="w-5 h-5  animate-spin" />
                                </div>
                            ) : (
                                id ? 'Update Tag Category' : 'Create Tag Category'
                            )}
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    );
};

export default TagCategoryForm;