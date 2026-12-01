import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { fetchMyRequests } from "../../services/requestService";
import {
    fetchCategories,
    fetchMarketSummary,
    fetchActivePromotions,
    fetchActiveAdvertisements
} from "../../services/catalogueService";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import DashboardSkeleton from "../../components/ui/DashboardSkeleton";
import StatCard from "../../components/ui/StatCard";
import EmptyState from "../../components/ui/EmptyState";
import Icon from "../../components/ui/Icon";
import MediaRail from "../../components/ui/MediaRail";
import SmartImage from "../../components/ui/SmartImage";
import {
    formatCurrency,
    formatDate,
    statusColor,
    statusLabel
} from "../../lib/format";
import {
    getCategoryIcon,
    getCategoryTheme,
    getBusinessImage
} from "../../lib/visuals";

function StoreCard({ ad, wide = false }) {
    return (
        <Link
            to="/customer/products"
            className={`group block ${wide ? "w-[15rem] shrink-0" : "h-full"}`}
        >
            <Card
                hover
                className="h-full overflow-hidden p-0"
            >
                <div className="relative h-32">
                    <SmartImage
                        src={getBusinessImage(ad)}
                        alt={ad.title}
                        seed={ad.title}
                        icon="building"
                        className="qf-img-zoom h-full w-full object-cover"
                    />
                    {ad.business_verified === "APPROVED" && (
                        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-bold text-indigo-700 shadow">
                            <Icon
                                name="checkBadge"
                                className="h-3.5 w-3.5"
                            />
                            Verified
                        </span>
                    )}
                </div>
                <div className="p-4">
                    <h4 className="font-semibold text-slate-900 line-clamp-1">
                        {ad.title}
                    </h4>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                        {ad.business_name}
                        {ad.business_location
                            ? ` · ${ad.business_location}`
                            : ""}
                    </p>
                </div>
            </Card>
        </Link>
    );
}

function PromotionCard({ promo, wide = false }) {
    return (
        <Card
            className={`flex flex-col p-4 ${wide ? "w-[15rem] shrink-0" : "h-full"}`}
        >
            <div className="flex items-start justify-between gap-2">
                <h4 className="font-semibold text-slate-900">
                    {promo.title}
                </h4>
                <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-0.5 text-sm font-extrabold text-indigo-700 ring-1 ring-indigo-100">
                    {promo.discount}%
                </span>
            </div>
            {promo.description && (
                <p className="mt-1 flex-1 text-sm text-slate-600 line-clamp-2">
                    {promo.description}
                </p>
            )}
            <p className="mt-2 text-xs text-slate-500">
                {promo.business_name}
                {promo.business_location
                    ? ` · ${promo.business_location}`
                    : ""}
                {" · "}ends {formatDate(promo.end_date)}
            </p>
        </Card>
    );
}

function CustomerDashboard() {
    const { user } = useAuth();
    const [requests, setRequests] = useState([]);
    const [summary, setSummary] = useState(null);
    const [categories, setCategories] = useState([]);
    const [promotions, setPromotions] = useState([]);
    const [advertisements, setAdvertisements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function load() {
            try {
                const [
                    requestsData,
                    summaryData,
                    categoriesData,
                    promotionsData,
                    adsData
                ] = await Promise.all([
                    fetchMyRequests(),
                    fetchMarketSummary(),
                    fetchCategories(),
                    fetchActivePromotions().catch(() => ({ data: [] })),
                    fetchActiveAdvertisements().catch(() => ({ data: [] }))
                ]);

                if (!cancelled) {
                    setRequests(requestsData.data);
                    setSummary(summaryData.data);
                    setCategories(categoriesData.data);
                    setPromotions(promotionsData.data);
                    setAdvertisements(adsData.data);
                }
            } catch {
                if (!cancelled) {
                    setError(
                        "Unable to load your dashboard. Please try again."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        load();

        return () => {
            cancelled = true;
        };
    }, []);

    const openRequests = requests.filter(
        (request) =>
            request.status === "OPEN" ||
            request.status === "OFFERS_RECEIVED"
    );

    const activeJobs = requests.filter(
        (request) =>
            request.status === "PROVIDER_SELECTED" ||
            request.status === "IN_PROGRESS"
    );

    const completed = requests.filter(
        (request) => request.status === "COMPLETED"
    );

    const recentRequests = requests.slice(0, 5);

    const nextStep =
        openRequests.length > 0
            ? {
                  icon: "inbox",
                  title: "Review your open requests",
                  description:
                      "Compare offers and choose a provider when you are ready.",
                  to: "/customer/requests",
                  cta: "View requests"
              }
            : activeJobs.length > 0
              ? {
                    icon: "briefcase",
                    title: "Track your active job",
                    description:
                        "Keep messages, offers and job details in one place.",
                    to: "/customer/jobs",
                    cta: "Open jobs"
                }
              : {
                    icon: "plus",
                    title: "Start with a request",
                    description:
                        "Describe the work and receive offers from local providers.",
                    to: "/customer/requests/new",
                    cta: "Post a request"
                };

    if (loading) {
        return <DashboardSkeleton />;
    }

    if (error) {
        return (
            <EmptyState
                title="Could not load dashboard"
                description={error}
            />
        );
    }

    return (
        <div>
            <section className="qf-rise relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-col gap-7 lg:flex-row lg:items-stretch lg:justify-between">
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
                            Post a request and review offers from verified local
                            providers, or browse the service catalogue.
                        </p>
                        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                            <Button
                                as={Link}
                                to="/customer/requests/new"
                                className="w-full sm:w-auto"
                            >
                                <Icon name="plus" className="h-4 w-4" />
                                Post a request
                            </Button>
                            <Button
                                as={Link}
                                to="/customer/services"
                                variant="outline"
                                className="w-full sm:w-auto"
                            >
                                Browse services
                            </Button>
                        </div>
                    </div>

                    <div className="w-full max-w-xs shrink-0">
                        <div className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-5 text-white shadow-lg shadow-slate-900/10">
                            <span
                                className="pointer-events-none absolute -bottom-8 -right-6 text-white opacity-[0.07]"
                                aria-hidden="true"
                            >
                                <Icon name={nextStep.icon} className="h-32 w-32" />
                            </span>
                            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-indigo-200 ring-1 ring-white/20">
                                <Icon name={nextStep.icon} className="h-5 w-5" />
                            </span>
                            <p className="relative mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-200">
                                Next step
                            </p>
                            <p className="relative mt-2 text-sm font-semibold text-white">
                                {nextStep.title}
                            </p>
                            <p className="relative mt-1 text-sm leading-6 text-slate-300">
                                {nextStep.description}
                            </p>
                            <Link
                                to={nextStep.to}
                                className="relative mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-indigo-300 transition-colors hover:text-white"
                            >
                                {nextStep.cta}
                                <Icon name="arrowRight" className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Personal stats */}
            <div className="qf-stagger mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4 lg:grid-cols-4">
                <StatCard
                    icon="file"
                    label="Total requests"
                    value={requests.length}
                    tone="indigo"
                    hint="All time"
                    style={{ "--qf-i": 0 }}
                />
                <StatCard
                    icon="inbox"
                    label="Open requests"
                    value={openRequests.length}
                    tone="violet"
                    hint="Awaiting offers"
                    style={{ "--qf-i": 1 }}
                />
                <StatCard
                    icon="briefcase"
                    label="Active jobs"
                    value={activeJobs.length}
                    tone="emerald"
                    hint="In progress"
                    style={{ "--qf-i": 2 }}
                />
                <StatCard
                    icon="checkCircle"
                    label="Completed"
                    value={completed.length}
                    tone="sky"
                    hint="Jobs done"
                    style={{ "--qf-i": 3 }}
                />
            </div>

            {/* Marketplace overview */}
            <section className="mt-7 sm:mt-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                        <h2 className="text-lg font-bold text-slate-900">
                            Marketplace overview
                        </h2>
                        <p className="text-sm text-slate-500">
                            What's live on QuickFix right now
                        </p>
                    </div>
                    {/* Scrolls rather than squashing on narrow phones */}
                    <div className="qf-scroll-x -mx-3.5 flex w-full gap-2 overflow-x-auto px-3.5 pb-1 sm:mx-0 sm:w-auto sm:px-0 sm:pb-0">
                        <Button
                            as={Link}
                            to="/customer/services"
                            variant="outline"
                            size="sm"
                            className="shrink-0"
                        >
                            Services
                        </Button>
                        <Button
                            as={Link}
                            to="/customer/products"
                            variant="outline"
                            size="sm"
                            className="shrink-0"
                        >
                            Products
                        </Button>
                        <Button
                            as={Link}
                            to="/customer/providers"
                            variant="outline"
                            size="sm"
                            className="shrink-0"
                        >
                            Providers
                        </Button>
                    </div>
                </div>

                {summary && (
                    <div className="qf-stagger mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                        <StatCard
                            icon="wrench"
                            label="Services advertised"
                            value={summary.services}
                            tone="indigo"
                            style={{ "--qf-i": 0 }}
                        />
                        <StatCard
                            icon="inbox"
                            label="Products advertised"
                            value={summary.products}
                            tone="amber"
                            style={{ "--qf-i": 1 }}
                        />
                        <StatCard
                            icon="users"
                            label="Registered providers"
                            value={summary.providers}
                            tone="emerald"
                            style={{ "--qf-i": 2 }}
                        />
                        <StatCard
                            icon="building"
                            label="Stores & cafes"
                            value={summary.businesses}
                            tone="violet"
                            style={{ "--qf-i": 3 }}
                        />
                    </div>
                )}
            </section>

            {/* Category tiles */}
            {categories.length > 0 && (
                <section className="mt-7 sm:mt-8">
                    <h2 className="mb-3 text-lg font-semibold tracking-tight text-slate-900">
                        Browse by category
                    </h2>

                    <div className="lg:hidden">
                        <MediaRail label="Service categories" auto={false}>
                            {categories.map((category) => {
                                const theme = getCategoryTheme(category);

                                return (
                                    <Link
                                        key={category.id}
                                        to={`/customer/services/${category.id}`}
                                        className="qf-lift group flex h-32 w-[11rem] shrink-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-300 sm:w-44"
                                    >
                                        <span
                                            className={`flex h-9 w-9 items-center justify-center rounded-lg ring-1 transition-transform duration-300 group-hover:scale-105 ${theme.iconClass}`}
                                        >
                                            <Icon
                                                name={getCategoryIcon(category)}
                                                className="h-4 w-4"
                                            />
                                        </span>
                                        <div className="mt-auto">
                                            <p className="text-sm font-semibold text-slate-900 line-clamp-1">
                                                {category.name}
                                            </p>
                                            {category.description && (
                                                <p className="mt-1 text-xs leading-5 text-slate-500 line-clamp-1">
                                                    {category.description}
                                                </p>
                                            )}
                                        </div>
                                    </Link>
                                );
                            })}
                        </MediaRail>
                    </div>

                    <div className="qf-stagger hidden grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid">
                        {categories.map((category, index) => {
                            const theme = getCategoryTheme(category);

                            return (
                                <Link
                                    key={category.id}
                                    to={`/customer/services/${category.id}`}
                                    style={{ "--qf-i": index % 8 }}
                                    className="qf-lift group relative flex h-32 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-slate-300"
                                >
                                    <span
                                        className={`absolute inset-x-0 top-0 h-0.5 ${theme.barClass}`}
                                        aria-hidden="true"
                                    />
                                    <Icon
                                        name="arrowRight"
                                        className={`absolute right-5 top-5 h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 ${theme.textClass}`}
                                    />
                                    <span
                                        className={`flex h-9 w-9 items-center justify-center rounded-lg ring-1 transition-transform duration-300 group-hover:scale-105 ${theme.iconClass}`}
                                    >
                                        <Icon
                                            name={getCategoryIcon(category)}
                                            className="h-4 w-4"
                                        />
                                    </span>
                                    <div className="mt-auto">
                                        <p className="text-sm font-semibold text-slate-900">
                                            {category.name}
                                        </p>
                                        {category.description && (
                                            <p className="mt-1 text-xs leading-5 text-slate-500 line-clamp-2">
                                                {category.description}
                                            </p>
                                        )}
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Featured stores & promotions */}
            {(promotions.length > 0 || advertisements.length > 0) && (
                <section className="mt-8">
                    {advertisements.length > 0 && (
                        <div className="mb-6">
                            <h3 className="mb-3 text-lg font-bold text-slate-900">
                                Featured stores & cafes
                            </h3>

                            <div className="lg:hidden">
                                <MediaRail
                                    label="Featured stores and cafes"
                                    speed={26}
                                    railClassName="qf-rail-fade"
                                >
                                    {advertisements.map((ad) => (
                                        <StoreCard
                                            key={ad.id}
                                            ad={ad}
                                            wide
                                        />
                                    ))}
                                </MediaRail>
                            </div>

                            <div className="hidden gap-4 sm:grid-cols-2 lg:grid lg:grid-cols-3">
                                {advertisements.map((ad) => (
                                    <StoreCard key={ad.id} ad={ad} />
                                ))}
                            </div>
                        </div>
                    )}

                    {promotions.length > 0 && (
                        <div>
                            <h3 className="mb-3 text-lg font-bold text-slate-900">
                                Current promotions
                            </h3>

                            <div className="lg:hidden">
                                <MediaRail
                                    label="Current promotions"
                                    speed={26}
                                    railClassName="qf-rail-fade"
                                >
                                    {promotions.map((promo) => (
                                        <PromotionCard
                                            key={promo.id}
                                            promo={promo}
                                            wide
                                        />
                                    ))}
                                </MediaRail>
                            </div>

                            <div className="hidden gap-4 sm:grid-cols-2 lg:grid lg:grid-cols-3">
                                {promotions.map((promo) => (
                                    <PromotionCard
                                        key={promo.id}
                                        promo={promo}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            )}

            {/* Recent requests */}
            <section className="mt-8">
                {requests.length === 0 ? (
                    <Card className="p-8">
                        <EmptyState
                            title="No requests yet"
                            description="Post your first service request and receive offers from registered providers."
                            action={
                                <Button as={Link} to="/customer/requests/new">
                                    Create a request
                                </Button>
                            }
                        />
                    </Card>
                ) : (
                    <div>
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Recent requests
                                </h2>
                                <p className="text-sm text-slate-500">
                                    Track the progress of everything you've posted
                                </p>
                            </div>
                            <Link
                                to="/customer/requests"
                                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                            >
                                View all
                            </Link>
                        </div>

                        <div className="mt-4 space-y-3">
                            {recentRequests.map((request) => (
                                <Link
                                    key={request.id}
                                    to={`/customer/requests/${request.id}`}
                                    className="qf-press-dim block rounded-2xl"
                                >
                                    <Card
                                        pressable
                                        className="flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
                                    >
                                        <div className="min-w-0">
                                            <h3 className="font-semibold text-slate-900 line-clamp-1">
                                                {request.title}
                                            </h3>
                                            <p className="mt-0.5 text-sm text-slate-500">
                                                {request.service_name} ·{" "}
                                                {request.location}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3 text-sm">
                                            <span className="font-medium text-slate-700">
                                                {formatCurrency(request.budget_min)}
                                                {request.budget_max
                                                    ? ` - ${formatCurrency(request.budget_max)}`
                                                    : "+"}
                                            </span>
                                            <Badge color={statusColor(request.status)}>
                                                {statusLabel(request.status)}
                                            </Badge>
                                            <span className="text-slate-400">
                                                {formatDate(request.created_at)}
                                            </span>
                                        </div>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}

export default CustomerDashboard;