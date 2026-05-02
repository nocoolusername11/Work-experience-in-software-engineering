const users = [
  { id: 1, email: "admin@help.local", role: "admin" },
  { id: 2, email: "agent@help.local", role: "agent" },
  { id: 3, email: "supervisor@help.local", role: "supervisor" },
  { id: 4, email: "customer1@help.local", role: "customer" },
  { id: 5, email: "customer2@help.local", role: "customer" },
];

const tickets = [];
let nextTicketId = 1;

function getUserById(id) {
  return users.find((user) => user.id === Number(id));
}

function listUsers() {
  return users;
}

function resetStore() {
  tickets.length = 0;
  nextTicketId = 1;
}

function createTicket({ title, description, ownerId }) {
  const ticket = {
    id: nextTicketId,
    title,
    description,
    ownerId,
    assignedAgentId: null,
    status: "open",
    createdAt: new Date().toISOString(),
    closedAt: null,
  };

  nextTicketId += 1;
  tickets.push(ticket);
  return ticket;
}

function listTickets() {
  return tickets;
}

function findTicketById(id) {
  return tickets.find((ticket) => ticket.id === Number(id));
}

function deleteTicket(id) {
  const index = tickets.findIndex((ticket) => ticket.id === Number(id));
  if (index === -1) {
    return false;
  }
  tickets.splice(index, 1);
  return true;
}

module.exports = {
  listUsers,
  getUserById,
  resetStore,
  createTicket,
  listTickets,
  findTicketById,
  deleteTicket,
};
