const Ticket = require('../models/Ticket');
const Comment = require('../models/Comment');
const User = require('../models/User');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');

// Helper function to send email notifications
const sendEmailNotification = async (to, subject, text) => {
  try {
    // Create a transporter
    const transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Send mail with defined transport object
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      text,
    });

    console.log('Email notification sent');
  } catch (error) {
    console.error('Error sending email notification:', error);
  }
};

// @desc    Create new ticket
// @route   POST /api/tickets
// @access  Private
const createTicket = async (req, res) => {
  try {
    const { subject, description, category, priority } = req.body;

    // Handle file uploads
    const attachments = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        attachments.push({
          filename: file.filename,
          path: file.path,
          contentType: file.mimetype,
        });
      });
    }

    const ticket = await Ticket.create({
      subject,
      description,
      category,
      priority: priority || 'medium',
      createdBy: req.user._id,
      attachments,
    });

    // Populate ticket with user and category details
    const populatedTicket = await Ticket.findById(ticket._id)
      .populate('createdBy', 'name email')
      .populate('category', 'name');

    // Send email notification to admin/support
    const admins = await User.find({ role: { $in: ['admin', 'support'] } }).select('email');
    const adminEmails = admins.map((admin) => admin.email);

    if (adminEmails.length > 0) {
      await sendEmailNotification(
        adminEmails,
        `New Ticket: ${subject}`,
        `A new ticket has been created:\n\nSubject: ${subject}\nDescription: ${description}\nCategory: ${populatedTicket.category.name}\nCreated By: ${populatedTicket.createdBy.name}\n\nPlease login to the system to respond.`
      );
    }

    res.status(201).json(populatedTicket);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all tickets
// @route   GET /api/tickets
// @access  Private
const getTickets = async (req, res) => {
  try {
    const { status, category, sort, user } = req.query;
    const filter = {};

    // Filter by status
    if (status) {
      filter.status = status;
    }

    // Filter by category
    if (category) {
      filter.category = category;
    }

    // Filter by user (if not admin/support)
    if (req.user.role === 'user' || user === 'me') {
      filter.createdBy = req.user._id;
    }

    // Sort options
    let sortOption = { createdAt: -1 }; // Default: newest first

    if (sort === 'oldest') {
      sortOption = { createdAt: 1 };
    } else if (sort === 'updated') {
      sortOption = { updatedAt: -1 };
    }

    const tickets = await Ticket.find(filter)
      .populate('createdBy', 'name')
      .populate('assignedTo', 'name')
      .populate('category', 'name')
      .sort(sortOption);

    res.json(tickets);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get ticket by ID
// @route   GET /api/tickets/:id
// @access  Private
const getTicketById = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('category', 'name');

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check if user has access to this ticket
    if (
      req.user.role === 'user' &&
      ticket.createdBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to access this ticket' });
    }

    // Get comments for this ticket
    const comments = await Comment.find({ ticket: req.params.id })
      .populate('user', 'name role')
      .sort({ createdAt: 1 });

    // Filter internal comments for regular users
    const filteredComments = req.user.role === 'user'
      ? comments.filter(comment => !comment.isInternal)
      : comments;

    res.json({
      ticket,
      comments: filteredComments,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update ticket
// @route   PUT /api/tickets/:id
// @access  Private
const updateTicket = async (req, res) => {
  try {
    const { status, priority, assignedTo } = req.body;

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check if user has access to update this ticket
    if (
      req.user.role === 'user' &&
      ticket.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to update this ticket' });
    }

    // Only support/admin can change assignee
    if (assignedTo && ['admin', 'support'].includes(req.user.role)) {
      ticket.assignedTo = assignedTo;
    }

    // Only support/admin can change status
    if (status && ['admin', 'support'].includes(req.user.role)) {
      ticket.status = status;
    }

    // Update priority
    if (priority) {
      ticket.priority = priority;
    }

    const updatedTicket = await ticket.save();

    // Send email notification about status change
    if (status && status !== ticket.status) {
      const user = await User.findById(ticket.createdBy);
      if (user && user.email) {
        await sendEmailNotification(
          user.email,
          `Ticket Status Updated: ${ticket.subject}`,
          `Your ticket status has been updated to: ${status}\n\nTicket: ${ticket.subject}\n\nPlease login to the system for more details.`
        );
      }
    }

    res.json(updatedTicket);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete ticket
// @route   DELETE /api/tickets/:id
// @access  Private/Admin
const deleteTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Delete associated comments
    await Comment.deleteMany({ ticket: req.params.id });

    // Delete ticket
    await ticket.deleteOne();

    res.json({ message: 'Ticket removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Add comment to ticket
// @route   POST /api/tickets/:id/comments
// @access  Private
const addComment = async (req, res) => {
  try {
    const { text, isInternal } = req.body;

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check if user has access to comment on this ticket
    if (
      req.user.role === 'user' &&
      ticket.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to comment on this ticket' });
    }

    // Only support/admin can add internal comments
    const internalComment = isInternal && ['admin', 'support'].includes(req.user.role);

    // Handle file uploads
    const attachments = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        attachments.push({
          filename: file.filename,
          path: file.path,
          contentType: file.mimetype,
        });
      });
    }

    const comment = await Comment.create({
      ticket: req.params.id,
      user: req.user._id,
      text,
      isInternal: internalComment,
      attachments,
    });

    const populatedComment = await Comment.findById(comment._id).populate(
      'user',
      'name role'
    );

    // Send email notification about new comment
    if (!internalComment) {
      // If comment by support/admin, notify the ticket creator
      if (['admin', 'support'].includes(req.user.role)) {
        const user = await User.findById(ticket.createdBy);
        if (user && user.email) {
          await sendEmailNotification(
            user.email,
            `New Reply on Your Ticket: ${ticket.subject}`,
            `A support agent has replied to your ticket:\n\nTicket: ${ticket.subject}\n\nReply: ${text}\n\nPlease login to the system to view the full conversation.`
          );
        }
      } 
      // If comment by user, notify assigned support agent and admins
      else if (req.user.role === 'user') {
        const notifyUsers = [];
        
        // Add assigned agent if exists
        if (ticket.assignedTo) {
          const agent = await User.findById(ticket.assignedTo);
          if (agent && agent.email) {
            notifyUsers.push(agent.email);
          }
        }
        
        // Add admins if no assigned agent
        if (!ticket.assignedTo || notifyUsers.length === 0) {
          const admins = await User.find({ role: { $in: ['admin', 'support'] } }).select('email');
          admins.forEach(admin => {
            if (admin.email) notifyUsers.push(admin.email);
          });
        }
        
        if (notifyUsers.length > 0) {
          await sendEmailNotification(
            notifyUsers,
            `New Reply on Ticket: ${ticket.subject}`,
            `The user has replied to a ticket:\n\nTicket: ${ticket.subject}\n\nReply: ${text}\n\nPlease login to the system to view the full conversation.`
          );
        }
      }
    }

    res.status(201).json(populatedComment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Vote on a ticket
// @route   POST /api/tickets/:id/vote
// @access  Private
const voteTicket = async (req, res) => {
  try {
    const { voteType } = req.body; // 'up' or 'down'

    if (!['up', 'down'].includes(voteType)) {
      return res.status(400).json({ message: 'Invalid vote type' });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check if user has already voted
    const existingVoteIndex = ticket.voters.findIndex(
      (voter) => voter.user.toString() === req.user._id.toString()
    );

    // If user has already voted
    if (existingVoteIndex !== -1) {
      const existingVote = ticket.voters[existingVoteIndex].vote;

      // If same vote type, remove the vote
      if (existingVote === voteType) {
        // Remove vote from count
        if (voteType === 'up') {
          ticket.upvotes -= 1;
        } else {
          ticket.downvotes -= 1;
        }

        // Remove voter from array
        ticket.voters.splice(existingVoteIndex, 1);
      } 
      // If different vote type, change the vote
      else {
        // Update vote counts
        if (voteType === 'up') {
          ticket.upvotes += 1;
          ticket.downvotes -= 1;
        } else {
          ticket.upvotes -= 1;
          ticket.downvotes += 1;
        }

        // Update vote type
        ticket.voters[existingVoteIndex].vote = voteType;
      }
    } 
    // If user has not voted yet
    else {
      // Add vote to count
      if (voteType === 'up') {
        ticket.upvotes += 1;
      } else {
        ticket.downvotes += 1;
      }

      // Add voter to array
      ticket.voters.push({
        user: req.user._id,
        vote: voteType,
      });
    }

    await ticket.save();

    res.json({
      upvotes: ticket.upvotes,
      downvotes: ticket.downvotes,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  addComment,
  voteTicket,
};