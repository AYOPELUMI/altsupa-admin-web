import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { X, Download, ZoomIn, ZoomOut, RotateCw } from "lucide-react";

export interface ImageFile {
    id?: string;
    file: File;
    url?: string;
    name?: string;
    size?: number;
    type?: string;
}

interface ModernImageDisplayProps {
    images: ImageFile[];
    onRemoveImage?: (id: string) => void;
    maxDisplay?: number;
}

export function ModernImageDisplay({
    images,
    onRemoveImage,
    maxDisplay = 4,
}: ModernImageDisplayProps) {
    const [selectedImage, setSelectedImage] = useState<ImageFile | null>(null);
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);

    const handleImageClick = (image: ImageFile) => {
        setSelectedImage(image);
        setZoom(1);
        setRotation(0);
    };

    const handleCloseModal = () => {
        setSelectedImage(null);
        setZoom(1);
        setRotation(0);
    };

    const handleDownload = (image: ImageFile) => {
        const link = document.createElement("a");
        link.href = image.url ?? URL.createObjectURL(image.file);
        link.download = image.name ?? image.file.name;
        link.click();
        if (!image.url) URL.revokeObjectURL(link.href);
    };

    const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.25, 3));
    const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.25, 0.5));
    const handleRotate = () => setRotation((prev) => (prev + 90) % 360);

    const displayedImages = images.slice(0, maxDisplay);
    const remainingCount = images.length - maxDisplay;

    return (
        <div className="space-y-4">
            {/* Image Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {(displayedImages ?? []).map((image, index) => (
                    <Card key={image.id} className="overflow-hidden group relative">
                        <CardContent className="p-0">
                            <div className="aspect-square relative overflow-hidden">
                                <img
                                    src={image.url}
                                    alt={image.name}
                                    className="w-full h-full object-cover cursor-pointer transition-transform hover:scale-105"
                                    onClick={() => handleImageClick(image)}
                                />

                                {/* Overlay with actions */}
                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            size="sm"
                                            className="h-8 w-8 p-0 bg-white hover:bg-gray-100"
                                            onClick={() => handleImageClick(image)}
                                        >
                                            <ZoomIn className="h-4 w-4" />
                                        </Button>
                                        {onRemoveImage && (
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                type="button"
                                                className="h-8 w-8 p-0 bg-white hover:bg-gray-100"
                                                onClick={() => onRemoveImage(image.id ?? image.file.name)}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </CardContent>

                        {/* Image info */}
                        <div className="p-3">
                            <p className="text-sm font-medium truncate">{image.name}</p>
                            <p className="text-xs text-gray-500">
                                {((image.size ?? image.file.size) / 1024 / 1024).toFixed(2)} MB
                            </p>
                        </div>
                    </Card>
                ))}

                {/* Show remaining count */}
                {remainingCount > 0 && (
                    <Card className="overflow-hidden">
                        <CardContent className="p-0">
                            <div className="aspect-square flex items-center justify-center bg-gray-100">
                                <div className="text-center">
                                    <Avatar className="h-12 w-12 mx-auto mb-2">
                                        <AvatarFallback className="bg-blue-100 text-blue-600">
                                            +{remainingCount}
                                        </AvatarFallback>
                                    </Avatar>
                                    <p className="text-sm text-gray-600">+{remainingCount} more</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Image Modal */}
            <Dialog open={!!selectedImage} onOpenChange={handleCloseModal} >
                <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden">
                    {selectedImage && (
                        <div className="relative">
                            {/* Toolbar */}
                            <div className="absolute top-4 right-4 z-10 flex gap-2">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    type="button"
                                    onClick={handleZoomOut}
                                    disabled={zoom <= 0.5}
                                >
                                    <ZoomOut className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={handleZoomIn}
                                    type="button"
                                    disabled={zoom >= 3}
                                >
                                    <ZoomIn className="h-4 w-4" />
                                </Button>
                                <Button variant="secondary" size="sm" onClick={handleRotate}>
                                    <RotateCw className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    type="button"
                                    onClick={() => handleDownload(selectedImage)}
                                >
                                    <Download className="h-4 w-4" />
                                </Button>
                                <Button variant="secondary" size="sm" onClick={handleCloseModal}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>

                            {/* Image */}
                            <div className="flex items-center justify-center min-h-[400px] p-8">
                                <img
                                    src={selectedImage.url}
                                    alt={selectedImage.name}
                                    className="max-w-full max-h-full object-contain transition-all duration-200"
                                    style={{
                                        transform: `scale(${zoom}) rotate(${rotation}deg)`,
                                    }}
                                />
                            </div>

                            {/* Image info */}
                            <div className="absolute bottom-4 left-4 right-4 bg-black bg-opacity-50 text-white p-3 rounded-lg">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="font-medium">{selectedImage.name}</p>
                                        <p className="text-sm opacity-75">
                                            {((selectedImage.size ?? selectedImage.file.size) / 1024 / 1024).toFixed(2)} MB • {selectedImage.type}
                                        </p>
                                    </div>
                                    <div className="text-sm opacity-75">
                                        Zoom: {Math.round(zoom * 100)}%
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}