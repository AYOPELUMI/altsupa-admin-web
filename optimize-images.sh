#!/bin/bash

# Image optimization script for VVIP FastTrack
# This script compresses images while maintaining quality

echo "Starting image optimization..."

# Create optimized directory
mkdir -p public/images/optimized

# Function to optimize images using ImageIO (macOS built-in)
optimize_image() {
    local input="$1"
    local output="$2"
    local quality="$3"
    
    echo "Optimizing $(basename "$input")..."
    
    # Use sips (built-in macOS tool) to compress and resize
    sips -Z 1920 -s formatOptions "$quality" "$input" --out "$output"
}

# Optimize each hero image
cd public/images

for img in hero-*.jpg; do
    if [ -f "$img" ]; then
        optimize_image "$img" "optimized/$img" 70
    fi
done

echo "Image optimization complete!"
echo "Original total size: $(du -sh . | cut -f1)"
echo "Optimized total size: $(du -sh optimized | cut -f1)"
