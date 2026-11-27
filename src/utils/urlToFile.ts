export async function urlToFile(url: string): Promise<File> {
    const response = await fetch(url);
    const blob = await response.blob();

    // Try to extract filename from URL
    let filename = url.split("/").pop() || "download";

    // If filename has no extension, fall back to blob.type
    if (!filename.includes(".") && blob.type) {
        const extension = blob.type.split("/")[1]; // e.g. "pdf", "png"
        filename += `.${extension}`;
    }

    return new File([blob], filename, { type: blob.type });
}