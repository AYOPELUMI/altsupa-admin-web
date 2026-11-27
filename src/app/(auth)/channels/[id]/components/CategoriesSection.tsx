
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tag, Layers, FolderOpen } from "lucide-react";
import { TagCategory } from "@/app/(auth)/configuration/tags/api/get-all-tag-categories";
import { Category } from "@/app/(auth)/configuration/categories/api/get-all-categories";
import Link from "next/link";

interface CategoriesSectionProps {
  tagCategories: TagCategory[];
  productCategories: Category[];
}

export function CategoriesSection({ tagCategories, productCategories }: CategoriesSectionProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slide-up" style={{ animationDelay: "0.2s" }}>
      {/* Tag Categories */}
      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Tag className="w-5 h-5 text-primary" />
            Tag Categories
          </CardTitle>
        </CardHeader>
        <CardContent>
          {tagCategories.length === 0 ? (
            <p className="text-muted-foreground text-sm">No tag categories configured</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {tagCategories.map((tag) => (
                <Link href={`/configuration/tags/${tag.id}`} key={tag.id}>
                  <Badge
                    key={tag.id}
                    variant="outline"
                    className="px-3 py-1.5 bg-muted/50"
                  >
                    <Layers className="w-3 h-3 mr-1.5 text-muted-foreground" />
                    {tag.name}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Product Categories */}
      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <FolderOpen className="w-5 h-5 text-primary" />
            Product Categories
          </CardTitle>
        </CardHeader>
        <CardContent>
          {productCategories.length === 0 ? (
            <p className="text-muted-foreground text-sm">No product categories configured</p>
          ) : (

            <div className="flex flex-wrap gap-2">
              {productCategories.map((category) => (
                <Badge
                  key={category.id}
                  variant="outline"
                  className="px-3 py-1.5 bg-muted/50"
                >
                  <Layers className="w-3 h-3 mr-1.5 text-muted-foreground" />
                  {category.name}
                </Badge>
              ))}
            </div>


          )}
        </CardContent>
      </Card>
    </div>
  );
}
