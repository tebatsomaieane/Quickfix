function ServiceTicker({ services = [] }) {
    if (services.length === 0) {
        return null;
    }

    return (
        <section className="border-y border-slate-200 bg-white">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-3 px-4 py-5 sm:px-6 lg:px-8">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                    Available services
                </span>
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                    {services.map((service) => (
                        <span
                            key={service}
                            className="text-sm font-medium text-slate-600"
                        >
                            {service}
                        </span>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default ServiceTicker;
