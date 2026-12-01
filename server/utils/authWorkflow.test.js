const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto");
const {
    REGISTRATION_STATUS,
    MAX_REGISTRATION_ATTEMPTS,
    canIssueSession,
    registrationDecision
} = require("./authWorkflow");

const hashPin = (pin) =>
    crypto.createHash("sha256").update(pin).digest("hex");

const NOW = Date.parse("2026-11-30T12:00:00.000Z");

const pendingRegistration = (overrides = {}) => ({
    email: "customer@example.com",
    status: REGISTRATION_STATUS.PENDING,
    otp_hash: hashPin("123456"),
    otp_expires: new Date(NOW + 10 * 60 * 1000).toISOString(),
    otp_attempts: 0,
    ...overrides
});

const baseUser = {
    email_verified: 1,
    is_active: 1
};

test("a pending registration confirms only with its exact code", () => {
    const row = pendingRegistration();

    assert.deepEqual(
        registrationDecision(row, hashPin("123456"), NOW),
        { code: "CONFIRM", attempts: 0, remove: false }
    );

    assert.deepEqual(
        registrationDecision(row, hashPin("654321"), NOW),
        { code: "REJECTED", attempts: 1, remove: false }
    );
});

test("a confirmed registration cannot be accepted again", () => {
    const row = pendingRegistration({
        status: REGISTRATION_STATUS.CONFIRMED,
        otp_hash: null
    });

    assert.deepEqual(
        registrationDecision(row, hashPin("123456"), NOW),
        { code: "NOT_PENDING", attempts: 0, remove: false }
    );
});

test("an expired registration never confirms", () => {
    const row = pendingRegistration({
        otp_expires: new Date(NOW - 1000).toISOString()
    });

    assert.deepEqual(
        registrationDecision(row, hashPin("123456"), NOW),
        { code: "EXPIRED", attempts: 0, remove: true }
    );
});

test("wrong codes are counted and lock the registration", () => {
    let row = pendingRegistration();

    for (let attempt = 1; attempt < MAX_REGISTRATION_ATTEMPTS; attempt += 1) {
        const decision = registrationDecision(
            row,
            hashPin("000000"),
            NOW
        );

        assert.equal(decision.code, "REJECTED");
        assert.equal(decision.attempts, attempt);

        row = pendingRegistration({ otp_attempts: decision.attempts });
    }

    assert.deepEqual(
        registrationDecision(row, hashPin("000000"), NOW),
        {
            code: "LOCKED",
            attempts: MAX_REGISTRATION_ATTEMPTS,
            remove: true
        }
    );
});

test("sessions require a verified and active user", () => {
    assert.equal(canIssueSession(baseUser), true);
    assert.equal(canIssueSession({ ...baseUser, email_verified: true }), true);
    assert.equal(canIssueSession({ ...baseUser, email_verified: 0 }), false);
    assert.equal(canIssueSession({ ...baseUser, email_verified: undefined }), false);
    assert.equal(canIssueSession({ ...baseUser, is_active: false }), false);
    assert.equal(canIssueSession(null), false);
});
