import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, ClipboardCheck, ImageOff, X } from "lucide-react";
import toast from "react-hot-toast";
import useApi from "../../hooks/useApi";
import {
  approveAuction,
  getAdminAuctions,
  rejectAuction,
} from "../../api/admin";
import EmptyState from "../ui/EmptyState";
import { formatDateTime, formatPrice } from "../../utils/format";

export default function ApprovalsList({ onChange }) {
  const { data, loading, error, reload } = useApi(
    () => getAdminAuctions({ status: "pending", limit: 50 }),
    "admin-pending",
  );
  const [busyId, setBusyId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [reason, setReason] = useState("");

  const auctions = data?.auctions || [];

  const finish = (message) => {
    toast.success(message);
    reload(); // refresh this list
    onChange(); // refresh stats + sidebar badge
  };

  const handleApprove = async (auction) => {
    setBusyId(auction._id);
    try {
      await approveAuction(auction._id);
      finish(`"${auction.title}" approved`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (e, auction) => {
    e.preventDefault();
    if (!reason.trim()) {
      toast.error("Please give the seller a reason");
      return;
    }
    setBusyId(auction._id);
    try {
      await rejectAuction(auction._id, reason.trim());
      setRejectingId(null);
      setReason("");
      finish(`"${auction.title}" rejected`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-[28px] font-semibold tracking-tight">
          Approvals
        </h1>
        <p className="text-sm text-stone-600">
          Oldest first. Approved auctions go live at their start time.
        </p>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {error}{" "}
          <button onClick={reload} className="font-semibold underline">
            Try again
          </button>
        </p>
      ) : loading && !data ? (
        <div className="flex flex-col gap-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-2xl bg-stone-200"
            />
          ))}
        </div>
      ) : auctions.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="All caught up"
          message="No auctions are waiting for review."
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {auctions.map((a) => {
            const busy = busyId === a._id;
            const isRejecting = rejectingId === a._id;
            return (
              <li
                key={a._id}
                className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4"
              >
                <div className="flex flex-wrap gap-4">
                  <div className="h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                    {a.images?.[0] ? (
                      <img
                        src={a.images[0].url}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-stone-400">
                        <ImageOff size={20} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/auctions/${a._id}`}
                      className="text-sm font-semibold hover:underline"
                    >
                      {a.title}
                    </Link>
                    <p className="text-xs text-stone-500">
                      by {a.seller?.name} ({a.seller?.email}) ·{" "}
                      {a.images?.length || 0} photos
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-sm text-stone-600">
                      {a.description}
                    </p>
                    <p className="mt-1.5 text-xs text-stone-500">
                      {formatDateTime(a.startTime)} →{" "}
                      {formatDateTime(a.endTime)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-stone-500">Starting</p>
                    <p className="text-sm font-semibold">
                      {formatPrice(a.startingPrice)}
                    </p>
                    <p className="text-xs text-stone-500">
                      +{formatPrice(a.minIncrement)} steps
                    </p>
                  </div>
                </div>

                {isRejecting ? (
                  <form
                    onSubmit={(e) => handleReject(e, a)}
                    className="flex flex-col gap-2 border-t border-stone-100 pt-3"
                  >
                    <label
                      htmlFor={`reason-${a._id}`}
                      className="text-[13px] font-medium"
                    >
                      Reason for the seller
                    </label>
                    <textarea
                      id={`reason-${a._id}`}
                      rows={2}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="e.g. Please upload real photos of the item"
                      className="w-full rounded-[10px] border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-transparent focus:ring-2 focus:ring-brand"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setRejectingId(null);
                          setReason("");
                        }}
                        className="h-9 rounded-lg px-3 text-[13px] font-medium text-stone-600 hover:bg-stone-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={busy}
                        className="h-9 rounded-lg bg-red-600 px-3 text-[13px] font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                      >
                        {busy ? "Rejecting…" : "Reject auction"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex justify-end gap-2 border-t border-stone-100 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setRejectingId(a._id);
                        setReason("");
                      }}
                      disabled={busy}
                      className="flex h-9 items-center gap-1.5 rounded-lg border border-stone-300 px-3 text-[13px] font-medium hover:bg-stone-100 disabled:opacity-60"
                    >
                      <X size={15} /> Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApprove(a)}
                      disabled={busy}
                      className="flex h-9 items-center gap-1.5 rounded-lg bg-green-600 px-3 text-[13px] font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                    >
                      <Check size={15} /> {busy ? "Approving…" : "Approve"}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
