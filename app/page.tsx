"use client";

import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedStyleId, setSelectedStyleId] = useState<number | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(
    null
  );
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [imageZoom, setImageZoom] = useState(100);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleStyleSelect = async (styleId: number) => {
    if (!uploadedImageUrl || isGenerating) return;

    setSelectedStyleId(styleId);
    setIsGenerating(true);
    setError(null);
    setGeneratedImageUrl(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageUrl: uploadedImageUrl,
          styleId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate image");
      }

      const data = await response.json();
      console.log("Generate API response:", data);

      if (data.success && data.generatedImageUrl) {
        setGeneratedImageUrl(data.generatedImageUrl);
      } else {
        throw new Error("No image URL in response");
      }
    } catch (err) {
      console.error("Generate API error:", err);
      setError(err instanceof Error ? err.message : "Failed to generate image");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileSelect = async (file: File) => {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file");
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5MB");
      return;
    }

    setError(null);
    setSelectedFile(file);

    // Create preview URL
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload to Supabase
    setIsUploading(true);
    try {
      // Generate unique filename
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .substring(2)}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      // Upload file
      const { error: uploadError } = await supabase.storage
        .from("uploads")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("uploads").getPublicUrl(filePath);

      console.log("Uploaded image URL:", publicUrl);
      setUploadedImageUrl(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload image");
      console.error("Upload error:", err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleDownload = async () => {
    if (!generatedImageUrl) return;

    try {
      // Fetch the image
      const response = await fetch(generatedImageUrl);
      const blob = await response.blob();

      // Create a download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `window-visualisation-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download error:", err);
      setError("Failed to download image");
    }
  };

  const handleZoomIn = () => {
    setImageZoom((prev) => Math.min(prev + 25, 300));
  };

  const handleZoomOut = () => {
    setImageZoom((prev) => Math.max(prev - 25, 50));
  };

  const handleResetZoom = () => {
    setImageZoom(100);
  };

  const openImageModal = () => {
    setIsImageModalOpen(true);
    setImageZoom(100);
  };

  const closeImageModal = () => {
    setIsImageModalOpen(false);
    setImageZoom(100);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-[#1e3a5f] border-b border-[#1e3a5f]">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <img src="/web-logo.jpg" alt="Logo" className="h-12 w-auto" />
            <h1 className="text-xl font-semibold text-white">
              Window Visualiser
            </h1>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-6 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-3 gap-8">
            {/* Left third - Window styles */}
            <div className="col-span-1">
              <h2 className="text-lg font-semibold text-white bg-[#2c5282] px-4 py-2 mb-4 rounded-t">
                WINDOW OPTIONS
              </h2>
              <div className="space-y-4">
                <button
                  onClick={() => handleStyleSelect(1)}
                  className={`group w-full border-2 rounded-lg p-4 text-left transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    selectedStyleId === 1
                      ? "border-[#2563eb] bg-[#2563eb]/10"
                      : "border-gray-300 hover:border-[#2563eb]"
                  }`}
                  disabled={!uploadedImageUrl || isGenerating}
                >
                  <div className="w-full h-24 rounded mb-3 overflow-hidden border border-gray-200">
                    {isGenerating && selectedStyleId === 1 ? (
                      <div className="w-full h-full bg-muted flex items-center justify-center">
                        <span className="text-muted-foreground text-xs">
                          Generating...
                        </span>
                      </div>
                    ) : (
                      <img
                        src="/anthracite-gray.webp"
                        alt="Modern Anthracite Grey window"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <h3
                    className={`text-base font-semibold mb-1 transition-colors ${
                      selectedStyleId === 1
                        ? "text-[#2563eb]"
                        : "text-foreground group-hover:text-[#2563eb]"
                    }`}
                  >
                    Modern Anthracite Grey
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Slim frames, no glazing bars
                  </p>
                </button>

                <button
                  onClick={() => handleStyleSelect(2)}
                  className={`group w-full border-2 rounded-lg p-4 text-left transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    selectedStyleId === 2
                      ? "border-[#2563eb] bg-[#2563eb]/10"
                      : "border-gray-300 hover:border-[#2563eb]"
                  }`}
                  disabled={!uploadedImageUrl || isGenerating}
                >
                  <div className="w-full h-24 rounded mb-3 overflow-hidden border border-gray-200">
                    {isGenerating && selectedStyleId === 2 ? (
                      <div className="w-full h-full bg-muted flex items-center justify-center">
                        <span className="text-muted-foreground text-xs">
                          Generating...
                        </span>
                      </div>
                    ) : (
                      <img
                        src="/classic-white.webp"
                        alt="Classic White window"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <h3
                    className={`text-base font-semibold mb-1 transition-colors ${
                      selectedStyleId === 2
                        ? "text-[#2563eb]"
                        : "text-foreground group-hover:text-[#2563eb]"
                    }`}
                  >
                    Classic White
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Thicker frames, two-pane openings
                  </p>
                </button>
              </div>
            </div>

            {/* Right two-thirds - Image upload/preview */}
            <div className="col-span-2">
              <h2 className="text-lg font-semibold text-white bg-[#2c5282] px-4 py-2 mb-4 rounded-t">
                UPLOAD HOUSE PHOTO
              </h2>

              {!previewUrl ? (
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onClick={handleClick}
                  className="border-2 border-dashed border-border rounded-lg p-12 text-center cursor-pointer hover:border-primary transition-colors"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileInputChange}
                    className="hidden"
                  />
                  <p className="text-muted-foreground mb-2">
                    Drag and drop an image here, or click to select
                  </p>
                  <p className="text-sm text-muted-foreground">
                    PNG, JPG up to 5MB
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {isGenerating && (
                    <div className="flex items-center justify-center p-8 border border-border rounded-lg">
                      <div className="text-center">
                        <div className="text-muted-foreground mb-2">
                          Generating your window visualization...
                        </div>
                        <div className="text-sm text-muted-foreground">
                          This may take a few moments
                        </div>
                      </div>
                    </div>
                  )}

                  {!isGenerating && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h3 className="text-sm font-medium text-foreground mb-2">
                          Original
                        </h3>
                        <div className="relative rounded-lg overflow-hidden border border-border">
                          <img
                            src={previewUrl}
                            alt="Original house"
                            className="w-full h-auto max-h-[600px] object-contain"
                          />
                        </div>
                      </div>
                      {generatedImageUrl ? (
                        <div>
                          <h3 className="text-sm font-medium text-foreground mb-2">
                            With New Windows
                          </h3>
                          <div className="relative rounded-lg overflow-hidden border border-border group">
                            <img
                              src={generatedImageUrl}
                              alt="House with new windows"
                              className="w-full h-auto max-h-[600px] object-contain cursor-pointer"
                              onClick={openImageModal}
                            />
                            <button
                              onClick={openImageModal}
                              className="absolute top-2 right-2 bg-black/50 text-white px-3 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              View Fullscreen
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <h3 className="text-sm font-medium text-foreground mb-2">
                            With New Windows
                          </h3>
                          <div className="relative rounded-lg overflow-hidden border border-border bg-muted flex items-center justify-center min-h-[300px]">
                            <p className="text-muted-foreground text-sm">
                              Select a window style to generate
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-4 flex-wrap">
                    <button
                      onClick={() => {
                        setSelectedFile(null);
                        setPreviewUrl(null);
                        setUploadedImageUrl(null);
                        setSelectedStyleId(null);
                        setGeneratedImageUrl(null);
                        setError(null);
                        if (fileInputRef.current) {
                          fileInputRef.current.value = "";
                        }
                      }}
                      className="text-sm text-muted-foreground hover:text-foreground"
                    >
                      Remove image
                    </button>
                    {isUploading && (
                      <span className="text-sm text-muted-foreground">
                        Uploading...
                      </span>
                    )}
                    {uploadedImageUrl && !isUploading && (
                      <span className="text-sm text-green-600">
                        ✓ Uploaded successfully
                      </span>
                    )}
                    {generatedImageUrl && !isGenerating && (
                      <button
                        onClick={handleDownload}
                        className="px-4 py-2 bg-[#2563eb] text-white rounded hover:bg-[#1d4ed8] transition-colors text-sm font-medium"
                      >
                        Download Result
                      </button>
                    )}
                  </div>
                </div>
              )}

              {error && (
                <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded text-destructive text-sm">
                  {error}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Fullscreen Image Modal */}
      {isImageModalOpen && generatedImageUrl && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={closeImageModal}
        >
          <div
            className="relative max-w-full max-h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute top-4 right-4 flex gap-2 z-10">
              <button
                onClick={handleZoomOut}
                className="bg-white/90 hover:bg-white text-gray-900 px-3 py-2 rounded font-medium"
                disabled={imageZoom <= 50}
              >
                −
              </button>
              <button
                onClick={handleResetZoom}
                className="bg-white/90 hover:bg-white text-gray-900 px-3 py-2 rounded font-medium text-sm"
              >
                {imageZoom}%
              </button>
              <button
                onClick={handleZoomIn}
                className="bg-white/90 hover:bg-white text-gray-900 px-3 py-2 rounded font-medium"
                disabled={imageZoom >= 300}
              >
                +
              </button>
              <button
                onClick={handleDownload}
                className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-4 py-2 rounded font-medium"
              >
                Download
              </button>
              <button
                onClick={closeImageModal}
                className="bg-white/90 hover:bg-white text-gray-900 px-3 py-2 rounded font-medium"
              >
                ✕
              </button>
            </div>
            <div className="overflow-auto max-h-[90vh] max-w-[90vw]">
              <img
                src={generatedImageUrl}
                alt="House with new windows - fullscreen"
                className="max-w-none"
                style={{
                  width: `${imageZoom}%`,
                  height: "auto",
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
