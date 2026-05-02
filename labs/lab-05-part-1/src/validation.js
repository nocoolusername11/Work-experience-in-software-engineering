const Ajv = require("ajv");
const addFormats = require("ajv-formats");

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

const eventSchema = {
  type: "object",
  required: [
    "title",
    "description",
    "venue",
    "startsAt",
    "endsAt",
    "category",
    "totalTickets",
    "price",
  ],
  additionalProperties: false,
  properties: {
    title: { type: "string", minLength: 3 },
    description: { type: "string", minLength: 3 },
    venue: {
      type: "object",
      required: ["address", "city"],
      additionalProperties: false,
      properties: {
        address: { type: "string", minLength: 3 },
        city: { type: "string", minLength: 2 },
      },
    },
    startsAt: { type: "string", format: "date-time" },
    endsAt: { type: "string", format: "date-time" },
    category: { type: "string", enum: ["concert", "conference", "meetup", "sport"] },
    totalTickets: { type: "integer", minimum: 1 },
    price: { type: "number", minimum: 0 },
  },
};

const validateEvent = ajv.compile(eventSchema);

function formatValidationErrors(errors) {
  return (errors || []).map((err) => `${err.instancePath || "body"} ${err.message}`).join("; ");
}

module.exports = {
  validateEvent,
  formatValidationErrors,
};
