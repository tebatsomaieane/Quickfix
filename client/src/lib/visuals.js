const slugify = (value) =>
    String(value || "")
        .toLowerCase()
        .replace(/&/g, " and ")
        .replace(/[^a-z0-9 ]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

const CATEGORY_ICONS = {
    "home services": "home",
    "home and garden": "home",
    automotive: "car",
    technology: "monitor",
    "beauty and personal care": "scissors",
    cleaning: "broom",
    construction: "hardHat",
    repairs: "wrench",
    "professional services": "briefcase",
    "gardening and landscaping": "leaf",
    "food and catering": "utensils",
    events: "calendar",
    "health and wellness": "heart",
    education: "file",
    transport: "truck"
};

const SERVICE_ICONS = {
    plumbing: "pipe",
    cleaning: "broom",
    gardening: "leaf",
    landscaping: "leaf",
    electrical: "bolt",
    "electrical installation": "bolt",
    "electrical repairs": "bolt",
    welding: "bolt",
    painting: "paintRoller",
    carpentry: "hammer",
    "furniture assembly": "hammer",
    masonry: "hardHat",
    roofing: "hardHat",
    tiling: "hardHat",
    "appliance repair": "plug",
    "appliance installation": "plug",
    "car repair": "car",
    "car wash": "droplets",
    towing: "truck",
    delivery: "truck",
    "auto electrical": "bolt",
    "computer repair": "monitor",
    networking: "network",
    "software installation": "code",
    "it support": "headset",
    "tv mounting": "monitor",
    hairdressing: "scissors",
    barbering: "scissors",
    makeup: "brush",
    "nail services": "brush",
    catering: "utensils",
    photography: "image",
    security: "shield",
    pest: "shield",
    "pest control": "shield"
};

const DEFAULT_CATEGORY_THEME = {
    iconClass: "bg-indigo-50 text-indigo-700 ring-indigo-100",
    textClass: "text-indigo-700",
    barClass: "bg-indigo-500",
    surfaceClass: "from-indigo-50/80 via-white to-white"
};

const CATEGORY_THEMES = {
    "home services": {
        iconClass: "bg-teal-50 text-teal-700 ring-teal-100",
        textClass: "text-teal-700",
        barClass: "bg-teal-500",
        surfaceClass: "from-teal-50/80 via-white to-white"
    },
    "home and garden": {
        iconClass: "bg-teal-50 text-teal-700 ring-teal-100",
        textClass: "text-teal-700",
        barClass: "bg-teal-500",
        surfaceClass: "from-teal-50/80 via-white to-white"
    },
    automotive: {
        iconClass: "bg-sky-50 text-sky-700 ring-sky-100",
        textClass: "text-sky-700",
        barClass: "bg-sky-500",
        surfaceClass: "from-sky-50/80 via-white to-white"
    },
    technology: {
        iconClass: "bg-indigo-50 text-indigo-700 ring-indigo-100",
        textClass: "text-indigo-700",
        barClass: "bg-indigo-500",
        surfaceClass: "from-indigo-50/80 via-white to-white"
    },
    "beauty and personal care": {
        iconClass: "bg-rose-50 text-rose-700 ring-rose-100",
        textClass: "text-rose-700",
        barClass: "bg-rose-500",
        surfaceClass: "from-rose-50/80 via-white to-white"
    },
    cleaning: {
        iconClass: "bg-emerald-50 text-emerald-700 ring-emerald-100",
        textClass: "text-emerald-700",
        barClass: "bg-emerald-500",
        surfaceClass: "from-emerald-50/80 via-white to-white"
    },
    construction: {
        iconClass: "bg-amber-50 text-amber-700 ring-amber-100",
        textClass: "text-amber-700",
        barClass: "bg-amber-500",
        surfaceClass: "from-amber-50/80 via-white to-white"
    },
    repairs: {
        iconClass: "bg-violet-50 text-violet-700 ring-violet-100",
        textClass: "text-violet-700",
        barClass: "bg-violet-500",
        surfaceClass: "from-violet-50/80 via-white to-white"
    },
    "professional services": {
        iconClass: "bg-slate-100 text-slate-700 ring-slate-200",
        textClass: "text-slate-700",
        barClass: "bg-slate-500",
        surfaceClass: "from-slate-100/80 via-white to-white"
    },
    "gardening and landscaping": {
        iconClass: "bg-lime-50 text-lime-700 ring-lime-100",
        textClass: "text-lime-700",
        barClass: "bg-lime-500",
        surfaceClass: "from-lime-50/80 via-white to-white"
    },
    "food and catering": {
        iconClass: "bg-orange-50 text-orange-700 ring-orange-100",
        textClass: "text-orange-700",
        barClass: "bg-orange-500",
        surfaceClass: "from-orange-50/80 via-white to-white"
    },
    events: {
        iconClass: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-100",
        textClass: "text-fuchsia-700",
        barClass: "bg-fuchsia-500",
        surfaceClass: "from-fuchsia-50/80 via-white to-white"
    },
    "health and wellness": {
        iconClass: "bg-cyan-50 text-cyan-700 ring-cyan-100",
        textClass: "text-cyan-700",
        barClass: "bg-cyan-500",
        surfaceClass: "from-cyan-50/80 via-white to-white"
    },
    education: {
        iconClass: "bg-blue-50 text-blue-700 ring-blue-100",
        textClass: "text-blue-700",
        barClass: "bg-blue-500",
        surfaceClass: "from-blue-50/80 via-white to-white"
    },
    transport: {
        iconClass: "bg-zinc-100 text-zinc-700 ring-zinc-200",
        textClass: "text-zinc-700",
        barClass: "bg-zinc-500",
        surfaceClass: "from-zinc-100/80 via-white to-white"
    }
};

export const getCategoryIcon = (category) =>
    CATEGORY_ICONS[slugify(category?.name)] || "grid";

export const getCategoryTheme = (category) =>
    CATEGORY_THEMES[slugify(category?.name)] || DEFAULT_CATEGORY_THEME;

export const getServiceIcon = (service) =>
    SERVICE_ICONS[slugify(service?.name)] || "wrench";

export const getProductImage = (product) => product?.image || null;

export const getBusinessImage = (business) =>
    business?.cover_image || business?.logo || null;

export const getProviderPortrait = (provider) =>
    provider?.profile_image || null;

export const getProviderCover = (provider) =>
    provider?.cover_image || null;
