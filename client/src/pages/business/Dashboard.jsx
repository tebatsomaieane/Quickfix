import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";
import { fetchProfile, fetchAnalytics } from "../../services/businessService";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import DashboardSkeleton from "../../components/ui/DashboardSkeleton";
import StatCard from "../../components/ui/StatCard";
import Icon from "../../components/ui/Icon";
import { normalizeAnalytics } from "../../lib/analytics";
import { describeError } from "../../lib/errorMessages";

const VERIFICATION_COLORS = {
    PENDING: "amber",
    APPROVED: "green",
    REJECTED: "red"
};

function BusinessDashboard() {
    const { user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = useCallback(() => {
        setLoading(true);
        setError("");

        Promise.all([fetchProfile(), fetchAnalytics()])
            .then(([p, a]) => {
                setProfile(p?.data ?? null);
                setAnalytics(normalizeAnalytics(a?.data));
            })
            .catch((err) => {
                const e = describeError(err, {
                    fallback: "Unable to load your dashboard."
                });

                setError(e.title || "Unable to load your dashboard.");
            })
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => { load(); }, [load]);

    if (loading) {
        return <DashboardSkeleton />;
    }

    const verificationStatus = profile?.verification_status || "PENDING";
    const verificationGuidance = !profile
        ? {
              icon: "building",
              title: "Complete your profile",
              description:
                  "Add your business details so customers can find and contact you."
          }
        : {
                APPROVED: {
                    icon: "checkBadge",
                    title: "Business verified",
                    description:
                        "Your business is approved. Keep products, adverts and promotions current."
                },
                REJECTED: {
                    icon: "alert",
                    title: "Verification needs attention",
                    description:
                        "Update your business profile and resubmit it for review."
                },
                PENDING: {
                    icon: "clock",
                    title: "Verification in review",
                    description:
                        "Keep your profile and listings ready while review is completed."
                }
            }[verificationStatus] || {
                icon: "clock",
                title: "Verification in review",
                description:
                    "Keep your profile and listings ready while review is completed."
            };

    return (
        <div>
            {error && (
                <Card className="mb-5 border-rose-200 p-4 sm:mb-6">
                    <p className="text-sm text-rose-700">{error}</p>
                    <Button
                        variant="outline"
                        size="sm"
                        className="mt-3"
                        onClick={load}
                    >
                        Try again
                    </Button>
                </Card>
            )}

            <section className="qf-rise overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-stretch lg:justify-between">
                    <div className="max-w-2xl">
                        <p className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                            <Icon name="calendar" className="h-3.5 w-3.5" />
                            {new Date().toLocaleDateString("en-GB", {
                                weekday: "long",
                                day: "numeric",
                                month: "long"
                            })}
                        </p>
                        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                            Welcome back, {user?.first_name}
                        </h1>
                        <p className="mt-2 max-w-xl text-sm leading-7 text-slate-600">
                            {profile
                                ? `${profile.name} · manage your business profile, promotions, advertisements and products.`
                                : "Manage your business profile, promotions, advertisements and products."}
                        </p>

                        {profile && (
                            <div className="mt-5 flex flex-wrap items-center gap-2.5">
                                <Badge
                                    color={
                                        VERIFICATION_COLORS[
                                            profile.verification_status
                                        ] || "gray"
                                    }
                                >
                                    {(
                                        profile.verification_status || "pending"
                                    )
                                        .toLowerCase()
                                        .replace("_", " ")}
                                </Badge>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                                    <Icon
                                        name="location"
                                        className="h-3.5 w-3.5 text-slate-400"
                                    />
                                    {profile.location || "No location set"}
                                </span>
                                <Button
                                    as={Link}
                                    to="/business/profile"
                                    size="sm"
                                    variant="secondary"
                                >
                                    Edit profile
                                </Button>
                            </div>
                        )}
                    </div>

                    <div className="w-full max-w-xs shrink-0">
                        <div className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-5 text-white shadow-lg shadow-slate-900/10">
                            <span
                                className="pointer-events-none absolute -bottom-8 -right-6 text-white opacity-[0.07]"
                                aria-hidden="true"
                            >
                                <Icon
                                    name={verificationGuidance.icon}
                                    className="h-32 w-32"
                                />
                            </span>
                            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-indigo-200 ring-1 ring-white/20">
                                <Icon
                                    name={verificationGuidance.icon}
                                    className="h-5 w-5"
                                />
                            </span>
                            <p className="relative mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-200">
                                Verification
                            </p>
                            <p className="relative mt-2 text-sm font-semibold text-white">
                                {verificationGuidance.title}
                            </p>
                            <p className="relative mt-1 text-sm leading-6 text-slate-300">
                                {verificationGuidance.description}
                            </p>
                            <Link
                                to="/business/profile"
                                className="relative mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-indigo-300 transition-colors hover:text-white"
                            >
                                Open business profile
                                <Icon name="arrowRight" className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {analytics && (
                <section className="mt-7 sm:mt-8">
                    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                Workspace overview
                            </h2>
                            <p className="text-sm text-slate-500">
                                Live totals across your listings
                            </p>
                        </div>
                        <Button
                            as={Link}
                            to="/business/analytics"
                            variant="outline"
                            size="sm"
                        >
                            View analytics
                        </Button>
                    </div>

                    <div className="qf-stagger grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                        <Link to="/business/products" style={{ "--qf-i": 0 }}>
                            <StatCard
                                icon="layers"
                                label="Products"
                                value={analytics.products.total}
                                tone="indigo"
                                hint={`${analytics.products.active} active`}
                                className="h-full"
                            />
                        </Link>
                        <Link
                            to="/business/advertisements"
                            style={{ "--qf-i": 1 }}
                        >
                            <StatCard
                                icon="megaphone"
                                label="Advertisements"
                                value={analytics.advertisements.total}
                                tone="violet"
                                hint={`${analytics.advertisements.active} active`}
                                className="h-full"
                            />
                        </Link>
                        <Link to="/business/promotions" style={{ "--qf-i": 2 }}>
                            <StatCard
                                icon="star"
                                label="Promotions"
                                value={analytics.promotions.total}
                                tone="indigo"
                                hint={`${analytics.promotions.active} active`}
                                className="h-full"
                            />
                        </Link>
                        <Link to="/business/analytics" style={{ "--qf-i": 3 }}>
                            <StatCard
                                icon="users"
                                label="Linked providers"
                                value={analytics.linkedProviders}
                                tone="violet"
                                hint="Connected to your business"
                                className="h-full"
                            />
                        </Link>
                    </div>
                </section>
            )}
        </div>
    );
}

export default BusinessDashboard;
