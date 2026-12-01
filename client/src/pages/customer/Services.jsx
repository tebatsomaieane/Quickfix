import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { fetchCategories, fetchServices } from "../../services/catalogueService";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import Icon from "../../components/ui/Icon";
import {
    getCategoryIcon,
    getCategoryTheme,
    getServiceIcon
} from "../../lib/visuals";

function Services() {
    const navigate = useNavigate();
    const { categoryId } = useParams();
    const [searchParams] = useSearchParams();

    const [categories, setCategories] = useState([]);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    const activeCategoryId = categoryId
        ? Number(categoryId)
        : searchParams.get("category_id")
            ? Number(searchParams.get("category_id"))
            : null;

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setLoading(true);
            setError("");

            try {
                const [categoriesData, servicesData] = await Promise.all([
                    fetchCategories(),
                    fetchServices({
                        categoryId: activeCategoryId,
                        search: search || undefined
                    })
                ]);

                if (!cancelled) {
                    setCategories(categoriesData.data);
                    setServices(servicesData.data);
                }
            } catch {
                if (!cancelled) {
                    setError(
                        "Unable to load services. Please try again later."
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
    }, [activeCategoryId, search]);

    const activeCategory = categories.find(
        (category) => category.id === activeCategoryId
    );
    const activeTheme = getCategoryTheme(activeCategory || { name: "" });

    return (
        <div>
            <section className="qf-rise overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                    <div className="max-w-2xl">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-600">
                            Service catalogue
                        </p>
                        <div className="mt-4 flex items-start gap-4">
                            <span
                                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${activeTheme.iconClass}`}
                            >
                                <Icon
                                    name={
                                        activeCategory
                                            ? getCategoryIcon(activeCategory)
                                            : "grid"
                                    }
                                    className="h-6 w-6"
                                />
                            </span>
                            <div>
                                <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                                    {activeCategory
                                        ? activeCategory.name
                                        : "Services"}
                                </h1>
                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    {activeCategory?.description ||
                                        "Choose a service to see providers available for the work."}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="w-full max-w-xs">
                        <div className="relative">
                            <Icon
                                name="search"
                                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                            />
                            <Input
                                type="search"
                                placeholder="Search services"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                aria-label="Search services"
                                className="pl-9 pr-9"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch("")}
                                    aria-label="Clear search"
                                    className="qf-tap-sm absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                                >
                                    <Icon name="x" className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="relative mt-6 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">
                    <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                        <Icon name="layers" className="h-3.5 w-3.5 text-indigo-600" />
                        {loading
                            ? "Loading catalogue"
                            : `${services.length} ${
                                  services.length === 1 ? "service" : "services"
                              } available`}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                        <Icon name="grid" className="h-3.5 w-3.5 text-emerald-600" />
                        {categories.length} categories
                    </span>
                    {activeCategory && (
                        <button
                            type="button"
                            onClick={() => navigate("/customer/services")}
                            className="qf-tap-sm inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                        >
                            <Icon name="x" className="h-3.5 w-3.5" />
                            Clear category
                        </button>
                    )}
                </div>
            </section>

            <div className="mt-7 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                <Icon name="filter" className="h-3.5 w-3.5" />
                Filter by category
            </div>

            <div className="qf-snap-x qf-rail-fade-x mt-3 flex gap-2.5 overflow-x-auto pb-2">
                <button
                    type="button"
                    onClick={() => navigate("/customer/services")}
                    aria-pressed={!activeCategoryId}
                    className={[
                        "qf-snap-item qf-tap-sm inline-flex shrink-0 items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm font-medium transition",
                        !activeCategoryId
                            ? "border-slate-300 bg-slate-50 text-slate-900 shadow-sm ring-1 ring-slate-900/5"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                    ].join(" ")}
                >
                    <span
                        className={[
                            "flex h-7 w-7 items-center justify-center rounded-lg",
                            !activeCategoryId
                                ? "bg-white text-indigo-700 ring-1 ring-slate-200"
                                : "bg-slate-100 text-slate-500"
                        ].join(" ")}
                    >
                        <Icon name="grid" className="h-4 w-4" />
                    </span>
                    All services
                </button>

                {categories.map((category) => {
                    const theme = getCategoryTheme(category);
                    const active = activeCategoryId === category.id;

                    return (
                        <button
                            key={category.id}
                            type="button"
                            onClick={() =>
                                navigate(`/customer/services/${category.id}`)
                            }
                            aria-pressed={active}
                            className={[
                                "qf-snap-item qf-tap-sm inline-flex shrink-0 items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm font-medium transition",
                                active
                                    ? "border-slate-300 bg-slate-50 text-slate-900 shadow-sm ring-1 ring-slate-900/5"
                                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                            ].join(" ")}
                        >
                            <span
                                className={[
                                    "flex h-7 w-7 items-center justify-center rounded-lg",
                                    active
                                        ? theme.iconClass
                                        : "bg-slate-100 text-slate-500"
                                ].join(" ")}
                            >
                                <Icon
                                    name={getCategoryIcon(category)}
                                    className="h-4 w-4"
                                />
                            </span>
                            {category.name}
                        </button>
                    );
                })}
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Spinner />
                </div>
            ) : error ? (
                <EmptyState title="Unable to load services" description={error} />
            ) : services.length === 0 ? (
                <EmptyState
                    title="No services found"
                    description="Try another search or select a different category."
                />
            ) : (
                <>
                    <div className="mb-5 mt-7 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-slate-600">
                            <strong className="font-semibold text-slate-900">
                                {services.length}
                            </strong>{" "}
                            {services.length === 1 ? "service" : "services"}{" "}
                            available
                            {activeCategory ? ` in ${activeCategory.name}` : ""}
                        </p>
                        <span className="hidden items-center gap-1.5 text-xs font-medium text-slate-400 sm:inline-flex">
                            <Icon name="shield" className="h-4 w-4 text-emerald-600" />
                            Provider profiles include history and reviews
                        </span>
                    </div>

                    <div className="qf-stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {services.map((service, index) => {
                            const theme = getCategoryTheme({
                                name: service.category_name
                            });

                            return (
                                <button
                                    key={service.id}
                                    type="button"
                                    style={{ "--qf-i": index % 8 }}
                                    onClick={() =>
                                        navigate(
                                            `/customer/providers?service_id=${service.id}`
                                        )
                                    }
                                    aria-label={`View providers for ${service.name}`}
                                    className="group text-left"
                                >
                                    <Card
                                        hover
                                        className="relative flex h-full flex-col overflow-hidden p-6 transition hover:border-indigo-200"
                                    >
                                        <span
                                            className={`absolute inset-x-0 top-0 h-0.5 ${theme.barClass}`}
                                            aria-hidden="true"
                                        />

                                        <div className="flex items-start justify-between gap-3">
                                            <span
                                                className={`flex h-12 w-12 items-center justify-center rounded-xl ring-1 transition-transform duration-300 group-hover:scale-105 ${theme.iconClass}`}
                                            >
                                                <Icon
                                                    name={getServiceIcon(service)}
                                                    className="h-5 w-5"
                                                />
                                            </span>
                                            <span className="text-[11px] font-semibold tabular-nums tracking-[0.16em] text-slate-300">
                                                {String(index + 1).padStart(2, "0")}
                                            </span>
                                        </div>

                                        <h3 className="mt-7 font-semibold tracking-tight text-slate-900">
                                            {service.name}
                                        </h3>
                                        {service.description && (
                                            <p className="mt-2 flex-1 text-sm leading-6 text-slate-600 line-clamp-2">
                                                {service.description}
                                            </p>
                                        )}

                                        <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                            <span
                                                className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${theme.iconClass}`}
                                            >
                                                {service.category_name ||
                                                    "General service"}
                                            </span>
                                            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700">
                                                View providers
                                                <Icon
                                                    name="arrowRight"
                                                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                                                />
                                            </span>
                                        </div>
                                    </Card>
                                </button>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}

export default Services;
