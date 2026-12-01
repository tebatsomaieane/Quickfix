import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import Spinner from "../../components/ui/Spinner";
import MediaRail from "../../components/ui/MediaRail";
import Reveal from "../../components/motion/Reveal";
import AnimatedValue from "../../components/motion/AnimatedValue";
import ServiceTicker from "../../components/motion/ServiceTicker";
import { fetchCategories, fetchMarketOverview } from "../../services/catalogueService";
import {
    getCategoryIcon,
    getCategoryTheme,
    getServiceIcon
} from "../../lib/visuals";

const HERO_IMAGE_URL =
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Maletsunyanefalls.JPG/1920px-Maletsunyanefalls.JPG";

const HERO_IMAGE_SRC_SET =
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Maletsunyanefalls.JPG/960px-Maletsunyanefalls.JPG 960w, https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Maletsunyanefalls.JPG/1920px-Maletsunyanefalls.JPG 1920w";

const DISTRICTS = [
    "Maseru",
    "Berea",
    "Leribe",
    "Mafeteng",
    "Butha-Buthe",
    "Mohale's Hoek",
    "Quthing",
    "Qacha's Nek",
    "Thaba-Tseka",
    "Mokhotlong"
];

const OFFERING_TONES = {
    indigo: {
        icon: "bg-indigo-50 text-indigo-700 ring-indigo-100",
        line: "from-indigo-500 via-violet-500 to-indigo-500",
        link: "text-indigo-700"
    },
    emerald: {
        icon: "bg-emerald-50 text-emerald-700 ring-emerald-100",
        line: "from-emerald-500 via-teal-500 to-emerald-500",
        link: "text-emerald-700"
    },
    amber: {
        icon: "bg-amber-50 text-amber-700 ring-amber-100",
        line: "from-amber-500 via-orange-500 to-amber-500",
        link: "text-amber-700"
    }
};

const STEP_TONES = [
    "bg-indigo-50 text-indigo-700 ring-indigo-100",
    "bg-emerald-50 text-emerald-700 ring-emerald-100",
    "bg-amber-50 text-amber-700 ring-amber-100"
];

const FEATURE_TONES = [
    "bg-amber-50 text-amber-700 ring-amber-100",
    "bg-emerald-50 text-emerald-700 ring-emerald-100",
    "bg-indigo-50 text-indigo-700 ring-indigo-100"
];

const OFFERINGS = [
    {
        icon: "file",
        tone: "indigo",
        kicker: "Customer request",
        to: "/customer/requests/new",
        title: "Request a service",
        description:
            "Describe the work, set a budget and receive offers from providers who can do it."
    },
    {
        icon: "shield",
        tone: "emerald",
        kicker: "Verified network",
        to: "/customer/providers",
        title: "Find a provider",
        description:
            "Compare verified professionals by trade, location, history and customer reviews."
    },
    {
        icon: "building",
        tone: "amber",
        kicker: "Local commerce",
        to: "/customer/products",
        title: "Browse local stores",
        description:
            "See what shops and cafes advertise, then contact them directly about a product."
    }
];

const CUSTOMER_STEPS = [
    {
        icon: "user",
        title: "Create your account",
        description:
            "Register as a customer, tell us where you are and open your dashboard."
    },
    {
        icon: "file",
        title: "Post a request",
        description:
            "Give providers the details they need to send an accurate offer."
    },
    {
        icon: "checkBadge",
        title: "Hire and review",
        description:
            "Choose an offer, track the job and leave a review once the work is done."
    }
];

const STORE_FEATURES = [
    {
        icon: "inbox",
        title: "List products",
        description:
            "Publish what your store or cafe sells and keep the catalogue current."
    },
    {
        icon: "location",
        title: "Be found locally",
        description:
            "Customers browse listings by category and district, then contact you directly."
    },
    {
        icon: "chart",
        title: "Manage offers",
        description:
            "Keep adverts, promotions and product details in one business workspace."
    }
];

function SectionEyebrow({ children, className = "" }) {
    return (
        <p
            className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${className}`}
        >
            {children}
        </p>
    );
}

function CategoryCard({ category, index = 0, wide = false }) {
    const theme = getCategoryTheme(category);
    const serviceCount = category.services?.length || 0;

    return (
        <Link
            to={`/customer/services/${category.id}`}
            className={[
                "qf-lift group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm",
                wide ? "w-[16rem] shrink-0" : "h-full"
            ].join(" ")}
        >
            <span
                className={`absolute inset-x-0 top-0 h-0.5 ${theme.barClass}`}
                aria-hidden="true"
            />

            <div className="flex items-start justify-between gap-3">
                <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${theme.iconClass}`}
                >
                    <Icon
                        name={getCategoryIcon(category)}
                        className="h-5 w-5"
                    />
                </span>
                <span className="text-[11px] font-semibold tabular-nums tracking-[0.16em] text-slate-300">
                    {String(index + 1).padStart(2, "0")}
                </span>
            </div>

            <h3 className="mt-6 text-base font-semibold tracking-tight text-slate-900">
                {category.name}
            </h3>

            {category.description && (
                <p className="mt-2 flex-1 text-sm leading-6 text-slate-500 line-clamp-2">
                    {category.description}
                </p>
            )}

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <span className="text-xs font-medium text-slate-400">
                    {serviceCount}{" "}
                    {serviceCount === 1 ? "service" : "services"}
                </span>
                <span
                    className={`inline-flex items-center gap-1.5 text-sm font-semibold ${theme.textClass}`}
                >
                    Explore
                    <Icon
                        name="arrowRight"
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    />
                </span>
            </div>
        </Link>
    );
}

function OfferingCard({ offering, wide = false }) {
    const tone = OFFERING_TONES[offering.tone] || OFFERING_TONES.indigo;

    return (
        <Link
            to={offering.to}
            className={[
                "qf-lift group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm",
                wide ? "w-[18rem] shrink-0" : "h-full"
            ].join(" ")}
        >
            <span
                className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${tone.line}`}
                aria-hidden="true"
            />

            <div className="flex items-start justify-between gap-3">
                <span
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ring-1 ${tone.icon}`}
                >
                    <Icon name={offering.icon} className="h-6 w-6" />
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                    {offering.kicker}
                </span>
            </div>

            <h3 className="mt-7 text-lg font-semibold tracking-tight text-slate-900">
                {offering.title}
            </h3>
            <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                {offering.description}
            </p>

            <span
                className={`mt-7 inline-flex items-center gap-1.5 text-sm font-semibold ${tone.link}`}
            >
                Continue
                <Icon
                    name="arrowRight"
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                />
            </span>
        </Link>
    );
}

function StepCard({ step, index, wide = false }) {
    return (
        <article
            className={[
                "relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm",
                wide ? "w-[18rem] shrink-0" : "h-full"
            ].join(" ")}
        >
            <div className="flex items-start justify-between gap-3">
                <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${STEP_TONES[index % STEP_TONES.length]}`}
                >
                    <Icon name={step.icon} className="h-5 w-5" />
                </span>
                <span className="text-3xl font-semibold tracking-tighter text-slate-100">
                    {String(index + 1).padStart(2, "0")}
                </span>
            </div>

            <h3 className="mt-7 text-base font-semibold tracking-tight text-slate-900">
                {step.title}
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
                {step.description}
            </p>
        </article>
    );
}

function Home() {
    const [categories, setCategories] = useState([]);
    const [overview, setOverview] = useState(null);

    useEffect(() => {
        let cancelled = false;

        fetchCategories({ withServices: true })
            .then((data) => {
                if (!cancelled) {
                    setCategories(Array.isArray(data?.data) ? data.data : []);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setCategories([]);
                }
            });

        fetchMarketOverview()
            .then((data) => {
                if (!cancelled) {
                    setOverview(
                        data?.data && typeof data.data === "object"
                            ? data.data
                            : null
                    );
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setOverview(null);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const tickerServices = useMemo(() => {
        const seen = new Map();

        categories.forEach((category) => {
            (category.services || []).forEach((service) => {
                if (service?.name && !seen.has(service.name)) {
                    seen.set(service.name, {
                        id: service.id ?? service.name,
                        name: service.name,
                        icon: getServiceIcon(service)
                    });
                }
            });
        });

        return Array.from(seen.values()).slice(0, 16);
    }, [categories]);

    const stats = overview
        ? [
              {
                  value: String(Number(overview.verifiedProviders) || 0),
                  label: "Verified providers"
              },
              {
                  value: String(Number(overview.completedJobs) || 0),
                  label: "Jobs completed"
              },
              ...(overview.avgRating !== null &&
              overview.avgRating !== undefined
                  ? [
                        {
                            value: Number(overview.avgRating).toFixed(1),
                            label: "Average rating"
                        }
                    ]
                  : []),
              {
                  value: String(Number(overview.categories) || 0),
                  label: "Categories"
              }
          ]
        : [];

    return (
        <div className="overflow-hidden bg-white">
            <section className="relative isolate overflow-hidden bg-slate-950">
                <img
                    src={HERO_IMAGE_URL}
                    srcSet={HERO_IMAGE_SRC_SET}
                    sizes="100vw"
                    alt="Maletsunyane Falls near Semonkong, Lesotho"
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
                />
                <div className="absolute inset-0 bg-slate-950/65" />
                <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,6,23,0.97)_0%,rgba(2,6,23,0.88)_48%,rgba(2,6,23,0.55)_100%)]" />
                <div className="qf-grid-lines pointer-events-none absolute inset-0 opacity-[0.22]" aria-hidden="true" />
                <div
                    className="pointer-events-none absolute -left-24 top-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl"
                    aria-hidden="true"
                />

                <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
                    <div className="grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(20rem,0.65fr)] lg:items-end">
                        <div className="max-w-3xl">
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-100">
                                <span className="relative flex h-2 w-2">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                                </span>
                                Lesotho service marketplace
                            </span>

                            <h1 className="mt-7 text-balance text-4xl font-semibold tracking-[-0.03em] text-white sm:text-5xl lg:text-[4.1rem] lg:leading-[1.02]">
                                Local expertise, verified before you hire.
                            </h1>
                            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                                QuickFix connects households and businesses with
                                verified local providers. Request work, compare
                                offers, and follow every job from a single
                                account.
                            </p>

                            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                                <Button
                                    size="lg"
                                    as={Link}
                                    to="/register"
                                    className="w-full sm:w-auto"
                                >
                                    Create an account
                                    <Icon name="arrowRight" className="h-4 w-4" />
                                </Button>
                                <Button
                                    size="lg"
                                    as={Link}
                                    to="/login"
                                    variant="outline"
                                    className="w-full border-white/25 bg-white/5 text-white hover:border-white/40 hover:bg-white/10 sm:w-auto"
                                >
                                    Browse the marketplace
                                </Button>
                            </div>

                            <div className="mt-10 max-w-2xl border-t border-white/10 pt-5">
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                                        Across
                                    </span>
                                    {DISTRICTS.map((district) => (
                                        <span
                                            key={district}
                                            className="inline-flex items-center gap-2 text-sm font-medium text-slate-300"
                                        >
                                            <span className="h-1 w-1 rounded-full bg-indigo-400/70" />
                                            {district}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {stats.length > 0 && (
                            <Reveal delay={120} y={20}>
                                <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-2xl shadow-black/20 backdrop-blur-xl">
                                    <div
                                        className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
                                        aria-hidden="true"
                                    />

                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                                Marketplace pulse
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-white">
                                                Live platform activity
                                            </p>
                                        </div>
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-emerald-300">
                                            <Icon name="trendUp" className="h-4 w-4" />
                                        </span>
                                    </div>

                                    <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10">
                                        {stats.map((stat) => (
                                            <div
                                                key={stat.label}
                                                className="bg-slate-950/70 px-4 py-5"
                                            >
                                                <dt className="text-2xl font-semibold tracking-tight text-white">
                                                    <AnimatedValue
                                                        value={stat.value}
                                                        duration={1200}
                                                    />
                                                </dt>
                                                <dd className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                                                    {stat.label}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>

                                    <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-400">
                                        <Icon
                                            name="shield"
                                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                                        />
                                        Every provider, review and completed job
                                        belongs to one verified marketplace.
                                    </div>
                                </div>
                            </Reveal>
                        )}
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
                    <div className="max-w-2xl">
                        <SectionEyebrow className="text-indigo-600">
                            One platform, three ways in
                        </SectionEyebrow>
                        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                            Start with the work in front of you.
                        </h2>
                    </div>
                    <p className="max-w-sm text-sm leading-7 text-slate-500">
                        Request help, compare local expertise or browse what
                        nearby stores are advertising.
                    </p>
                </div>

                <div className="mt-10 lg:hidden">
                    <MediaRail
                        label="What you can do on QuickFix"
                        auto={false}
                        showProgress={false}
                    >
                        {OFFERINGS.map((offering) => (
                            <OfferingCard
                                key={offering.title}
                                offering={offering}
                                wide
                            />
                        ))}
                    </MediaRail>
                </div>

                <div className="mt-6 hidden gap-5 lg:grid lg:grid-cols-3">
                    {OFFERINGS.map((offering, index) => (
                        <Reveal key={offering.title} delay={index * 90} y={20}>
                            <OfferingCard offering={offering} />
                        </Reveal>
                    ))}
                </div>
            </section>

            <ServiceTicker services={tickerServices} />

            <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
                    <div className="max-w-2xl">
                        <SectionEyebrow className="text-indigo-600">
                            Browse the catalogue
                        </SectionEyebrow>
                        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                            Service categories
                        </h2>
                        <p className="mt-3 text-sm leading-7 text-slate-600">
                            Explore the trades and professions available on
                            QuickFix. The full catalogue opens in your account.
                        </p>
                    </div>
                    <Button as={Link} to="/login" variant="outline">
                        Browse the marketplace
                        <Icon name="arrowRight" className="h-4 w-4" />
                    </Button>
                </div>

                {categories.length === 0 ? (
                    <div className="mt-12 flex justify-center">
                        <Spinner />
                    </div>
                ) : (
                    <>
                        <div className="mt-10 lg:hidden">
                            <MediaRail label="Service categories" auto={false}>
                                {categories.map((category, index) => (
                                    <CategoryCard
                                        key={category.id}
                                        category={category}
                                        index={index}
                                        wide
                                    />
                                ))}
                            </MediaRail>
                        </div>

                        <div className="mt-10 hidden grid-cols-1 gap-5 sm:grid-cols-2 lg:grid lg:grid-cols-4">
                            {categories.map((category, index) => (
                                <Reveal
                                    key={category.id}
                                    delay={(index % 4) * 75}
                                    y={20}
                                >
                                    <CategoryCard
                                        category={category}
                                        index={index}
                                    />
                                </Reveal>
                            ))}
                        </div>
                    </>
                )}
            </section>

            <section
                id="how-it-works"
                className="border-y border-slate-200/70 bg-slate-50 py-16 lg:py-20"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="max-w-2xl">
                        <SectionEyebrow className="text-indigo-600">
                            For customers
                        </SectionEyebrow>
                        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                            From request to reviewed in three steps.
                        </h2>
                        <p className="mt-3 text-sm leading-7 text-slate-600">
                            A clear workflow keeps the request, the offers and
                            the finished job in the same place.
                        </p>
                    </div>

                    <div className="mt-10 lg:hidden">
                        <MediaRail label="How it works" auto={false}>
                            {CUSTOMER_STEPS.map((step, index) => (
                                <StepCard
                                    key={step.title}
                                    step={step}
                                    index={index}
                                    wide
                                />
                            ))}
                        </MediaRail>
                    </div>

                    <div className="mt-10 hidden gap-5 lg:grid lg:grid-cols-3">
                        {CUSTOMER_STEPS.map((step, index) => (
                            <Reveal
                                key={step.title}
                                delay={index * 90}
                                y={20}
                            >
                                <StepCard step={step} index={index} />
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            <section
                id="for-businesses"
                className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
            >
                <div className="relative overflow-hidden rounded-[2rem] border border-[#e7ddcd] bg-[#f8f4ec] p-7 shadow-sm sm:p-10 lg:p-12">
                    <div
                        className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-amber-200/50 blur-3xl"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-emerald-200/35 blur-3xl"
                        aria-hidden="true"
                    />

                    <div className="relative grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-center">
                        <div>
                            <SectionEyebrow className="text-amber-700">
                                For stores and cafes
                            </SectionEyebrow>
                            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                                Put your catalogue in front of local customers.
                            </h2>
                            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600">
                                Create a business profile, advertise the
                                products you sell and manage promotions from the
                                same place you manage your QuickFix account.
                            </p>
                            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                <Button
                                    as={Link}
                                    to="/register"
                                    className="w-full sm:w-auto"
                                >
                                    Register your business
                                </Button>
                                <Button
                                    as={Link}
                                    to="/login"
                                    variant="outline"
                                    className="w-full border-[#d9cdb9] bg-white/60 text-slate-800 hover:border-[#c7b79e] hover:bg-white sm:w-auto"
                                >
                                    Sign in as a business
                                </Button>
                            </div>
                        </div>

                        <div className="grid gap-3">
                            {STORE_FEATURES.map((feature, index) => (
                                <div
                                    key={feature.title}
                                    className="group flex gap-4 rounded-2xl border border-white/80 bg-white/70 p-5 shadow-sm shadow-amber-900/[0.04] backdrop-blur"
                                >
                                    <span
                                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${FEATURE_TONES[index % FEATURE_TONES.length]}`}
                                    >
                                        <Icon
                                            name={feature.icon}
                                            className="h-5 w-5"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <h3 className="text-sm font-semibold text-slate-950">
                                            {feature.title}
                                        </h3>
                                        <p className="mt-1.5 text-sm leading-6 text-slate-600">
                                            {feature.description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-[2rem] border border-slate-800 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 px-6 py-14 text-center shadow-2xl shadow-slate-900/20 sm:px-12">
                    <div
                        className="qf-dots pointer-events-none absolute inset-0 opacity-20"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute left-1/2 top-0 h-72 w-96 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl"
                        aria-hidden="true"
                    />

                    <div className="relative">
                        <SectionEyebrow className="text-indigo-300">
                            Ready when you are
                        </SectionEyebrow>
                        <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                            Turn a local request into a completed job.
                        </h2>
                        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-400">
                            Create your account, verify your email and start with
                            the work in front of you.
                        </p>
                        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                            <Button
                                size="lg"
                                as={Link}
                                to="/register"
                                className="w-full sm:w-auto"
                            >
                                Create an account
                                <Icon
                                    name="arrowRight"
                                    className="h-4 w-4"
                                />
                            </Button>
                            <Button
                                size="lg"
                                as={Link}
                                to="/login"
                                variant="outline"
                                className="w-full border-white/20 bg-white/5 text-white hover:border-white/35 hover:bg-white/10 sm:w-auto"
                            >
                                Sign in
                            </Button>
                        </div>
                        <p className="mt-5 text-xs text-slate-500">
                            No account exists until your email is confirmed.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Home;
