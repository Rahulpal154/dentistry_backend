const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;
const ADULT_AGE = 18;
const NAME_REGEX = /^[A-Za-z\s]+$/;
const MINOR_ALLOWED_RELATIONSHIP_NAMES = ['Parent', 'Guardian', 'Other'];

// patients under 18 (based on dob) may omit phone_number and must provide guardian details instead
const isMinor = (dob) => {
    const dobMs = Number(dob);
    if (!dobMs) return true;
    return (Date.now() - dobMs) / MS_PER_YEAR < ADULT_AGE;
};

// expects a country-code-prefixed number, e.g. +919876543210; India (+91) must be exactly 10 digits
const isValidPhoneNumber = (phone) => {
    if (!phone) return true;
    const match = /^\+(\d{1,3})(\d+)$/.exec(phone);
    if (!match) return false;
    const [, countryCode, number] = match;
    if (countryCode === '91') {
        return /^\d{10}$/.test(number);
    }
    return /^\d{6,14}$/.test(number);
};

module.exports = { MS_PER_YEAR, ADULT_AGE, NAME_REGEX, MINOR_ALLOWED_RELATIONSHIP_NAMES, isMinor, isValidPhoneNumber };
