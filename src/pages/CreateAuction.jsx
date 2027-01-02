import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ImagePlus, X } from "lucide-react";
import toast from "react-hot-toast";
import { createAuction } from "../api/auctions";
import useDocumentTitle from "../hooks/useDocumentTitle";

const CATEGORIES = [
  "electronics",
  "watches",
  "art",
  "collectibles",
  "fashion",
  "other",
];
const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like_new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];
const MAX_IMAGES = 5;
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

const inputClass =
  "h-11 w-full rounded-[10px] border border-stone-300 bg-white px-3.5 text-sm outline-none focus:border-transparent focus:ring-2 focus:ring-brand";

function Field({ label, htmlFor, hint, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={htmlFor}
        className="text-[13px] font-medium text-stone-700"
      >
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-stone-500">{hint}</p>}
    </div>
  );
}

export default function CreateAuction() {
  useDocumentTitle("Sell an item");
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "electronics",
    condition: "new",
    startingPrice: "",
    minIncrement: "100",
    startTime: "",
    endTime: "",
  });
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Local preview URLs for the chosen images; freed when the list changes
  const previews = useMemo(
    () => files.map((f) => URL.createObjectURL(f)),
    [files],
  );
  useEffect(
    () => () => previews.forEach((url) => URL.revokeObjectURL(url)),
    [previews],
  );

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = ""; // lets the same file be picked again
    const valid = picked.filter(
      (f) => f.type.startsWith("image/") && f.size <= MAX_SIZE,
    );
    if (valid.length < picked.length)
      toast.error("Only images up to 5 MB are allowed");
    setFiles((prev) => [...prev, ...valid].slice(0, MAX_IMAGES));
  };

  const removeFile = (index) =>
    setFiles((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (files.length === 0) return setError("Add at least one image");
    if (!form.startTime || !form.endTime)
      return setError("Pick a start and end time");

    const start = new Date(form.startTime);
    const end = new Date(form.endTime);
    if (start <= new Date())
      return setError("Start time must be in the future");
    if (end <= start) return setError("End time must be after the start time");

    // Files can't go in JSON, so everything is sent as multipart FormData
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    data.set("startTime", start.toISOString()); // local time → UTC for the server
    data.set("endTime", end.toISOString());
    files.forEach((file) => data.append("images", file));

    setSubmitting(true);
    try {
      await createAuction(data);
      toast.success("Auction submitted for admin review");
      navigate("/my/auctions");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="font-display text-[28px] font-semibold tracking-tight">
          Sell an item
        </h1>
        <p className="text-sm text-stone-600">
          An admin reviews every auction before it goes live.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-5 rounded-2xl border border-stone-200 bg-white p-6"
      >
        {/* Images */}
        <Field
          label={`Photos (${files.length}/${MAX_IMAGES})`}
          hint="The first photo is the cover. Max 5 MB each."
        >
          <div className="flex flex-wrap gap-3">
            {previews.map((url, i) => (
              <div
                key={url}
                className="relative h-24 w-24 overflow-hidden rounded-xl border border-stone-200"
              >
                <img
                  src={url}
                  alt={`Photo ${i + 1}`}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeFile(i)}
                  aria-label={`Remove photo ${i + 1}`}
                  className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            {files.length < MAX_IMAGES && (
              <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-stone-300 text-xs text-stone-500 hover:border-brand hover:text-brand">
                <ImagePlus size={20} />
                Add
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFiles}
                  className="sr-only"
                />
              </label>
            )}
          </div>
        </Field>

        <Field label="Title" htmlFor="title">
          <input
            id="title"
            name="title"
            value={form.title}
            onChange={handleChange}
            maxLength={100}
            className={inputClass}
          />
        </Field>

        <Field label="Description" htmlFor="description">
          <textarea
            id="description"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            className={`${inputClass} h-auto py-2.5`}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category" htmlFor="category">
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className={inputClass}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c.charAt(0).toUpperCase() + c.slice(1)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Condition" htmlFor="condition">
            <select
              id="condition"
              name="condition"
              value={form.condition}
              onChange={handleChange}
              className={inputClass}
            >
              {CONDITIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Starting price (₹)" htmlFor="startingPrice">
            <input
              id="startingPrice"
              name="startingPrice"
              type="number"
              min="1"
              value={form.startingPrice}
              onChange={handleChange}
              className={inputClass}
            />
          </Field>
          <Field label="Minimum increment (₹)" htmlFor="minIncrement">
            <input
              id="minIncrement"
              name="minIncrement"
              type="number"
              min="1"
              value={form.minIncrement}
              onChange={handleChange}
              className={inputClass}
            />
          </Field>
          <Field label="Starts" htmlFor="startTime">
            <input
              id="startTime"
              name="startTime"
              type="datetime-local"
              value={form.startTime}
              onChange={handleChange}
              className={inputClass}
            />
          </Field>
          <Field label="Ends" htmlFor="endTime">
            <input
              id="endTime"
              name="endTime"
              type="datetime-local"
              value={form.endTime}
              onChange={handleChange}
              className={inputClass}
            />
          </Field>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm text-red-800"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="h-11 rounded-[10px] bg-brand text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {submitting ? "Uploading…" : "Submit for review"}
        </button>
      </form>
    </div>
  );
}
