const crypto = require("crypto");

const REGISTRATION_STATUS = Object.freeze({
    PENDING: "PENDING",
    CONFIRMED: "CONFIRMED"
});

const MAX_REGISTRATION_ATTEMPTS = 5;

const safeEqual = (a, b) => {
    if (typeof a !== "string" || typeof b !== "string") {
        return false;
    }

    const left = Buffer.from(a);
    const right = Buffer.from(b);

    return left.length === right.length
        && crypto.timingSafeEqual(left, right);
};

const isTruthyFlag = (value) =>
    value === true || value === 1 || value === "1";

const isFalseFlag = (value) =>
    value === false || value === 0 || value === "0";

const canIssueSession = (user) =>
    Boolean(user)
    && isTruthyFlag(user.email_verified)
    && !isFalseFlag(user.is_active);

const registrationDecision = (row, submittedPinHash, now = Date.now()) => {
    if (!row) {
        return { code: "NOT_FOUND", attempts: 0, remove: false };
    }

    const attempts = Number(row.otp_attempts) || 0;

    if (row.status !== REGISTRATION_STATUS.PENDING) {
        return { code: "NOT_PENDING", attempts, remove: false };
    }

    const expiresAt = new Date(row.otp_expires).getTime();

    if (!Number.isFinite(expiresAt) || expiresAt <= now) {
        return { code: "EXPIRED", attempts, remove: true };
    }

    if (safeEqual(row.otp_hash, submittedPinHash)) {
        return { code: "CONFIRM", attempts, remove: false };
    }

    const nextAttempts = attempts + 1;

    if (nextAttempts >= MAX_REGISTRATION_ATTEMPTS) {
        return { code: "LOCKED", attempts: nextAttempts, remove: true };
    }

    return { code: "REJECTED", attempts: nextAttempts, remove: false };
};

module.exports = {
    REGISTRATION_STATUS,
    MAX_REGISTRATION_ATTEMPTS,
    safeEqual,
    canIssueSession,
    registrationDecision
};
