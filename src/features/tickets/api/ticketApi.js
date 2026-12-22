import {
  fetchTickets,
  fetchTicketDetails,
  fetchTicketHistory,
  fetchRecommendations,
  fetchTicketCategories,
  fetchTicketAssets,
  createTicket,
  updateTicket,
  transitionTicket,
  addComment,
} from '@/store/slices/ticketSlice'

// Keep the existing integration callers on the same thunks as the UI.
export const ticketApi = {
  endpoints: {
    tickets: { initiate: (arg) => fetchTickets(arg) },
    ticket: { initiate: (arg) => fetchTicketDetails(arg) },
    history: { initiate: (arg) => fetchTicketHistory(arg) },
    matches: { initiate: (arg) => fetchRecommendations(arg) },
    categories: { initiate: (arg) => fetchTicketCategories(arg) },
    assetsForTicket: { initiate: (arg) => fetchTicketAssets(arg) },
    createTicket: { initiate: (arg) => createTicket(arg) },
    editTicket: { initiate: (arg) => updateTicket(arg) },
    transition: { initiate: (arg) => transitionTicket(arg) },
    comment: { initiate: (arg) => addComment(arg) },
  },
}
