import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

function SmartImage({
    src,
    alt = "",
    className = "",
    icon = "grid",
    eager = false,
    fetchPriority,
    decoding,
    style
}) {
    const [failed, setFailed] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const imgRef = useRef(null);

    useEffect(() => {
        if (imgRef.current?.complete) {
            setLoaded(true);
        }
    }, []);

    if (!src || failed) {
        return (
            <span
                className={[
                    "flex items-center justify-center overflow-hidden bg-slate-100",
                    className
                ].join(" ")}
                style={style}
                aria-label={alt}
                role="img"
            >
                <span className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-400">
                    <Icon name={icon} className="h-7 w-7" />
                </span>
            </span>
        );
    }

    return (
        <img
            ref={imgRef}
            src={src}
            alt={alt}
            loading={eager ? "eager" : "lazy"}
            decoding={decoding || (eager ? "sync" : "async")}
            fetchPriority={fetchPriority}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            style={{
                opacity: loaded ? 1 : 0,
                background: loaded ? undefined : "#f1f5f9",
                transition: "opacity 180ms ease",
                ...style
            }}
            className={className}
        />
    );
}

export default SmartImage;
