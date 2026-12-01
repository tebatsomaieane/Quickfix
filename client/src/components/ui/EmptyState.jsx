import Icon from "./Icon";

const TONES = {
    slate: "bg-slate-100 text-slate-500",
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    rose: "bg-rose-50 text-rose-600"
};

function EmptyState({
    title,
    description,
    action,
    icon = "inbox",
    tone = "slate"
}) {
    const palette = TONES[tone] || TONES.slate;

    return (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center sm:px-6 sm:py-16">
            <div
                className={`animate-bounce-in mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${palette}`}
            >
                <Icon name={icon} className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 sm:text-lg">
                {title}
            </h3>
            {description && (
                <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">
                    {description}
                </p>
            )}
            {action && (
                <div className="mt-5 flex justify-center">{action}</div>
            )}
        </div>
    );
}

export default EmptyState;
