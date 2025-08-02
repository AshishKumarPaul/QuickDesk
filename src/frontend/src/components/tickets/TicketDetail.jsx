import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Grid,
  Divider,
  TextField,
  MenuItem,
  IconButton,
  Paper,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Link,
  Tooltip,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  AttachFile as AttachFileIcon,
  Send as SendIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import {
  getTicketById,
  updateTicket,
  deleteTicket,
  addComment,
  upvoteTicket,
  downvoteTicket,
  updateTicketStatus,
  assignTicket,
} from '../../services/ticketService';
import { getCategories } from '../../services/categoryService';
import { getSupportAgents } from '../../services/userService';
import LoadingSpinner from '../common/LoadingSpinner';
import AlertMessage from '../common/AlertMessage';
import { useAuth } from '../../context/AuthContext';

const TicketDetail = () => {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin, isSupportAgent } = useAuth();
  
  const [ticket, setTicket] = useState(null);
  const [categories, setCategories] = useState([]);
  const [supportAgents, setSupportAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [alert, setAlert] = useState({ open: false, message: '', severity: 'info' });
  const [commentText, setCommentText] = useState('');
  const [commentAttachments, setCommentAttachments] = useState([]);
  const [isInternal, setIsInternal] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({
    subject: '',
    description: '',
    status: '',
    priority: '',
    category: '',
    assignee: '',
  });

  // Status and priority options
  const statusOptions = ['open', 'in_progress', 'resolved', 'closed'];
  const priorityOptions = ['low', 'medium', 'high', 'urgent'];

  // Load ticket, categories, and support agents on component mount
  useEffect(() => {
    fetchTicket();
    fetchCategories();
    if (isAdmin() || isSupportAgent()) {
      fetchSupportAgents();
    }
  }, [ticketId]);

  const fetchTicket = async () => {
    setLoading(true);
    try {
      const data = await getTicketById(ticketId);
      setTicket(data);
      // Initialize edit data with ticket data
      setEditData({
        subject: data.subject,
        description: data.description,
        status: data.status,
        priority: data.priority,
        category: data.category?._id || '',
        assignee: data.assignee?._id || '',
      });
    } catch (err) {
      setError('Failed to fetch ticket details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const fetchSupportAgents = async () => {
    try {
      const data = await getSupportAgents();
      setSupportAgents(data);
    } catch (err) {
      console.error('Failed to fetch support agents:', err);
    }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveEdit = async () => {
    try {
      await updateTicket(ticketId, editData);
      setAlert({
        open: true,
        message: 'Ticket updated successfully',
        severity: 'success',
      });
      setEditMode(false);
      fetchTicket(); // Refresh ticket data
    } catch (err) {
      setAlert({
        open: true,
        message: typeof err === 'string' ? err : 'Failed to update ticket',
        severity: 'error',
      });
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await updateTicketStatus(ticketId, newStatus);
      setAlert({
        open: true,
        message: 'Ticket status updated successfully',
        severity: 'success',
      });
      fetchTicket(); // Refresh ticket data
    } catch (err) {
      setAlert({
        open: true,
        message: typeof err === 'string' ? err : 'Failed to update ticket status',
        severity: 'error',
      });
    }
  };

  const handleAssign = async (assigneeId) => {
    try {
      await assignTicket(ticketId, assigneeId);
      setAlert({
        open: true,
        message: 'Ticket assigned successfully',
        severity: 'success',
      });
      fetchTicket(); // Refresh ticket data
    } catch (err) {
      setAlert({
        open: true,
        message: typeof err === 'string' ? err : 'Failed to assign ticket',
        severity: 'error',
      });
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteTicket(ticketId);
      setAlert({
        open: true,
        message: 'Ticket deleted successfully',
        severity: 'success',
      });
      setDeleteDialogOpen(false);
      navigate('/tickets');
    } catch (err) {
      setAlert({
        open: true,
        message: typeof err === 'string' ? err : 'Failed to delete ticket',
        severity: 'error',
      });
      setDeleteDialogOpen(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const commentData = {
        text: commentText,
        attachments: commentAttachments,
        isInternal: isInternal,
      };

      await addComment(ticketId, commentData);
      setCommentText('');
      setCommentAttachments([]);
      setIsInternal(false);
      setAlert({
        open: true,
        message: 'Comment added successfully',
        severity: 'success',
      });
      fetchTicket(); // Refresh ticket data
    } catch (err) {
      setAlert({
        open: true,
        message: typeof err === 'string' ? err : 'Failed to add comment',
        severity: 'error',
      });
    }
  };

  const handleAttachmentChange = (e) => {
    setCommentAttachments(Array.from(e.target.files));
  };

  const handleVote = async (voteType) => {
    try {
      if (voteType === 'upvote') {
        await upvoteTicket(ticketId);
      } else {
        await downvoteTicket(ticketId);
      }
      
      setAlert({
        open: true,
        message: `Ticket ${voteType === 'upvote' ? 'upvoted' : 'downvoted'} successfully`,
        severity: 'success',
      });
      fetchTicket(); // Refresh ticket data
    } catch (err) {
      setAlert({
        open: true,
        message: typeof err === 'string' ? err : `Failed to ${voteType} ticket`,
        severity: 'error',
      });
    }
  };

  // Helper function to get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'info';
      case 'in_progress': return 'warning';
      case 'resolved': return 'success';
      case 'closed': return 'default';
      default: return 'default';
    }
  };

  // Helper function to get priority color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'low': return 'success';
      case 'medium': return 'info';
      case 'high': return 'warning';
      case 'urgent': return 'error';
      default: return 'default';
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Check if user can edit the ticket
  const canEditTicket = () => {
    if (!user || !ticket) return false;
    return isAdmin() || isSupportAgent() || ticket.creator?._id === user._id;
  };

  // Check if user can delete the ticket
  const canDeleteTicket = () => {
    if (!user || !ticket) return false;
    return isAdmin() || ticket.creator?._id === user._id;
  };

  // Check if user can see internal comments
  const canSeeInternalComments = () => {
    if (!user) return false;
    return isAdmin() || isSupportAgent();
  };

  if (loading && !ticket) {
    return <LoadingSpinner message="Loading ticket details..." />;
  }

  if (error) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h6" color="error">{error}</Typography>
        <Button
          variant="contained"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/tickets')}
          sx={{ mt: 2 }}
        >
          Back to Tickets
        </Button>
      </Box>
    );
  }

  if (!ticket) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h6">Ticket not found</Typography>
        <Button
          variant="contained"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/tickets')}
          sx={{ mt: 2 }}
        >
          Back to Tickets
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <AlertMessage
        open={alert.open}
        message={alert.message}
        severity={alert.severity}
        onClose={() => setAlert({ ...alert, open: false })}
      />
      
      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Ticket</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this ticket? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Back button and actions */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/tickets')}
        >
          Back to Tickets
        </Button>
        
        {canEditTicket() && (
          <Box>
            {editMode ? (
              <>
                <Button
                  variant="outlined"
                  onClick={() => setEditMode(false)}
                  sx={{ mr: 1 }}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  onClick={handleSaveEdit}
                >
                  Save Changes
                </Button>
              </>
            ) : (
              <Box>
                <Button
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => setEditMode(true)}
                  sx={{ mr: 1 }}
                >
                  Edit
                </Button>
                {canDeleteTicket() && (
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={() => setDeleteDialogOpen(true)}
                  >
                    Delete
                  </Button>
                )}
              </Box>
            )}
          </Box>
        )}
      </Box>
      
      {/* Ticket details */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          {editMode ? (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Subject"
                  name="subject"
                  value={editData.subject}
                  onChange={handleEditChange}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  name="description"
                  value={editData.description}
                  onChange={handleEditChange}
                  multiline
                  rows={4}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  select
                  fullWidth
                  label="Status"
                  name="status"
                  value={editData.status}
                  onChange={handleEditChange}
                  required
                >
                  {statusOptions.map(status => (
                    <MenuItem key={status} value={status}>
                      {status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  select
                  fullWidth
                  label="Priority"
                  name="priority"
                  value={editData.priority}
                  onChange={handleEditChange}
                  required
                >
                  {priorityOptions.map(priority => (
                    <MenuItem key={priority} value={priority}>
                      {priority.charAt(0).toUpperCase() + priority.slice(1)}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  select
                  fullWidth
                  label="Category"
                  name="category"
                  value={editData.category}
                  onChange={handleEditChange}
                >
                  <MenuItem value="">None</MenuItem>
                  {categories.map(category => (
                    <MenuItem key={category._id} value={category._id}>
                      {category.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              {(isAdmin() || isSupportAgent()) && (
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    select
                    fullWidth
                    label="Assignee"
                    name="assignee"
                    value={editData.assignee}
                    onChange={handleEditChange}
                  >
                    <MenuItem value="">Unassigned</MenuItem>
                    {supportAgents.map(agent => (
                      <MenuItem key={agent._id} value={agent._id}>
                        {agent.name}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
              )}
            </Grid>
          ) : (
            <>
              <Typography variant="h5" component="h2" gutterBottom>
                {ticket.subject}
              </Typography>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                <Chip
                  label={ticket.status.replace('_', ' ').charAt(0).toUpperCase() + ticket.status.replace('_', ' ').slice(1)}
                  color={getStatusColor(ticket.status)}
                />
                <Chip
                  label={ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
                  color={getPriorityColor(ticket.priority)}
                />
                {ticket.category && (
                  <Chip
                    label={ticket.category.name}
                    variant="outlined"
                  />
                )}
              </Box>
              
              <Typography variant="body1" paragraph>
                {ticket.description}
              </Typography>
              
              <Divider sx={{ my: 2 }} />
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Created by: {ticket.creator?.name || 'Unknown'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Created on: {formatDate(ticket.createdAt)}
                  </Typography>
                  {ticket.updatedAt !== ticket.createdAt && (
                    <Typography variant="body2" color="text.secondary">
                      Last updated: {formatDate(ticket.updatedAt)}
                    </Typography>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Assignee: {ticket.assignee?.name || 'Unassigned'}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mr: 2 }}>
                      Votes: {ticket.upvotes - ticket.downvotes}
                    </Typography>
                    <Tooltip title="Upvote">
                      <IconButton
                        size="small"
                        onClick={() => handleVote('upvote')}
                        color={ticket.voters?.includes(user?._id) && ticket.upvotes > ticket.downvotes ? 'primary' : 'default'}
                      >
                        <ThumbUpIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Typography variant="body2" sx={{ mx: 1 }}>
                      {ticket.upvotes}
                    </Typography>
                    <Tooltip title="Downvote">
                      <IconButton
                        size="small"
                        onClick={() => handleVote('downvote')}
                        color={ticket.voters?.includes(user?._id) && ticket.upvotes < ticket.downvotes ? 'primary' : 'default'}
                      >
                        <ThumbDownIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Typography variant="body2" sx={{ ml: 1 }}>
                      {ticket.downvotes}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
              
              {/* Attachments */}
              {ticket.attachments && ticket.attachments.length > 0 && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Attachments:
                  </Typography>
                  <List dense>
                    {ticket.attachments.map((attachment, index) => (
                      <ListItem key={index}>
                        <ListItemAvatar>
                          <Avatar>
                            <AttachFileIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Link href={`${import.meta.env.VITE_API_URL}/uploads/${attachment}`} target="_blank" rel="noopener">
                              {attachment.split('-').slice(1).join('-')}
                            </Link>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}
              
              {/* Quick actions for support agents and admins */}
              {(isAdmin() || isSupportAgent()) && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Quick Actions:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {statusOptions.map(status => (
                      <Button
                        key={status}
                        variant="outlined"
                        size="small"
                        color={getStatusColor(status)}
                        disabled={ticket.status === status}
                        onClick={() => handleStatusChange(status)}
                      >
                        Mark as {status.replace('_', ' ')}
                      </Button>
                    ))}
                    
                    {supportAgents.length > 0 && (
                      <TextField
                        select
                        size="small"
                        label="Assign to"
                        value={ticket.assignee?._id || ''}
                        onChange={(e) => handleAssign(e.target.value)}
                        sx={{ minWidth: 150 }}
                      >
                        <MenuItem value="">Unassigned</MenuItem>
                        {supportAgents.map(agent => (
                          <MenuItem key={agent._id} value={agent._id}>
                            {agent.name}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  </Box>
                </Box>
              )}
            </>
          )}
        </CardContent>
      </Card>
      
      {/* Comments section */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Comments
        </Typography>
        
        {/* Comment list */}
        {ticket.comments && ticket.comments.length > 0 ? (
          ticket.comments
            .filter(comment => !comment.isInternal || canSeeInternalComments())
            .map((comment) => (
              <Paper key={comment._id} sx={{ p: 2, mb: 2, bgcolor: comment.isInternal ? 'rgba(255, 244, 229, 0.5)' : 'white' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="subtitle2">
                    {comment.user?.name || 'Unknown'}
                    {comment.isInternal && (
                      <Chip
                        label="Internal"
                        size="small"
                        color="warning"
                        sx={{ ml: 1 }}
                      />
                    )}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatDate(comment.createdAt)}
                  </Typography>
                </Box>
                <Typography variant="body1" paragraph>
                  {comment.text}
                </Typography>
                
                {/* Comment attachments */}
                {comment.attachments && comment.attachments.length > 0 && (
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="body2" gutterBottom>
                      Attachments:
                    </Typography>
                    <List dense>
                      {comment.attachments.map((attachment, index) => (
                        <ListItem key={index} sx={{ py: 0 }}>
                          <ListItemAvatar sx={{ minWidth: 40 }}>
                            <Avatar sx={{ width: 24, height: 24 }}>
                              <AttachFileIcon fontSize="small" />
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={
                              <Link href={`${import.meta.env.VITE_API_URL}/uploads/${attachment}`} target="_blank" rel="noopener">
                                {attachment.split('-').slice(1).join('-')}
                              </Link>
                            }
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                )}
              </Paper>
            ))
        ) : (
          <Typography variant="body2" color="text.secondary">
            No comments yet
          </Typography>
        )}
        
        {/* Add comment form */}
        <Box component="form" onSubmit={handleCommentSubmit} sx={{ mt: 3 }}>
          <TextField
            fullWidth
            label="Add a comment"
            multiline
            rows={3}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            required
            sx={{ mb: 2 }}
          />
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Button
                component="label"
                variant="outlined"
                startIcon={<AttachFileIcon />}
              >
                Attach Files
                <input
                  type="file"
                  multiple
                  hidden
                  onChange={handleAttachmentChange}
                />
              </Button>
              {commentAttachments.length > 0 && (
                <Typography variant="body2" sx={{ ml: 2, display: 'inline' }}>
                  {commentAttachments.length} file(s) selected
                </Typography>
              )}
            </Box>
            
            <Box>
              {(isAdmin() || isSupportAgent()) && (
                <Button
                  variant="outlined"
                  color={isInternal ? 'warning' : 'primary'}
                  onClick={() => setIsInternal(!isInternal)}
                  sx={{ mr: 2 }}
                >
                  {isInternal ? 'Internal Note' : 'Public Comment'}
                </Button>
              )}
              
              <Button
                type="submit"
                variant="contained"
                endIcon={<SendIcon />}
                disabled={!commentText.trim()}
              >
                Post Comment
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default TicketDetail;