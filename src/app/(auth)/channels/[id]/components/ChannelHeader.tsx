import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Settings,
  Edit,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  ShoppingCart,
  Flag,
  Calendar
} from "lucide-react";
import { format } from "date-fns";
import { ChannelType } from "../../api/get-all-channels";
import Link from "next/link";
import { useChannelImage } from "../../api/get-channel-image";
import { useEffect, useState } from "react";
import PermissionGuard from "@/components/permissions/permission-protected-components";

interface ChannelHeaderProps {
  channel: ChannelType;
}

interface ImageData {
  url: string;
  file: File;
}

export function ChannelHeader({ channel }: ChannelHeaderProps) {
  const { getChannelImage } = useChannelImage();
  const [imageData, setImageData] = useState<ImageData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadImage = async () => {
      if (!channel.iconUrl) return;

      setIsLoading(true);
      try {
        const file = await getChannelImage(channel.iconUrl);
        if (!file) return;

        const url = URL.createObjectURL(file);
        setImageData({ url, file });
      } catch (error) {
        console.error("Error loading channel image:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadImage();

    // Cleanup function to revoke object URL
    return () => {
      if (imageData?.url) {
        URL.revokeObjectURL(imageData.url);
      }
    };
  }, [channel.iconUrl]);

  // Fallback to a default icon if no image
  const iconUrl = imageData?.url || "/default-channel-icon.svg";

  return (
    <div className="bg-card rounded-xl shadow-card p-6 md:p-8 animate-slide-up">
      <div className="flex flex-col lg:flex-row lg:items-start gap-6">
        {/* Icon and Main Info */}
        <div className="flex items-start gap-4 flex-1">
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl gradient-primary flex items-center justify-center shrink-0 shadow-card">
            {isLoading ? (
              <div className="w-10 h-10 md:w-12 md:h-12 animate-pulse bg-muted rounded" />
            ) : (
              <img
                src={iconUrl}
                alt={channel.name}
                className="w-10 h-10 md:w-12 md:h-12  lg:size-auto"
                onError={(e) => {
                  // Fallback if image fails to load
                  e.currentTarget.src = "/default-channel-icon.svg";
                }}
              />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h1 className="text-2xl md:text-3xl font-bold text-foreground truncate">
                {channel.name}
              </h1>
              <Badge
                variant={channel.status === "ACTIVE" ? "default" : "secondary"}
                className={channel.status === "ACTIVE"
                  ? "bg-success text-success-foreground"
                  : "bg-muted text-muted-foreground"
                }
              >
                {channel.status === "ACTIVE" ? (
                  <CheckCircle className="w-3 h-3 mr-1" />
                ) : (
                  <XCircle className="w-3 h-3 mr-1" />
                )}
                {channel.status}
              </Badge>
            </div>

            <p className="text-muted-foreground text-sm md:text-base mb-4 line-clamp-2">
              {channel.description}
            </p>

            <div className="flex items-center gap-4 flex-wrap text-sm">
              <code className="px-2 py-1 bg-muted rounded text-muted-foreground font-mono text-xs">
                /{channel.slug}
              </code>

              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                <span>Updated {format(new Date(channel.updatedAt), "MMM d, yyyy")}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Flags & Actions */}
        <div className="flex flex-col items-end gap-4">
          <PermissionGuard requiredPermissions={["put_channels"]}>

            <div className="flex gap-2">
              <Link href={`/channels/edit/${channel.id}`}>
                <Button variant="outline" size="sm">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              </Link>
            </div>
          </PermissionGuard>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <ShoppingCart
                className={`w-4 h-4 ${channel.isCartable ? "text-green-400" : "text-muted-foreground"}`}
              />
              <span className={`text-sm ${channel.isCartable ? "text-green-400" : "text-muted-foreground"}`}>
                {channel.isCartable ? "Cartable" : "Not Cartable"}
              </span>
            </div>
            <div className="w-px h-4 bg-border" />
            <div className="flex items-center gap-1.5">
              <Flag
                className={`w-4 h-4 ${channel.featureFlag ? "text-success" : "text-muted-foreground"}`}
              />
              <span className={`text-sm ${channel.featureFlag ? "text-foreground" : "text-muted-foreground"}`}>
                {channel.featureFlag ? "Feature Enabled" : "Feature Disabled"}
              </span>
            </div>
            <div className="w-px h-4 bg-border" />
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={`text-sm ${channel.isPlatformFeeBefore ? "text-foreground" : "text-muted-foreground"}`}>
                {channel.isPlatformFeeBefore ? "Platform Fee Before" : "Platform Fee After"}
              </span>
              <span className={`text-sm ml-4 ${channel.self_request_require_invoice ? "text-foreground" : "text-muted-foreground"}`}>
                {channel.self_request_require_invoice ? "Require Self Request Invoice" : "Do Not Require Invoice"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
