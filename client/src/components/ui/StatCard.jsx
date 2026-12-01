import Icon from "./Icon";
import AnimatedValue from "../motion/AnimatedValue";

const TONES = {
    indigo: {
        tile: "bg-slate-50 text-indigo-700 ring-slate-200",
        bar: "bg-indigo-500",
        watermark: "text-indigo-500"
    },
    violet: {
        tile: "bg-slate-50 text-violet-700 ring-slate-200",
        bar: "bg-violet-500",
        watermark: "text-violet-500"
    },
    emerald: {
        tile: "bg-slate-50 text-emerald-700 ring-slate-200",
        bar: "bg-emerald-500",
        watermark: "text-emerald-500"
    },
    amber: {
        tile: "bg-slate-50 text-amber-700 ring-slate-200",
        bar: "bg-amber-500",
        watermark: "text-amber-500"
    },
    rose: {
        tile: "bg-slate-50 text-rose-700 ring-slate-200",
        bar: "bg-rose-500",
        watermark: "text-rose-500"
    },
    sky: {
        tile: "bg-slate-50 text-sky-700 ring-slate-200",
        bar: "bg-sky-500",
        watermark: "text-sky-500"
    },
    slate: {
        tile: "bg-slate-100 text-slate-700 ring-slate-200",
        bar: "bg-slate-500",
        watermark: "text-slate-500"
    }
};

function StatCard({
    icon,
    label,
    value,
    tone = "indigo",
    hint,
    className = "",
    style
}) {
    const toneStyles = TONES[tone] || TONES.indigo;

    return (
        <div
            style={style}
            className={[
                "qf-lift group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm sm:p-5",
                className
            ].join(" ")}
        >
            <span
                className={`absolute inset-x-0 top-0 h-0.5 ${toneStyles.bar}`}
                aria-hidden="true"
            />
            <span
                className={`pointer-events-none absolute -bottom-4 -right-3 opacity-[0.055] ${toneStyles.watermark}`}
                aria-hidden="true"
            >
                <Icon name={icon} className="h-24 w-24" />
            </span>

            <div className="relative flex items-center gap-2.5 sm:gap-3">
                <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12 ${toneStyles.tile}`}
                >
                    <Icon name={icon} className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
                </span>
                <div className="min-w-0">
                    <p className="truncate text-[12px] font-semibold leading-tight text-slate-500 sm:text-sm">
                        {label}
                    </p>
                    <p className="truncate text-lg font-semibold leading-tight tracking-tight text-slate-900 sm:text-2xl">
                        <AnimatedValue value={value} duration={1300} />
                    </p>
                </div>
            </div>
            {hint && (
                <p className="relative mt-2 truncate text-[11px] text-slate-400 sm:text-xs">
                    {hint}
                </p>
            )}
        </div>
    );
}

export default StatCard;
