import { useEffect, useState } from "react";
import Icon from "../ui/Icon";
import { fetchMarketOverview } from "../../services/catalogueService";

const STAT_TONES = {
    emerald: {
        box: "border-emerald-100 bg-emerald-50 text-emerald-700",
        icon: "checkBadge"
    },
    amber: {
        box: "border-amber-100 bg-amber-50 text-amber-700",
        icon: "star"
    },
    indigo: {
        box: "border-indigo-100 bg-indigo-50 text-indigo-700",
        icon: "users"
    },
    sky: {
        box: "border-sky-100 bg-sky-50 text-sky-700",
        icon: "briefcase"
    }
};

function AuthShell({
    children,
    eyebrow = "Get your job done, the easy way.",
    highlights = [],
    stats = []
}) {
    const [overview, setOverview] = useState(null);

    useEffect(() => {
        let cancelled = false;

        fetchMarketOverview()
            .then((data) => {
                if (!cancelled && data?.data && typeof data.data === "object") {
                    setOverview(data.data);
                }
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, []);

    const liveStats = overview
        ? [
              {
                  value: String(Number(overview.verifiedProviders) || 0),
                  label: "Verified providers",
                  tone: "emerald",
                  icon: "checkBadge"
              },
              {
                  value: String(Number(overview.completedJobs) || 0),
                  label: "Jobs completed",
                  tone: "sky",
                  icon: "briefcase"
              },
              ...(overview.avgRating !== null &&
              overview.avgRating !== undefined
                  ? [
                        {
                            value: Number(overview.avgRating).toFixed(1),
                            label: "Average rating",
                            tone: "amber",
                            icon: "star"
                        }
                    ]
                  : [])
          ]
        : [];

    const floating = stats.length > 0 ? stats : liveStats;

    const safeStats = floating.map((stat) => ({
        charge: STAT_TONES[stat.tone] || STAT_TONES.indigo,
        icon: stat.icon || STAT_TONES.indigo.icon,
        ...stat
    }));

    return (
        <div className="bg-slate-50">
            {/* `100dvh` (not `100vh`) so the form does not overflow behind the
                mobile browser chrome, and the extra bottom padding keeps the
                submit button clear of the on-screen keyboard. */}
            <div className="mx-auto flex min-h-[100dvh] max-w-7xl flex-col justify-center px-4 pb-[max(env(safe-area-inset-bottom),3rem)] pt-6 sm:px-6 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12 lg:px-8 lg:py-12">
                <aside className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:order-2 lg:mb-0 lg:p-10">
                    <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-indigo-600">
                            <Icon name="shield" className="h-5 w-5" />
                        </span>
                        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                            QuickFix
                        </span>
                    </div>

                    <h2 className="mt-8 text-2xl font-semibold tracking-tight text-slate-900">
                        {eyebrow}
                    </h2>

                    {highlights.length > 0 && (
                        <ul className="mt-6 space-y-3 border-t border-slate-200 pt-6">
                            {highlights.map((item) => (
                                <li
                                    key={item}
                                    className="flex items-start gap-3 text-sm text-slate-600"
                                >
                                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-indigo-600">
                                        <Icon name="check" className="h-3 w-3" />
                                    </span>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    )}

                    {safeStats.length > 0 && (
                        <dl className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-3 lg:grid-cols-1">
                            {safeStats.slice(0, 3).map((stat) => (
                                <div
                                    key={stat.label}
                                    className="flex items-center gap-3 bg-white px-4 py-4"
                                >
                                    <span
                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${stat.charge.box}`}
                                    >
                                        <Icon
                                            name={stat.icon}
                                            className="h-4 w-4"
                                        />
                                    </span>
                                    <div>
                                        <dt className="text-[11px] text-slate-500">
                                            {stat.label}
                                        </dt>
                                        <dd className="text-sm font-semibold text-slate-900">
                                            {stat.value}
                                        </dd>
                                    </div>
                                </div>
                            ))}
                        </dl>
                    )}
                </aside>

                <div className="mx-auto w-full max-w-md lg:order-1">
                    {children}
                </div>
            </div>
        </div>
    );
}

export default AuthShell;
