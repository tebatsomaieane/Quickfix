const slugify = (value) =>
    String(value || "")
        .toLowerCase()
        .replace(/&/g, " and ")
        .replace(/[^a-z0-9 ]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

const CATEGORY_ICONS = {
    "home services": "home",
    automotive: "car",
    technology: "monitor",
    "beauty and personal care": "scissors",
    cleaning: "broom",
    construction: "tools",
    repairs: "wrench",
    "professional services": "briefcase"
};

const SERVICE_ICONS = {
    plumbing: "wrench",
    cleaning: "broom",
    gardening: "layers",
    electrical: "bolt",
    painting: "tools",
    carpentry: "tools",
    "appliance repair": "wrench",
    "car repair": "car",
    "car wash": "car",
    towing: "car",
    "auto electrical": "bolt",
    "computer repair": "monitor",
    networking: "monitor",
    "software installation": "monitor",
    "it support": "monitor",
    hairdressing: "scissors",
    barbering: "scissors",
    makeup: "sparkles",
    "nail services": "sparkles"
};

export const getCategoryIcon = (category) =>
    CATEGORY_ICONS[slugify(category?.name)] || "grid";

export const getServiceIcon = (service) =>
    SERVICE_ICONS[slugify(service?.name)] || "wrench";

export const getProductImage = (product) => product?.image || null;

export const getBusinessImage = (business) =>
    business?.cover_image || business?.logo || null;

export const getProviderPortrait = (provider) =>
    provider?.profile_image || null;

export const getProviderCover = (provider) =>
    provider?.cover_image || null;
