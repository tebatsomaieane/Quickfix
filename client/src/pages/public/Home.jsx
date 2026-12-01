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
import { getCategoryIcon } from "../../lib/visuals";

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

const OFFERINGS = [
    {
        icon: "file",
        to: "/customer/requests/new",
        title: "Request a service",
        description:
            "Describe the work, set a budget and receive offers from providers who can do it."
    },
    {
        icon: "users",
        to: "/customer/providers",
        title: "Find a provider",
        description:
            "Compare verified professionals by trade, location, history and customer reviews."
    },
    {
        icon: "inbox",
        to: "/customer/products",
        title: "Browse local stores",
        description:
            "See what shops and cafés advertise, then contact them directly about a product."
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
            "Publish what your store or café sells and keep the catalogue current."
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

function CategoryCard({ category, wide = false }) {
    return (
        <Link
            to={`/customer/services/${category.id}`}
            className={[
                "qf-lift group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-indigo-200 hover:shadow-md",
                wide ? "w-[16rem] shrink-0" : "h-full"
            ].join(" ")}
        >
            <div className="flex items-start justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-indigo-600">
                    <Icon
                        name={getCategoryIcon(category)}
                        className="h-5 w-5"
                    />
                </span>
                {category.services?.length > 0 && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                        {category.services.length} services
                    </span>
                )}
            </div>
            <h3 className="mt-7 text-base font-semibold text-slate-900">
                {category.name}
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500 line-clamp-2">
                {category.description}
            </p>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
                View services
                <Icon
                    name="arrowRight"
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                />
            </span>
        </Link>
    );
}

function OfferingCard({ offering, wide = false }) {
    return (
        <Link
            to={offering.to}
            className={[
                "qf-lift group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm hover:border-indigo-200 hover:shadow-md",
                wide ? "w-[18rem] shrink-0" : "h-full"
            ].join(" ")}
        >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-indigo-600">
                <Icon name={offering.icon} className="h-6 w-6" />
            </span>
            <h2 className="mt-8 text-lg font-semibold text-slate-900">
                {offering.title}
            </h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                {offering.description}
            </p>
            <span className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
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
                "rounded-2xl border border-slate-200 bg-white p-7 shadow-sm",
                wide ? "w-[18rem] shrink-0" : "h-full"
            ].join(" ")}
        >
            <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-indigo-600">
                    <Icon name={step.icon} className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold tabular-nums text-slate-400">
                    {String(index + 1).padStart(2, "0")}
                </span>
            </div>
            <h3 className="mt-8 text-base font-semibold text-slate-900">
                {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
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

    const serviceNames = useMemo(() => {
        const names = new Set();

        categories.forEach((category) => {
            (category.services || []).forEach((service) => {
                if (service?.name) {
                    names.add(service.name);
                }
            });
        });

        return Array.from(names).slice(0, 14);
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
                    className="absolute inset-0 h-full w-full object-cover object-center opacity-60"
                />
                <div className="absolute inset-0 bg-slate-950/70" />
                <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,6,23,0.96)_0%,rgba(2,6,23,0.84)_52%,rgba(2,6,23,0.55)_100%)]" />

                <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
                    <div className="max-w-3xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-100">
                            <Icon
                                name="location"
                                className="h-3.5 w-3.5"
                            />
                            Lesotho service marketplace
                        </span>

                        <h1 className="mt-7 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                            Local providers for work that matters.
                        </h1>
                        <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                            QuickFix connects households and businesses with
                            verified providers across Lesotho. Request a service,
                            compare offers and keep every job in one place.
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
                                Sign in
                            </Button>
                        </div>
                    </div>

                    {stats.length > 0 && (
                        <dl className="mt-14 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-4">
                            {stats.map((stat) => (
                                <div
                                    key={stat.label}
                                    className="bg-slate-950/50 px-5 py-5"
                                >
                                    <dt className="text-2xl font-semibold tracking-tight text-white">
                                        <AnimatedValue
                                            value={stat.value}
                                            duration={1200}
                                        />
                                    </dt>
                                    <dd className="mt-1 text-xs uppercase tracking-wide text-slate-400">
                                        {stat.label}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    )}

                    <div className="mt-10 flex max-w-4xl flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-6">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                            Serving
                        </span>
                        {DISTRICTS.map((district) => (
                            <span
                                key={district}
                                className="text-sm font-medium text-slate-300"
                            >
                                {district}
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                <div className="max-w-2xl">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-600">
                        How QuickFix works
                    </p>
                    <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                        One clear path from request to completion.
                    </h2>
                </div>

                <div className="mt-10">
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

            <ServiceTicker services={serviceNames} />

            <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
                    <div className="max-w-xl">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-600">
                            Marketplace
                        </p>
                        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                            Service categories
                        </h2>
                        <p className="mt-3 text-sm leading-7 text-slate-600">
                            Browse the trades and professions available on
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
                                {categories.map((category) => (
                                    <CategoryCard
                                        key={category.id}
                                        category={category}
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
                                    <CategoryCard category={category} />
                                </Reveal>
                            ))}
                        </div>
                    </>
                )}
            </section>

            <section id="how-it-works" className="bg-slate-50 py-16 lg:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="max-w-xl">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-600">
                            For customers
                        </p>
                        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                            How it works
                        </h2>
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
                <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
                    <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-600">
                                For stores and cafés
                            </p>
                            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                                Put your catalogue in front of local customers.
                            </h2>
                            <p className="mt-4 text-sm leading-7 text-slate-600">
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
                                    className="w-full sm:w-auto"
                                >
                                    Sign in as a business
                                </Button>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                            {STORE_FEATURES.map((feature) => (
                                <div
                                    key={feature.title}
                                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                                >
                                    <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600">
                                        <Icon
                                            name={feature.icon}
                                            className="h-5 w-5"
                                        />
                                    </span>
                                    <h3 className="mt-4 text-sm font-semibold text-slate-900">
                                        {feature.title}
                                    </h3>
                                    <p className="mt-1.5 text-sm leading-6 text-slate-600">
                                        {feature.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
                <div className="rounded-3xl border border-slate-200 bg-slate-900 px-6 py-14 text-center sm:px-12">
                    <h2 className="text-3xl font-semibold tracking-tight text-white">
                        Ready to get started?
                    </h2>
                    <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-300">
                        Create your QuickFix account to request a service,
                        browse providers and manage every job in one place.
                    </p>
                    <div className="mt-8 flex justify-center">
                        <Button
                            size="lg"
                            as={Link}
                            to="/register"
                            className="w-full sm:w-auto"
                        >
                            Create an account
                            <Icon name="arrowRight" className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Home;
