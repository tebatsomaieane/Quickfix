import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { fetchCategories, fetchServices } from "../../services/catalogueService";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import Icon from "../../components/ui/Icon";
import { getCategoryIcon, getServiceIcon } from "../../lib/visuals";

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

    return (
        <div>
            <div className="flex flex-wrap items-end justify-between gap-5">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-600">
                        Catalogue
                    </p>
                    <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                        {activeCategory ? activeCategory.name : "Services"}
                    </h1>
                    <p className="mt-2 text-sm text-slate-600">
                        Choose a service to see providers available for the
                        work.
                    </p>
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
                            className="pl-9"
                        />
                    </div>
                </div>
            </div>

            <div className="qf-snap-x qf-rail-fade-x mt-8 flex gap-2.5 overflow-x-auto pb-2">
                <button
                    type="button"
                    onClick={() => navigate("/customer/services")}
                    className={[
                        "qf-snap-item qf-tap-sm inline-flex shrink-0 items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium transition",
                        !activeCategoryId
                            ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                            : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-700"
                    ].join(" ")}
                >
                    <Icon name="grid" className="h-4 w-4" />
                    All services
                </button>

                {categories.map((category) => (
                    <button
                        key={category.id}
                        type="button"
                        onClick={() =>
                            navigate(`/customer/services/${category.id}`)
                        }
                        className={[
                            "qf-snap-item qf-tap-sm inline-flex shrink-0 items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium transition",
                            activeCategoryId === category.id
                                ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                                : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-700"
                        ].join(" ")}
                    >
                        <Icon
                            name={getCategoryIcon(category)}
                            className="h-4 w-4"
                        />
                        {category.name}
                    </button>
                ))}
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
                    <p className="mb-5 mt-7 text-sm text-slate-600">
                        <strong className="font-semibold text-slate-900">
                            {services.length}
                        </strong>{" "}
                        {services.length === 1 ? "service" : "services"} available
                        {activeCategory ? ` in ${activeCategory.name}` : ""}
                    </p>

                    <div className="qf-stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {services.map((service, index) => (
                            <button
                                key={service.id}
                                type="button"
                                style={{ "--qf-i": index % 8 }}
                                onClick={() =>
                                    navigate(
                                        `/customer/providers?service_id=${service.id}`
                                    )
                                }
                                className="group text-left"
                            >
                                <Card
                                    hover
                                    className="flex h-full flex-col p-6 transition hover:border-indigo-200"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-indigo-600">
                                            <Icon
                                                name={getServiceIcon(service)}
                                                className="h-5 w-5"
                                            />
                                        </span>
                                        {service.category_name && (
                                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                                                {service.category_name}
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="mt-7 font-semibold text-slate-900">
                                        {service.name}
                                    </h3>
                                    {service.description && (
                                        <p className="mt-2 flex-1 text-sm leading-6 text-slate-600 line-clamp-2">
                                            {service.description}
                                        </p>
                                    )}
                                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
                                        Find providers
                                        <Icon
                                            name="arrowRight"
                                            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                                        />
                                    </span>
                                </Card>
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

export default Services;
