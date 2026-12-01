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
                    className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.045] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors duration-300 hover:border-indigo-300/30 hover:bg-white/[0.08]"
                >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-indigo-400/10 text-indigo-300">
                        <Icon name={service.icon} className="h-3.5 w-3.5" />
                    </span>
                    {service.name}
                    <span className="h-1 w-1 rounded-full bg-emerald-400/70" aria-hidden="true" />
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
        <section className="relative overflow-hidden border-y border-white/10 bg-slate-950">
            <div className="qf-dots pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
            <div
                className="pointer-events-none absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-slate-950 to-transparent"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none absolute inset-y-0 right-0 w-40 bg-gradient-to-l from-slate-950 to-transparent"
                aria-hidden="true"
            />

            <div className="relative mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:gap-10 lg:px-8">
                <div className="flex shrink-0 items-center gap-3">
                    <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-emerald-300">
                        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/10" aria-hidden="true" />
                        <Icon name="bolt" className="relative h-4 w-4" />
                    </span>
                    <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                            Available services
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-slate-300">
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
