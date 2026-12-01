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
                  toneClass: "bg-slate-50 text-indigo-700 ring-slate-200"
              },
              {
                  icon: "building",
                  label: "Business verifications pending",
                  value: actions.businessPending,
                  to: "/admin/businesses",
                  toneClass: "bg-slate-50 text-violet-700 ring-slate-200"
              },
              {
                  icon: "bell",
                  label: "Open complaints",
                  value: actions.openComplaints,
                  to: "/admin/complaints",
                  toneClass: "bg-slate-50 text-indigo-700 ring-slate-200"
              }
          ]
        : [];

    const hasActions = actionItems.some((item) => item.value > 0);
    const actionTotal = actionItems.reduce((total, item) => total + item.value, 0);

    if (loading) {
        return <DashboardSkeleton />;
    }

    return (
        <div>
            <section className="qf-rise mb-5 overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:mb-6 sm:p-8">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-stretch lg:justify-between">
                    <div className="max-w-2xl">
                        <p className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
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
                        <div className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-5 text-white shadow-lg shadow-slate-900/10">
                            <span
                                className="pointer-events-none absolute -bottom-8 -right-6 text-white opacity-[0.07]"
                                aria-hidden="true"
                            >
                                <Icon name="bell" className="h-32 w-32" />
                            </span>
                            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-indigo-200 ring-1 ring-white/20">
                                <Icon name="bell" className="h-5 w-5" />
                            </span>
                            <p className="relative mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-200">
                                Needs attention
                            </p>
                            <p className="relative mt-2 text-3xl font-semibold tracking-tight text-white">
                                {actionTotal}
                            </p>
                            <p className="relative mt-1 text-sm leading-6 text-slate-300">
                                {actionTotal === 0
                                    ? "No pending verifications or complaints."
                                    : "Pending verifications or complaints are waiting for review."}
                            </p>
                            <a
                                href="#action-center"
                                className="relative mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-indigo-300 transition-colors hover:text-white"
                            >
                                Go to action center
                                <Icon name="arrowRight" className="h-4 w-4" />
                            </a>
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
                        tone="indigo"
                    />
                    <StatCard
                        icon="file"
                        label="Requests"
                        value={stats.requests}
                        tone="violet"
                    />
                    <StatCard
                        icon="briefcase"
                        label="Jobs"
                        value={stats.jobs}
                        tone="indigo"
                    />
                    <StatCard
                        icon="checkCircle"
                        label="Completed jobs"
                        value={stats.completedJobs}
                        tone="violet"
                    />
                    <StatCard
                        icon="bell"
                        label="Open complaints"
                        value={stats.openComplaints}
                        tone="indigo"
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
                <div id="action-center" className="mt-8 scroll-mt-24 sm:mt-10">
                    <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                        Action center
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Items that need your attention.
                    </p>

                    <div className="qf-stagger mt-4 grid gap-3 sm:gap-4 md:grid-cols-3">
                        {actionItems.map((item, index) => (
                            item.value === 0 ? null : (
                                <Link
                                    key={item.label}
                                    to={item.to}
                                    style={{ "--qf-i": index }}
                                    className="group"
                                >
                                    <Card pressable className="flex h-full items-center gap-3 p-4 sm:gap-4 sm:p-5">
                                        <div
                                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12 ${item.toneClass}`}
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
                        className="mx-auto h-10 w-10 text-indigo-500"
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