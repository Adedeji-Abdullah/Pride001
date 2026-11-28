"use client";

import { useRouter } from "next/navigation";
import React, { useState } from "react";

const Page = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [style, setStyle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

  const submit = async () => {
    if (!file) {
      setError("Please select a garment image.");
      return;
    }

    setError("");
    setIsUploading(true);
    const formData = new FormData();
    formData.append("cloth", file);
    formData.append("style", style);
    formData.append("amount", amount);
    formData.append("description", description);

    try {
      const upload = await fetch("https://pride001-1.onrender.com/upload", {
        method: "POST",
        body: formData,
      });

      if (!upload.ok) {
        throw new Error("The upload could not be completed.");
      }

      await upload.json();
      router.push("/shop");
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "The upload could not be completed.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const photo = e.target.files[0];
      setFile(photo);
      setPreview(URL.createObjectURL(photo));
      setError("");
    } else {
      setFile(null);
      setPreview("");
    }
  };

  return (
    <section className="min-h-[calc(100vh-3rem)] bg-[#f4efe8] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-[0_24px_60px_rgba(31,24,16,0.12)]">
        <div className="border-b border-black/10 px-6 py-8 sm:px-10">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.28em] text-amber-700">
            New listing
          </p>
          <h1 className="font-serif text-3xl font-semibold text-zinc-950 sm:text-4xl">
            Upload a garment
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-500">
            Add the style, price, image, and a short description for the shop collection.
          </p>
        </div>

        <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[280px_1fr]">
          <label className="group relative flex min-h-72 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed border-zinc-300 bg-zinc-50 transition hover:border-amber-600 hover:bg-amber-50/40">
            {preview ? (
              <img
                src={preview}
                className="absolute inset-0 h-full w-full object-cover"
                alt="Selected garment preview"
              />
            ) : (
              <div className="px-6 text-center">
                <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-950 text-2xl text-white">
                  +
                </span>
                <span className="block font-semibold text-zinc-800">Choose image</span>
                <span className="mt-1 block text-xs text-zinc-400">PNG or JPG</span>
              </div>
            )}
            <input
              accept="image/*"
              onChange={handlePhoto}
              className="sr-only"
              type="file"
            />
          </label>

          <div className="flex flex-col gap-5">
            <label className="flex flex-col gap-2 text-sm font-semibold text-zinc-800">
              Style name
              <input
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                type="text"
                required
                className="h-12 rounded-xl border border-zinc-300 bg-white px-4 font-normal outline-none transition focus:border-amber-600 focus:ring-4 focus:ring-amber-600/10"
                placeholder="e.g. Ankara fit"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold text-zinc-800">
              Amount
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">₦</span>
                <input
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  type="number"
                  min="0"
                  required
                  className="h-12 w-full rounded-xl border border-zinc-300 bg-white pl-9 pr-4 font-normal outline-none transition focus:border-amber-600 focus:ring-4 focus:ring-amber-600/10"
                  placeholder="25000"
                />
              </div>
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold text-zinc-800">
              Description
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-28 resize-y rounded-xl border border-zinc-300 bg-white px-4 py-3 font-normal outline-none transition focus:border-amber-600 focus:ring-4 focus:ring-amber-600/10"
                placeholder="Fabric, fit, occasion..."
              />
            </label>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={submit}
              disabled={isUploading}
              className="mt-1 h-12 rounded-xl bg-zinc-950 px-6 font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isUploading ? "Uploading..." : "Publish garment"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Page;
