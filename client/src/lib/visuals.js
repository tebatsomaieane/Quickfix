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

const CATEGORY_THEME = {
    iconClass: "bg-slate-50 text-indigo-700 ring-slate-200",
    textClass: "text-indigo-700",
    barClass: "bg-indigo-500",
    surfaceClass: "bg-white"
};

export const getCategoryIcon = (category) =>
    CATEGORY_ICONS[slugify(category?.name)] || "grid";

export const getCategoryTheme = () => CATEGORY_THEME;

export const getServiceIcon = (service) =>
    SERVICE_ICONS[slugify(service?.name)] || "wrench";

export const getProductImage = (product) => product?.image || null;

export const getBusinessImage = (business) =>
    business?.cover_image || business?.logo || null;

export const getProviderPortrait = (provider) =>
    provider?.profile_image || null;

export const getProviderCover = (provider) =>
    provider?.cover_image || null;
