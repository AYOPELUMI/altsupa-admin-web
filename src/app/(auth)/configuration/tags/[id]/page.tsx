"use client"

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@radix-ui/react-select";
import { Calendar, TrendingUp, Shield, Tag } from "lucide-react";
import { useGetTagCategoryApi } from "../api/get-a-tag-category";
import { useParams } from "next/navigation";
import Link from "next/link";
import { TagCategory, Tag as TagInterface } from "../api/get-all-tag-categories";
import { dateFormatter } from "@/lib/utils";



// Stats card component
const StatCard = ({ title, value, icon: Icon, description }: {
    title: string;
    value: string;
    icon: any;
    description?: string;
}) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            {description && (
                <p className="text-xs text-muted-foreground">{description}</p>
            )}
        </CardContent>
    </Card>
);

// Tag card component
const TagCard = ({ tag }: { tag: TagInterface }) => (
    <Card className="hover:shadow-md transition-shadow duration-200">
        <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">{tag.name}</CardTitle>
                <Badge variant={tag.status === "ACTIVE" ? "active" : "inactive"}>
                    {tag.status}
                </Badge>
            </div>
            <CardDescription className="font-mono text-sm">
                {tag.value}
            </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                    <Calendar className="h-3 w-3" />
                    <span>Created: {dateFormatter(tag.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                    <TrendingUp className="h-3 w-3" />
                    <span>Updated: {dateFormatter(tag.updatedAt)}</span>
                </div>
            </div>
        </CardContent>
    </Card>
);

export default function TagCategoryPage() {

    const params = useParams();
    const id = params?.id as string;
    const tagCategory = useGetTagCategoryApi(id);

    if (tagCategory.isLoading) {
        return (
            <div className="p-6">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={".."} className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
                        ← Back to Tags
                    </Link>
                </div>
                <div className="bg-white p-8 rounded-lg shadow text-center">
                    <p className="text-gray-500">Loading Tag Category details...</p>
                </div>
            </div>
        );
    }

    if (tagCategory.error || !tagCategory.data?.data) {
        return (
            <div className="p-6">
                <div className="flex items-center gap-4 mb-6">
                    <Link href="/products" className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
                        ← Back to Tags
                    </Link>
                </div>
                <div className="bg-white p-8 rounded-lg shadow text-center">
                    <p className="text-red-500">Error loading tag category details.</p>
                </div>
            </div>
        );
    }

    const tagCategoryData: TagCategory = tagCategory.data.data;

    return (
        <div className="container mx-auto p-6 space-y-6">
            {/* Header Section */}
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight">{tagCategoryData?.name}</h1>
                    <p className="text-muted-foreground text-lg">{tagCategoryData?.description}</p>
                </div>
                <div className="flex items-center gap-2">
                    <Shield className="h-8 w-8 text-primary" />
                    <Badge variant="secondary" className="text-sm px-3 py-1">
                        ID: {tagCategoryData?.id}
                    </Badge>
                </div>
            </div>

            <Separator />

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <StatCard
                    title="Total Tags"
                    value={tagCategoryData?.tags?.length.toString() ?? "0"}
                    icon={Tag}
                    description="Security features"
                />
                <StatCard
                    title="Status"
                    value={tagCategoryData?.status}
                    icon={Shield}
                    description="Category status"
                />
                <StatCard
                    title="Created"
                    value={dateFormatter(tagCategoryData?.createdAt).split(',')[0]}
                    icon={Calendar}
                    description={dateFormatter(tagCategoryData?.createdAt)}
                />
                <StatCard
                    title="Last Updated"
                    value={dateFormatter(tagCategoryData?.updatedAt).split(',')[0]}
                    icon={TrendingUp}
                    description={dateFormatter(tagCategoryData?.updatedAt)}
                />
            </div>

            {/* Tags Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Tag className="h-5 w-5" />
                        Security Tags
                    </CardTitle>
                    <CardDescription>
                        All available security feature tags in this category
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {tagCategoryData?.tags?.length === 0 ? (
                        <p className="text-muted-foreground text-center py-4">No tags found in this category.</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {tagCategoryData?.tags?.map((tag: TagInterface) => (
                                <TagCard key={tag.id} tag={tag} />
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Metadata Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Category Information</CardTitle>
                    <CardDescription>
                        Detailed info about this tag category
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <h3 className="font-semibold text-sm text-muted-foreground mb-2">
                                    Creation Details
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span>Created At:</span>
                                        <span className="font-mono">
                                            {dateFormatter(tagCategoryData?.createdAt)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Created Date:</span>
                                        <span>{dateFormatter(tagCategoryData?.createdAt)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <h3 className="font-semibold text-sm text-muted-foreground mb-2">
                                    Update Details
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span>Last Updated:</span>
                                        <span className="font-mono">
                                            {dateFormatter(tagCategoryData?.updatedAt)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Update Date:</span>
                                        <span>{dateFormatter(tagCategoryData?.updatedAt)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}