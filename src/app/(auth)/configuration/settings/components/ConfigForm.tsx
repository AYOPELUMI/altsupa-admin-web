"use client"

import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { AppSetting } from '../api/get-all-settings'
import { dateFormatter } from '@/lib/utils'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Trash2, Edit, Save, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PlatformFeeForm } from './PlatformFeeForm'

interface ConfigFormProps {
    data: AppSetting[]
    onSubmit: (item: AppSetting, newValue: string) => void
    isLoading?: boolean
}

// Helper function to convert string to PascalCase
const toPascalCase = (str: string): string => {
    return str
        .replace(/(?:^\w|[A-Z]|\b\w)/g, (word) => {
            return word.toUpperCase();
        })
        .replace(/\s+/g, '');
}

// Convert object keys to PascalCase recursively
const convertKeysToPascalCase = (obj: any): any => {
    if (Array.isArray(obj)) {
        return obj.map(convertKeysToPascalCase);
    } else if (obj !== null && typeof obj === 'object') {
        const newObj: any = {};
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                const pascalKey = toPascalCase(key);
                newObj[pascalKey] = convertKeysToPascalCase(obj[key]);
            }
        }
        return newObj;
    }
    return obj;
}

// JSON structure type - already in PascalCase
type CreditScoreRange = {
    Category: string,
    Original: {
        Max: number,
        Min: number
    },
    ScaledAmount: number | null // Updated to allow null
}

type JsonValueType = {
    Ranges?: CreditScoreRange[],
    Description: string
}

// Create individual validation schemas for each item
const createValidationSchema = (items: AppSetting[]) => {
    const schemaFields: Record<string, any> = {}

    items.forEach(item => {
        switch (item.type) {
            case 'BOOLEAN':
                schemaFields[item.key] = z.enum(['true', 'false'])
                break
            case 'DOUBLE':
                schemaFields[item.key] = z.string().refine(val => !isNaN(parseFloat(val)) && isFinite(Number(val)), {
                    message: 'Must be a valid number'
                })
                break
            case 'INTEGER':
                schemaFields[item.key] = z.string().refine(val => !isNaN(parseInt(val)) && isFinite(Number(val)) && Number.isInteger(Number(val)), {
                    message: 'Must be a valid integer'
                })
                break
            case 'STRING':
                schemaFields[item.key] = z.string().min(1, 'Required')
                break
            case 'JSON':
                schemaFields[item.key] = z.string().refine(val => {
                    try {
                        const parsed = JSON.parse(val);
                        // Validate Min < Max for all ranges
                        if (parsed.Ranges && Array.isArray(parsed.Ranges)) {
                            for (const range of parsed.Ranges) {
                                if (range.Original && range.Original.Min >= range.Original.Max) {
                                    return false;
                                }
                            }
                        }
                        return true;
                    } catch {
                        return false;
                    }
                }, {
                    message: 'Must be valid JSON and Min must be less than Max for all ranges'
                })
                break
            default:
                schemaFields[item.key] = z.string()
        }
    })

    return z.object(schemaFields)
}

export function ConfigForm({ data, onSubmit, isLoading }: ConfigFormProps) {
    const validationSchema = createValidationSchema(data)
    type FormData = z.infer<typeof validationSchema>

    const [jsonData, setJsonData] = useState<Record<string, JsonValueType>>({})
    const [showJsonEditor, setShowJsonEditor] = useState<Record<string, boolean>>({})
    const [validationErrors, setValidationErrors] = useState<Record<string, Record<number, string>>>({})
    const [editingRanges, setEditingRanges] = useState<Record<string, Record<number, boolean>>>({})
    const [rangeCache, setRangeCache] = useState<Record<string, Record<number, CreditScoreRange>>>({})

    const {
        register,
        setValue,
        watch,
        reset,
        formState: { errors }
    } = useForm<FormData>({
        resolver: zodResolver(validationSchema),
        defaultValues: data.reduce((acc, item) => {
            acc[item.key] = item.value
            return acc
        }, {} as FormData)
    })

    useEffect(() => {
        if (data && data.length > 0) {
            const defaults: FormData = {} as FormData
            const jsonDefaults: Record<string, JsonValueType> = {}
            const editorDefaults: Record<string, boolean> = {}
            const editingDefaults: Record<string, Record<number, boolean>> = {}
            const cacheDefaults: Record<string, Record<number, CreditScoreRange>> = {}

            data.forEach(item => {
                if (item.type === 'JSON') {
                    try {
                        // Parse existing JSON value and convert keys to PascalCase
                        const parsedValue = item.jsonValue || JSON.parse(item.value || '{}')
                        const pascalCaseParsedValue = convertKeysToPascalCase(parsedValue)

                        jsonDefaults[item.key] = pascalCaseParsedValue as JsonValueType
                        defaults[item.key] = JSON.stringify(pascalCaseParsedValue, null, 2)
                        editorDefaults[item.key] = true

                        // Initialize editing states for each range
                        editingDefaults[item.key] = {}
                        cacheDefaults[item.key] = {}

                        if (pascalCaseParsedValue.Ranges) {
                            pascalCaseParsedValue.Ranges.forEach((range: CreditScoreRange, index: number) => {
                                editingDefaults[item.key][index] = false
                                // Store a deep copy in cache to prevent mutation issues
                                cacheDefaults[item.key][index] = {
                                    ...range,
                                    Original: { ...range.Original }
                                }
                            })
                        }
                    } catch {
                        // Initialize with default structure in PascalCase
                        const defaultJson: JsonValueType = {
                            Ranges: [],
                            Description: ''
                        }
                        jsonDefaults[item.key] = defaultJson
                        defaults[item.key] = JSON.stringify(defaultJson, null, 2)
                        editorDefaults[item.key] = true
                        editingDefaults[item.key] = {}
                        cacheDefaults[item.key] = {}
                    }
                } else {
                    defaults[item.key] = item.value != null ? String(item.value) : ""
                }
            })

            setJsonData(jsonDefaults)
            setShowJsonEditor(editorDefaults)
            setEditingRanges(editingDefaults)
            setRangeCache(cacheDefaults)
            reset(defaults)
        }
    }, [data, reset])

    const handleItemSubmit = (item: AppSetting) => {
        const currentValue = watch(item.key)

        onSubmit(item, currentValue)
    }

    // Validation function for Min < Max
    const validateMinMax = (min: number, max: number): string | null => {
        if (min >= max) {
            return 'Min must be less than Max';
        }
        return null;
    }

    // JSON Editor Functions
    const addRange = (key: string) => {
        const currentJson = { ...jsonData[key] }
        if (!currentJson.Ranges) {
            currentJson.Ranges = []
        }

        const newRange: CreditScoreRange = {
            Category: '',
            Original: { Min: 0, Max: 100 },
            ScaledAmount: null // Initialize as null
        }

        currentJson.Ranges.push(newRange)

        setJsonData(prev => ({ ...prev, [key]: currentJson }))
        setValue(key, JSON.stringify(currentJson, null, 2))

        // Initialize editing state and cache for new range
        setEditingRanges(prev => ({
            ...prev,
            [key]: {
                ...prev[key],
                [currentJson.Ranges!.length - 1]: false
            }
        }))

        setRangeCache(prev => ({
            ...prev,
            [key]: {
                ...prev[key],
                [currentJson.Ranges!.length - 1]: { ...newRange }
            }
        }))

        // Clear validation error for this range
        setValidationErrors(prev => ({
            ...prev,
            [key]: {
                ...prev[key],
                [currentJson.Ranges!.length - 1]: ''
            }
        }))
    }

    const removeRange = (key: string, index: number) => {
        const currentJson = { ...jsonData[key] }
        if (currentJson.Ranges) {
            currentJson.Ranges.splice(index, 1)
            setJsonData(prev => ({ ...prev, [key]: currentJson }))
            setValue(key, JSON.stringify(currentJson, null, 2))

            // Remove editing state, cache, and validation error for this range
            setEditingRanges(prev => {
                const updated = { ...prev[key] }
                delete updated[index]

                // Shift editing states
                const newStates: Record<number, boolean> = {}
                Object.keys(updated).forEach(oldIndex => {
                    const idx = parseInt(oldIndex)
                    if (idx > index) {
                        newStates[idx - 1] = updated[idx]
                    } else {
                        newStates[idx] = updated[idx]
                    }
                })
                return { ...prev, [key]: newStates }
            })

            setRangeCache(prev => {
                const updated = { ...prev[key] }
                delete updated[index]

                // Shift cache entries
                const newCache: Record<number, CreditScoreRange> = {}
                Object.keys(updated).forEach(oldIndex => {
                    const idx = parseInt(oldIndex)
                    if (idx > index) {
                        newCache[idx - 1] = updated[idx]
                    } else {
                        newCache[idx] = updated[idx]
                    }
                })
                return { ...prev, [key]: newCache }
            })

            // Remove validation error for this range
            setValidationErrors(prev => {
                const updatedErrors = { ...prev[key] }
                delete updatedErrors[index]

                // Shift errors for subsequent ranges
                const newErrors: Record<number, string> = {}
                Object.keys(updatedErrors).forEach(oldIndex => {
                    const idx = parseInt(oldIndex)
                    if (idx > index) {
                        newErrors[idx - 1] = updatedErrors[idx]
                    } else {
                        newErrors[idx] = updatedErrors[idx]
                    }
                })
                return { ...prev, [key]: newErrors }
            })
        }
    }

    const startEditing = (key: string, index: number) => {
        const currentRange = jsonData[key]?.Ranges?.[index]
        if (currentRange) {
            // Store a deep copy in cache
            setRangeCache(prev => ({
                ...prev,
                [key]: {
                    ...prev[key],
                    [index]: {
                        ...currentRange,
                        Original: { ...currentRange.Original }
                    }
                }
            }))

            setEditingRanges(prev => ({
                ...prev,
                [key]: {
                    ...prev[key],
                    [index]: true
                }
            }))
        }
    }

    const saveEditing = (key: string, index: number) => {
        const currentJson = { ...jsonData[key] }
        if (currentJson.Ranges && currentJson.Ranges[index]) {
            // Validate before saving
            const range = currentJson.Ranges[index]
            const error = validateMinMax(range.Original.Min, range.Original.Max)

            if (error) {
                setValidationErrors(prev => ({
                    ...prev,
                    [key]: {
                        ...prev[key],
                        [index]: error
                    }
                }))
                return // Don't save if validation fails
            }

            // Clear validation error
            setValidationErrors(prev => ({
                ...prev,
                [key]: {
                    ...prev[key],
                    [index]: ''
                }
            }))

            // Update JSON data
            setJsonData(prev => ({ ...prev, [key]: currentJson }))
            setValue(key, JSON.stringify(currentJson, null, 2))

            // Exit editing mode
            setEditingRanges(prev => ({
                ...prev,
                [key]: {
                    ...prev[key],
                    [index]: false
                }
            }))
        }
    }

    const cancelEditing = (key: string, index: number) => {
        const cachedRange = rangeCache[key]?.[index]
        if (cachedRange) {
            // Restore from cache to prevent data corruption
            const currentJson = { ...jsonData[key] }
            if (currentJson.Ranges && currentJson.Ranges[index]) {
                currentJson.Ranges[index] = {
                    ...cachedRange,
                    Original: { ...cachedRange.Original }
                }

                setJsonData(prev => ({ ...prev, [key]: currentJson }))
                setValue(key, JSON.stringify(currentJson, null, 2))
            }
        }

        // Clear any validation error
        setValidationErrors(prev => ({
            ...prev,
            [key]: {
                ...prev[key],
                [index]: ''
            }
        }))

        // Exit editing mode
        setEditingRanges(prev => ({
            ...prev,
            [key]: {
                ...prev[key],
                [index]: false
            }
        }))
    }

    const updateRange = (key: string, index: number, field: keyof CreditScoreRange, value: any) => {
        const currentJson = { ...jsonData[key] }
        console.log({ currentJson }, { jsonData })
        if (currentJson.Ranges && currentJson.Ranges[index]) {
            const updatedRange = { ...currentJson.Ranges[index] }

            if (field === 'Original') {
                updatedRange.Original = { ...updatedRange.Original, ...value }

                // Validate Min < Max
                const error = validateMinMax(updatedRange.Original.Min, updatedRange.Original.Max)
                setValidationErrors(prev => ({
                    ...prev,
                    [key]: {
                        ...prev[key],
                        [index]: error || ''
                    }
                }))
            } else {
                // Handle ScaledAmount specifically to allow null
                if (field === 'ScaledAmount') {
                    // Convert empty string to null
                    updatedRange[field] = value === '' || value === null || value === undefined ? null : Number(value)
                } else {
                    (updatedRange as any)[field] = value
                }
            }

            currentJson.Ranges[index] = updatedRange
            setJsonData(prev => ({ ...prev, [key]: currentJson }))
            setValue(key, JSON.stringify(currentJson, null, 2))
        }
    }

    const updateDescription = (key: string, description: string) => {
        const currentJson = { ...jsonData[key] }
        currentJson.Description = description
        setJsonData(prev => ({ ...prev, [key]: currentJson }))
        setValue(key, JSON.stringify(currentJson, null, 2))
    }

    const toggleJsonEditor = (key: string) => {
        setShowJsonEditor(prev => ({ ...prev, [key]: !prev[key] }))
    }

    // Handle raw JSON input - convert keys when user types in textarea
    const handleRawJsonChange = (key: string, value: string) => {
        try {
            const parsed = JSON.parse(value)
            const pascalCaseParsed = convertKeysToPascalCase(parsed)

            // Update JSON data
            setJsonData(prev => ({ ...prev, [key]: pascalCaseParsed as JsonValueType }))
            setValue(key, JSON.stringify(pascalCaseParsed, null, 2))

            // Initialize editing states and cache
            const editingStates: Record<number, boolean> = {}
            const cacheData: Record<number, CreditScoreRange> = {}

            if (pascalCaseParsed.Ranges && Array.isArray(pascalCaseParsed.Ranges)) {
                pascalCaseParsed.Ranges.forEach((range: CreditScoreRange, index: number) => {
                    editingStates[index] = false
                    cacheData[index] = {
                        ...range,
                        Original: { ...range.Original }
                    }

                    // Validate Min < Max
                    if (range.Original) {
                        const error = validateMinMax(range.Original.Min, range.Original.Max)
                        if (error) {
                            editingStates[index] = true // Keep in edit mode if validation fails
                        }
                    }
                })
            }

            setEditingRanges(prev => ({ ...prev, [key]: editingStates }))
            setRangeCache(prev => ({ ...prev, [key]: cacheData }))

        } catch {
            // If JSON is invalid, just update the form value but don't update jsonData
            setValue(key, value)
        }
    }

    // Check if there are any validation errors for a specific JSON key
    const hasValidationErrors = (key: string): boolean => {
        const keyErrors = validationErrors[key]
        return keyErrors ? Object.values(keyErrors).some(error => error) : false
    }

    const renderFormField = (item: AppSetting) => {
        const value = watch(item.key)

        switch (item.type) {
            case 'BOOLEAN':
                return (
                    <div className="flex items-center space-x-2">
                        <Switch
                            checked={value === 'true'}
                            onCheckedChange={(checked) =>
                                setValue(item.key, checked ? 'true' : 'false')
                            }
                        />
                        <Label htmlFor={item.key}>
                            {value === 'true' ? 'Enabled' : 'Disabled'}
                        </Label>
                    </div>
                )

            case 'DOUBLE':
                return (
                    <Input
                        type="number"
                        step="0.01"
                        {...register(item.key)}
                    />
                )

            case 'INTEGER':
                return (
                    <Input
                        type="number"
                        step="1"
                        {...register(item.key)}
                    />
                )

            case 'STRING':
                return (
                    <Input
                        type="text"
                        {...register(item.key)}
                    />
                )

            case 'JSON':
                const jsonItem = jsonData[item.key]
                const isEditing = editingRanges[item.key] || {}

                return (
                    <div className="space-y-4">
                    

                        {showJsonEditor[item.key] && jsonItem ? (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm">Credit Score Mapping</CardTitle>
                                    {hasValidationErrors(item.key) && (
                                        <p className="text-sm text-red-500 mt-1">
                                            Please fix validation errors before submitting
                                        </p>
                                    )}
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="description">Description</Label>
                                        <Input
                                            id="description"
                                            value={jsonItem.Description || ''}
                                            onChange={(e) => updateDescription(item.key, e.target.value)}
                                            placeholder="Enter description"
                                        />
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <Label>Score Ranges</Label>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => addRange(item.key)}
                                            >
                                                <Plus className="h-4 w-4 mr-1" />
                                                Add Range
                                            </Button>
                                        </div>

                                        {jsonItem.Ranges?.map((range, index) => (
                                            <Card key={index} className="p-4 relative">
                                                <div className="flex justify-between items-start mb-3">
                                                    <Label>Range #{index + 1}</Label>
                                                    <div className="flex gap-2">
                                                        {!isEditing[index] ? (
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => startEditing(item.key, index)}
                                                            >
                                                                <Edit className="h-4 w-4 mr-1" />
                                                                Edit
                                                            </Button>
                                                        ) : (
                                                            <>
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() => saveEditing(item.key, index)}
                                                                    disabled={!!validationErrors[item.key]?.[index]}
                                                                >
                                                                    <Save className="h-4 w-4 mr-1" />
                                                                    Save
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => cancelEditing(item.key, index)}
                                                                >
                                                                    <X className="h-4 w-4" />
                                                                </Button>
                                                            </>
                                                        )}
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => removeRange(item.key, index)}
                                                        >
                                                            <Trash2 className="h-4 w-4 text-red-500" />
                                                        </Button>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label>Category</Label>
                                                        <Input
                                                            value={range.Category}
                                                            onChange={(e) => updateRange(item.key, index, 'Category', e.target.value)}
                                                            placeholder="Enter category"
                                                            disabled={!isEditing[index]}
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label>Scaled Amount</Label>
                                                        <Input
                                                            type="number"
                                                            value={range.ScaledAmount === null ? '' : range.ScaledAmount}
                                                            onChange={(e) => updateRange(item.key, index, 'ScaledAmount', e.target.value === '' ? null : e.target.value)}
                                                            placeholder="Leave empty for null"
                                                            disabled={!isEditing[index]}
                                                        />
                                                        <p className="text-xs text-muted-foreground">
                                                            Leave empty to set as null
                                                        </p>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label>Min Score</Label>
                                                        <Input
                                                            type="number"
                                                            value={range.Original.Min}
                                                            onChange={(e) => updateRange(item.key, index, 'Original', {
                                                                ...range.Original,
                                                                Min: parseFloat(e.target.value) || 0
                                                            })}
                                                            className={validationErrors[item.key]?.[index] ? 'border-red-500' : ''}
                                                            disabled={!isEditing[index]}
                                                        />
                                                        {validationErrors[item.key]?.[index] && (
                                                            <p className="text-xs text-red-500">
                                                                {validationErrors[item.key][index]}
                                                            </p>
                                                        )}
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label>Max Score</Label>
                                                        <Input
                                                            type="number"
                                                            value={range.Original.Max}
                                                            onChange={(e) => updateRange(item.key, index, 'Original', {
                                                                ...range.Original,
                                                                Max: parseFloat(e.target.value) || 0
                                                            })}
                                                            className={validationErrors[item.key]?.[index] ? 'border-red-500' : ''}
                                                            disabled={!isEditing[index]}
                                                        />
                                                    </div>
                                                </div>

                                                {isEditing[index] && validationErrors[item.key]?.[index] && (
                                                    <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded">
                                                        <p className="text-sm text-red-600">
                                                            Cannot save: {validationErrors[item.key][index]}
                                                        </p>
                                                    </div>
                                                )}
                                            </Card>
                                        ))}

                                        {(!jsonItem.Ranges || jsonItem.Ranges.length === 0) && (
                                            <div className="text-center py-4 text-muted-foreground">
                                                No ranges configured. Click "Add Range" to add one.
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="space-y-2">
                                <Textarea
                                    value={value}
                                    onChange={(e) => handleRawJsonChange(item.key, e.target.value)}
                                    rows={10}
                                    className="font-mono text-sm"
                                    placeholder="Enter JSON here..."
                                />
                                {hasValidationErrors(item.key) && (
                                    <p className="text-sm text-red-500">
                                        Min must be less than Max for all ranges
                                    </p>
                                )}
                            </div>
                        )}

                        {errors[item.key] && (
                            <p className="text-sm text-red-500 mt-1">
                                {errors[item.key]?.message?.toString()}
                            </p>
                        )}
                    </div>
                )

            default:
                return (
                    <Input
                        type="text"
                        {...register(item.key)}
                    />
                )
        }
    }

    // Check if submit should be disabled for a specific item
    const isSubmitDisabled = (item: AppSetting): boolean => {
        if (item.type === 'JSON' && hasValidationErrors(item.key)) {
            return true;
        }
        return isLoading || false;
    }

    return (
        <div className="space-y-6">
            {data.map((item) => item.key.toLowerCase().replace(/-/g, '_') === 'platform_fee' ? (
                <PlatformFeeForm
                    key={item.id}
                    setting={item}
                    isLoading={isLoading}
                    onSubmit={(payload) => onSubmit(item, JSON.stringify(payload))}
                />
            ) : (
                <form
                    key={item.id}
                    onSubmit={(e) => {
                        e.preventDefault()
                        handleItemSubmit(item)
                    }}
                    className="p-4 border rounded-lg space-y-4 bg-background"
                >
                    <div className="flex justify-between items-start">
                        <div className="flex-1">
                            <Label htmlFor={item.key} className="text-base font-semibold">
                                {item.key.replace(/_/g, ' ')}
                            </Label>
                            <p className="text-sm text-muted-foreground mt-1">
                                {item.description}
                            </p>
                        </div>
                        <div className="text-xs text-muted-foreground text-right ml-4">
                            <div>Type: {item.type.toLowerCase()}</div>
                            <div>Last updated: {dateFormatter(item.updatedAt)}</div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 items-end">
                        <div>
                            {renderFormField(item)}
                        </div>

                        <Button
                            type="submit"
                            disabled={isSubmitDisabled(item)}
                            className="w-full"
                        >
                            {isLoading ? 'Updating...' : 'Update'}
                        </Button>
                    </div>
                </form>
            ))}
        </div>
    )
}
