const STATUSES = ["Requested", "Accepted", "On the way", "In Progress", "Completed", "Cancelled"];

// Which status can follow which
const TRANSITIONS = {
  Requested: ["Accepted", "Cancelled"],
  Accepted: ["On the way", "Cancelled"],
  "On the way": ["In Progress"],
  "In Progress": ["Completed"],
  Completed: [],
  Cancelled: [],
};

// Who may move a booking INTO a status
const ACTORS = {
  Accepted: ["provider"],
  "On the way": ["provider"],
  "In Progress": ["provider"],
  Completed: ["provider"],
  Cancelled: ["customer", "provider", "admin"],
};

const norm = (s) => String(s || "").trim().toLowerCase();

module.exports = { STATUSES, TRANSITIONS, ACTORS, norm };
