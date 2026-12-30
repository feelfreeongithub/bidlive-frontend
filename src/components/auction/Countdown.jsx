// Split milliseconds into days, hours, minutes and seconds
const splitTime = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
};

export default function Countdown({ ms }) {
  const t = splitTime(ms);
  const urgent = ms > 0 && ms < 5 * 60 * 1000; // last 5 minutes

  const parts = [
    ...(t.days > 0 ? [["Days", t.days]] : []),
    ["Hrs", t.hours],
    ["Min", t.minutes],
    ["Sec", t.seconds],
  ];

  return (
    <div role="timer" className="flex gap-2">
      {parts.map(([label, value]) => (
        <div
          key={label}
          className={`flex flex-1 flex-col items-center rounded-xl py-2 ${
            urgent ? "bg-red-50 text-red-700" : "bg-stone-100 text-stone-900"
          }`}
        >
          <span className="font-display text-xl font-semibold tabular-nums">
            {String(value).padStart(2, "0")}
          </span>
          <span className="text-[11px] font-medium uppercase tracking-wide text-stone-500">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
