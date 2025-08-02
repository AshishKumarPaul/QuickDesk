const express = require('express');
const router = express.Router();
const upload = require('../config/upload');
const {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  addComment,
  voteTicket,
} = require('../controllers/ticketController');
const { protect, admin, supportAgent } = require('../middleware/auth');

// Ticket routes
router
  .route('/')
  .post(protect, upload.array('attachments', 5), createTicket)
  .get(protect, getTickets);

router
  .route('/:id')
  .get(protect, getTicketById)
  .put(protect, updateTicket)
  .delete(protect, admin, deleteTicket);

// Comment routes
router.post(
  '/:id/comments',
  protect,
  upload.array('attachments', 5),
  addComment
);

// Vote routes
router.post('/:id/vote', protect, voteTicket);

module.exports = router;