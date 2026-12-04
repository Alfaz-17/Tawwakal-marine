export const uploadToCloudinary = async (file: File | Blob, folder = "tawwakal-automation") => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    const headers: Record<string, string> = {};
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    }

    // Use server-side signed upload endpoint (uploads to configured aedvwuiw Cloudinary cloud)
    const response = await fetch("/api/upload", {
      method: "POST",
      headers,
      body: formData,
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => null);
      throw new Error(errData?.error || `Image upload failed (${response.status})`);
    }

    const data = await response.json();
    if (!data?.url) {
      throw new Error("Image upload succeeded without a CDN URL");
    }

    return data.url;
  } catch (error: any) {
    console.error("Cloudinary upload error:", error);
    throw new Error(error.message || "Image upload failed. Please try again.");
  }
};
