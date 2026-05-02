const events = [];
const tickets = [];

let nextEventId = 1;
let nextTicketId = 1;

function createEvent(payload, organizerId) {
  const now = new Date().toISOString();

  const event = {
    id: nextEventId,
    organizerId,
    title: payload.title,
    description: payload.description,
    venue: payload.venue,
    startsAt: payload.startsAt,
    endsAt: payload.endsAt,
    category: payload.category,
    totalTickets: payload.totalTickets,
    availableTickets: payload.totalTickets,
    price: payload.price,
    createdAt: now,
    updatedAt: now,
  };

  nextEventId += 1;
  events.push(event);
  return event;
}

function getEventById(id) {
  return events.find((event) => event.id === Number(id));
}

function updateEvent(id, payload) {
  const event = getEventById(id);
  if (!event) {
    return null;
  }

  Object.assign(event, {
    title: payload.title,
    description: payload.description,
    venue: payload.venue,
    startsAt: payload.startsAt,
    endsAt: payload.endsAt,
    category: payload.category,
    totalTickets: payload.totalTickets,
    price: payload.price,
    availableTickets: Math.min(event.availableTickets, payload.totalTickets),
    updatedAt: new Date().toISOString(),
  });

  return event;
}

function deleteEvent(id) {
  const index = events.findIndex((event) => event.id === Number(id));
  if (index === -1) {
    return false;
  }

  events.splice(index, 1);
  return true;
}

function listEvents(filters = {}) {
  return events.filter((event) => {
    if (filters.category && event.category !== filters.category) {
      return false;
    }

    if (filters.date) {
      const eventDate = String(event.startsAt).slice(0, 10);
      if (eventDate !== filters.date) {
        return false;
      }
    }

    return true;
  });
}

function createTicket(eventId, userId) {
  const event = getEventById(eventId);

  if (!event) {
    return { error: "NOT_FOUND" };
  }

  if (event.availableTickets <= 0) {
    return { error: "SOLD_OUT" };
  }

  const ticket = {
    id: nextTicketId,
    eventId: event.id,
    userId,
    purchasedAt: new Date().toISOString(),
    price: event.price,
  };

  nextTicketId += 1;
  tickets.push(ticket);
  event.availableTickets -= 1;

  return { ticket, event };
}

function listTicketsByEvent(eventId) {
  return tickets.filter((ticket) => ticket.eventId === Number(eventId));
}

function listTicketsByUser(userId) {
  return tickets.filter((ticket) => ticket.userId === userId);
}

module.exports = {
  createEvent,
  getEventById,
  updateEvent,
  deleteEvent,
  listEvents,
  createTicket,
  listTicketsByEvent,
  listTicketsByUser,
};
