import api from './api';

// Get all tickets (with optional filters)
export const getTickets = async (filters = {}) => {
  try {
    const response = await api.get('/tickets', { params: filters });
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to fetch tickets';
  }
};

// Get a single ticket by ID
export const getTicketById = async (ticketId) => {
  try {
    const response = await api.get(`/tickets/${ticketId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to fetch ticket';
  }
};

// Create a new ticket
export const createTicket = async (ticketData) => {
  try {
    // Use FormData for file uploads
    const formData = new FormData();
    
    // Append text fields
    Object.keys(ticketData).forEach(key => {
      if (key !== 'attachments') {
        formData.append(key, ticketData[key]);
      }
    });
    
    // Append attachments if any
    if (ticketData.attachments && ticketData.attachments.length > 0) {
      for (let i = 0; i < ticketData.attachments.length; i++) {
        formData.append('attachments', ticketData.attachments[i]);
      }
    }
    
    const response = await api.post('/tickets', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to create ticket';
  }
};

// Update a ticket
export const updateTicket = async (ticketId, ticketData) => {
  try {
    const response = await api.put(`/tickets/${ticketId}`, ticketData);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to update ticket';
  }
};

// Delete a ticket
export const deleteTicket = async (ticketId) => {
  try {
    const response = await api.delete(`/tickets/${ticketId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to delete ticket';
  }
};

// Add a comment to a ticket
export const addComment = async (ticketId, commentData) => {
  try {
    // Use FormData for file uploads
    const formData = new FormData();
    
    // Append text fields
    formData.append('text', commentData.text);
    if (commentData.isInternal !== undefined) {
      formData.append('isInternal', commentData.isInternal);
    }
    
    // Append attachments if any
    if (commentData.attachments && commentData.attachments.length > 0) {
      for (let i = 0; i < commentData.attachments.length; i++) {
        formData.append('attachments', commentData.attachments[i]);
      }
    }
    
    const response = await api.post(`/tickets/${ticketId}/comments`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to add comment';
  }
};

// Upvote a ticket
export const upvoteTicket = async (ticketId) => {
  try {
    const response = await api.post(`/tickets/${ticketId}/upvote`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to upvote ticket';
  }
};

// Downvote a ticket
export const downvoteTicket = async (ticketId) => {
  try {
    const response = await api.post(`/tickets/${ticketId}/downvote`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to downvote ticket';
  }
};

// Assign a ticket to an agent
export const assignTicket = async (ticketId, assigneeId) => {
  try {
    const response = await api.put(`/tickets/${ticketId}`, { assignee: assigneeId });
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to assign ticket';
  }
};

// Update ticket status
export const updateTicketStatus = async (ticketId, status) => {
  try {
    const response = await api.put(`/tickets/${ticketId}`, { status });
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to update ticket status';
  }
};