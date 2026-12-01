import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
    fetchStats,
    fetchComplaints,
    fetchVerification,
    fetchBusinesses
} from "../../services/adminService";
import Card from "../../components/ui/Card";
import DashboardSkeleton from "../../components/ui/DashboardSkeleton";
import StatCard from "../../components/ui/StatCard";
import Icon from "../../components/ui/Icon";

function AdminDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [actions, setActions] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            try {
                const data = await fetchStats();

                if (!cancelled) {
                    setStats(data.data);
                }
            } catch {
                if (!cancelled) {
                    setStats(null);
                }
            }
        }

        load();

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        let cancelled = false;

        Promise.allSettled([
            fetchVerification(),
            fetchBusinesses(),
            fetchComplaints()
        ]).then(([verification, businesses, complaints]) => {
            if (cancelled) {
                return;
            }

            const providerPending =
                verification.status === "fulfilled"
                    ? (verification.value.data || []).filter((r) =>
                          ["PENDING", "UNDER_REVIEW"].includes(r.status)
                      ).length
                    : 0;
            const businessPending =
                businesses.status === "fulfilled"
                    ? (businesses.value.data || []).filter(
                          (b) => b.verification_status === "PENDING"
                      ).length
                    : 0;
            const openComplaints =
                complaints.status === "fulfilled"
                    ? (complaints.value.data || []).filter(
                          (c) => c.status === "OPEN"
                      ).length
                    : 0;

            setActions({ providerPending, businessPending, openComplaints });
            setLoading(false);
        });

        return () => {
            cancelled = true;
        };
    }, []);

    const actionItems = actions
        ? [
              {
                  icon: "shield",
                  label: "Provider verifications pending",
                  value: actions.providerPending,
                  to: "/admin/verification",
                  toneClass: "bg-indigo-50 text-indigo-700 ring-indigo-100"
              },
              {
                  icon: "building",
                  label: "Business verifications pending",
                  value: actions.businessPending,
                  to: "/admin/businesses",
                  toneClass: "bg-sky-50 text-sky-700 ring-sky-100"
              },
              {
                  icon: "bell",
                  label: "Open complaints",
                  value: actions.openComplaints,
                  to: "/admin/complaints",
                  toneClass: "bg-rose-50 text-rose-700 ring-rose-100"
              }
          ]
        : [];

    const hasActions = actionItems.some((item) => item.value > 0);

    if (loading) {
        return <DashboardSkeleton />;
    }

    return (
        <div>
            <section className="relative mb-5 overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:mb-6 sm:p-8">
                <div
                    className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-indigo-100/70 blur-3xl"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute -bottom-32 left-1/4 h-64 w-64 rounded-full bg-rose-100/60 blur-3xl"
                    aria-hidden="true"
                />

                <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="max-w-2xl">
                        <p className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-700">
                            <Icon name="sparkles" className="h-3.5 w-3.5" />
                            Administration
                        </p>
                        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                            Welcome back, {user?.first_name}
                        </h1>
                        <p className="mt-2 max-w-xl text-sm leading-7 text-slate-600">
                            Platform overview and management. Review
                            verifications, complaints and listings from one
                            place.
                        </p>
                    </div>

                    <div className="w-full max-w-xs shrink-0">
                        <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-5 text-white shadow-lg shadow-slate-900/10">
                            <span
                                className="pointer-events-none absolute -bottom-8 -right-6 text-white opacity-[0.08]"
                                aria-hidden="true"
                            >
                                <Icon name="shield" className="h-32 w-32" />
                            </span>
                            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
                                <Icon name="shield" className="h-5 w-5" />
                            </span>
                            <div className="relative mt-6">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-200">
                                    Platform oversight
                                </p>
                                <p className="mt-2 text-sm leading-6 text-slate-200">
                                    Keep verifications and marketplace activity
                                    accurate and up to date.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {stats ? (
                <div className="qf-stagger grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                    <StatCard
                        icon="users"
                        label="Total users"
                        value={stats.users}
                        tone="indigo"
                    />
                    <StatCard
                        icon="briefcase"
                        label="Providers"
                        value={stats.providers}
                        tone="violet"
                    />
                    <StatCard
                        icon="building"
                        label="Businesses"
                        value={stats.businesses}
                        tone="sky"
                    />
                    <StatCard
                        icon="file"
                        label="Requests"
                        value={stats.requests}
                        tone="amber"
                    />
                    <StatCard
                        icon="briefcase"
                        label="Jobs"
                        value={stats.jobs}
                        tone="emerald"
                    />
                    <StatCard
                        icon="checkCircle"
                        label="Completed jobs"
                        value={stats.completedJobs}
                        tone="sky"
                    />
                    <StatCard
                        icon="bell"
                        label="Open complaints"
                        value={stats.openComplaints}
                        tone="rose"
                    />
                    <StatCard
                        icon="megaphone"
                        label="Active ads"
                        value={stats.activeAdvertisements}
                        tone="slate"
                    />
                </div>
            ) : (
                <Card className="p-8 text-center">
                    <Icon
                        name="chart"
                        className="mx-auto h-10 w-10 text-slate-300"
                    />
                    <h2 className="mt-3 font-semibold text-slate-900">
                        Statistics unavailable
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Platform statistics could not be loaded.
                    </p>
                </Card>
            )}

            {hasActions ? (
                <div className="mt-8 sm:mt-10">
                    <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                        Action center
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Items that need your attention.
                    </p>

                    <div className="mt-4 grid gap-3 sm:gap-4 md:grid-cols-3">
                        {actionItems.map((item) => (
                            item.value === 0 ? null : (
                                <Link key={item.label} to={item.to}>
                                    <Card pressable className="flex h-full items-center gap-3 p-4 sm:gap-4 sm:p-5">
                                        <div
                                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 sm:h-12 sm:w-12 ${item.toneClass}`}
                                        >
                                            <Icon name={item.icon} className="h-6 w-6" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-2xl font-bold text-slate-900">
                                                {item.value}
                                            </p>
                                            <p className="text-sm text-slate-500">
                                                {item.label}
                                            </p>
                                        </div>
                                    </Card>
                                </Link>
                            )
                        ))}
                    </div>
                </div>
            ) : (
                <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-8 text-center">
                    <Icon
                        name="checkCircle"
                        className="mx-auto h-10 w-10 text-green-500"
                    />
                    <h2 className="mt-3 font-semibold text-slate-900">
                        You are all caught up
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        No pending verifications or open complaints need your
                        attention.
                    </p>
                </div>
            )}
        </div>
    );
}

export default AdminDashboard;