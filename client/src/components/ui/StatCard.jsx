import Icon from "./Icon";
import AnimatedValue from "../motion/AnimatedValue";

const TONES = {
    indigo: "bg-indigo-50 text-indigo-600",
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
    sky: "bg-sky-50 text-sky-600",
    slate: "bg-slate-100 text-slate-600"
};

function StatCard({ icon, label, value, tone = "indigo", hint, className = "" }) {
    const toneStyles = TONES[tone] || TONES.indigo;

    return (
        <div
            className={[
                "qf-lift group relative rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm sm:p-5",
                className
            ].join(" ")}
        >
            <div className="flex items-center gap-2.5 sm:gap-3">
                <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${toneStyles}`}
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
                <p className="mt-2 truncate text-[11px] text-slate-400 sm:text-xs">
                    {hint}
                </p>
            )}
        </div>
    );
}

export default StatCard;
