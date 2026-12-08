"use client";

import React, { useRef, useState } from "react";
import { Upload, X, Loader2, Image as ImageIcon } from "lucide-react";
import { useEdgeStore } from "@/lib/edgestore";
import { getStoredToken } from "@/lib/api";

export type EdgeStoreBucket = "tenantLogos" | "staffAvatars" | "menuImages";

interface ImageUploadFieldProps {
  bucket: EdgeStoreBucket;
  value: string;
  onChange: (url: string) => void;
  label?: string;
  helperText?: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function uploadViaApi(file: File): Promise<string> {
  const token = getStoredToken();
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_URL}/api/uploads`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.url) {
    throw new Error(
      data?.error?.message ?? `Upload failed with status ${res.status}`
    );
  }
  return data.url as string;
}

export function ImageUploadField({
  bucket,
  value,
  onChange,
  label = "Image",
  helperText = "PNG, JPG, or WEBP up to 4MB",
}: ImageUploadFieldProps) {
  const { edgestore } = useEdgeStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number>(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    setProgress(0);

    try {
      try {
        const res = await edgestore[bucket].upload({
          file,
          onProgressChange: (p) => setProgress(p),
        });
        onChange(res.url);
      } catch {
        // Fallback to direct API multipart upload if EdgeStore keys are missing/invalid
        setProgress(50);
        const url = await uploadViaApi(file);
        setProgress(100);
        onChange(url);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload image"
      );
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-[#1C1917]">
          {label}
        </label>
      )}

      <div className="flex items-center gap-4 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] p-3">
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E5E2DC] bg-white">
          {value ? (
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon className="h-6 w-6 text-[#78716C]" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#14532D] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#14532D]/90 disabled:opacity-60"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Uploading {progress}%
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" />
                  {value ? "Replace Image" : "Upload Image"}
                </>
              )}
            </button>

            {value && !uploading && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex items-center gap-1 rounded-md border border-[#E5E2DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#78716C] transition hover:text-[#C2410C]"
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>

          <p className="mt-1 text-xs text-[#78716C] truncate">
            {error ? (
              <span className="text-[#C2410C] font-medium">{error}</span>
            ) : value ? (
              "Image uploaded & ready"
            ) : (
              helperText
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
