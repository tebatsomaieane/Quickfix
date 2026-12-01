import Icon from "../ui/Icon";
import { getServiceIcon } from "../../lib/visuals";

const normalizeService = (service, index) => {
    if (typeof service === "string") {
        return {
            id: `${service}-${index}`,
            name: service,
            icon: getServiceIcon({ name: service })
        };
    }

    return {
        id: service?.id ?? `${service?.name || "service"}-${index}`,
        name: service?.name || "",
        icon: service?.icon || getServiceIcon(service)
    };
};

function TickerCopy({ services, hidden = false }) {
    return (
        <div
            className="flex shrink-0 items-center gap-3 pr-3"
            aria-hidden={hidden ? "true" : undefined}
        >
            {services.map((service) => (
                <span
                    key={service.id}
                    className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors duration-300 hover:border-indigo-200 hover:text-indigo-700"
                >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-50 text-indigo-600 ring-1 ring-slate-200">
                        <Icon name={service.icon} className="h-3.5 w-3.5" />
                    </span>
                    {service.name}
                    <span
                        className="h-1 w-1 rounded-full bg-slate-300"
                        aria-hidden="true"
                    />
                </span>
            ))}
        </div>
    );
}

function ServiceTicker({ services = [] }) {
    const normalized = services
        .map(normalizeService)
        .filter((service) => service.name);

    if (normalized.length === 0) {
        return null;
    }

    const duration = Math.max(34, normalized.length * 5.5);

    return (
        <section className="relative overflow-hidden border-y border-slate-200 bg-slate-50/70">
            <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:gap-10 lg:px-8">
                <div className="flex shrink-0 items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-indigo-600 shadow-sm">
                        <Icon name="bolt" className="h-4 w-4" />
                    </span>
                    <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                            Available services
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-slate-900">
                            Live in the QuickFix catalogue
                        </p>
                    </div>
                </div>

                <div
                    className="qf-marquee qf-marquee-mask min-w-0 flex-1 overflow-hidden"
                    aria-label="Available services"
                >
                    <div
                        className="qf-marquee-track"
                        style={{ "--qf-marquee-duration": `${duration}s` }}
                    >
                        <TickerCopy services={normalized} />
                        <TickerCopy services={normalized} hidden />
                    </div>
                </div>
            </div>
        </section>
    );
}

export default ServiceTicker;
