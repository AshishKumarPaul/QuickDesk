import { useState, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Grid,
  TextField,
  MenuItem,
  IconButton,
  Pagination,
  Stack,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
} from '@mui/icons-material';
import { getTickets, upvoteTicket, downvoteTicket } from '../../services/ticketService';
import { getCategories } from '../../services/categoryService';
import LoadingSpinner from '../common/LoadingSpinner';
import AlertMessage from '../common/AlertMessage';
import { useAuth } from '../../context/AuthContext';

const TicketList = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [alert, setAlert] = useState({ open: false, message: '', severity: 'info' });
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    category: '',
    search: '',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    limit: 10,
  });

  // Status and priority options
  const statusOptions = ['open', 'in_progress', 'resolved', 'closed'];
  const priorityOptions = ['low', 'medium', 'high', 'urgent'];

  // Load tickets and categories on component mount
  useEffect(() => {
    fetchTickets();
    fetchCategories();
  }, [pagination.page, filters]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const queryParams = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      };
      
      // Remove empty filters
      Object.keys(queryParams).forEach(key => {
        if (queryParams[key] === '') {
          delete queryParams[key];
        }
      });
      
      const data = await getTickets(queryParams);
      setTickets(data.tickets);
      setPagination(prev => ({
        ...prev,
        totalPages: Math.ceil(data.total / prev.limit) || 1,
      }));
    } catch (err) {
      setError('Failed to fetch tickets');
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

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
    }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page on filter change
  };

  const handlePageChange = (event, value) => {
    setPagination(prev => ({ ...prev, page: value }));
  };

  const handleVote = async (ticketId, voteType) => {
    try {
      if (voteType === 'upvote') {
        await upvoteTicket(ticketId);
      } else {
        await downvoteTicket(ticketId);
      }
      
      // Refresh tickets after voting
      fetchTickets();
      
      setAlert({
        open: true,
        message: `Ticket ${voteType === 'upvote' ? 'upvoted' : 'downvoted'} successfully`,
        severity: 'success',
      });
    } catch (err) {
      setAlert({
        open: true,
        message: typeof err === 'string' ? err : `Failed to ${voteType} ticket`,
        severity: 'error',
      });
    }
  };

  const resetFilters = () => {
    setFilters({
      status: '',
      priority: '',
      category: '',
      search: '',
    });
    setPagination(prev => ({ ...prev, page: 1 }));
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
    });
  };

  if (loading && tickets.length === 0) {
    return <LoadingSpinner message="Loading tickets..." />;
  }

  return (
    <Box>
      <AlertMessage
        open={alert.open}
        message={alert.message}
        severity={alert.severity}
        onClose={() => setAlert({ ...alert, open: false })}
      />
      
      {/* Header with title and create button */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Tickets
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          component={RouterLink}
          to="/tickets/new"
        >
          Create Ticket
        </Button>
      </Box>
      
      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Search"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                InputProps={{
                  endAdornment: <SearchIcon />,
                }}
                placeholder="Search by subject or description"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <TextField
                select
                fullWidth
                label="Status"
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
              >
                <MenuItem value="">All Statuses</MenuItem>
                {statusOptions.map(status => (
                  <MenuItem key={status} value={status}>
                    {status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <TextField
                select
                fullWidth
                label="Priority"
                name="priority"
                value={filters.priority}
                onChange={handleFilterChange}
              >
                <MenuItem value="">All Priorities</MenuItem>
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
                value={filters.category}
                onChange={handleFilterChange}
              >
                <MenuItem value="">All Categories</MenuItem>
                {categories.map(category => (
                  <MenuItem key={category._id} value={category._id}>
                    {category.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={2} sx={{ display: 'flex', justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
              <Button
                variant="outlined"
                startIcon={<FilterIcon />}
                onClick={resetFilters}
              >
                Reset
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      {/* Tickets list */}
      {tickets.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6">No tickets found</Typography>
          <Typography variant="body1" color="text.secondary">
            Try adjusting your filters or create a new ticket
          </Typography>
        </Box>
      ) : (
        <>
          {tickets.map(ticket => (
            <Card key={ticket._id} sx={{ mb: 2, '&:hover': { boxShadow: 3 } }}>
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={8}>
                    <Typography
                      variant="h6"
                      component={RouterLink}
                      to={`/tickets/${ticket._id}`}
                      sx={{ textDecoration: 'none', color: 'primary.main' }}
                    >
                      {ticket.subject}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {ticket.description.length > 150
                        ? `${ticket.description.substring(0, 150)}...`
                        : ticket.description}
                    </Typography>
                    <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      <Chip
                        label={ticket.status.replace('_', ' ').charAt(0).toUpperCase() + ticket.status.replace('_', ' ').slice(1)}
                        color={getStatusColor(ticket.status)}
                        size="small"
                      />
                      <Chip
                        label={ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
                        color={getPriorityColor(ticket.priority)}
                        size="small"
                      />
                      {ticket.category && (
                        <Chip
                          label={ticket.category.name}
                          variant="outlined"
                          size="small"
                        />
                      )}
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2">
                          Created: {formatDate(ticket.createdAt)}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Tooltip title="Upvote">
                            <IconButton
                              size="small"
                              onClick={() => handleVote(ticket._id, 'upvote')}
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
                              onClick={() => handleVote(ticket._id, 'downvote')}
                              color={ticket.voters?.includes(user?._id) && ticket.upvotes < ticket.downvotes ? 'primary' : 'default'}
                            >
                              <ThumbDownIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Typography variant="body2" sx={{ ml: 1 }}>
                            {ticket.downvotes}
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                        <Typography variant="body2">
                          By: {ticket.creator?.name || 'Unknown'}
                        </Typography>
                        <Button
                          variant="outlined"
                          size="small"
                          component={RouterLink}
                          to={`/tickets/${ticket._id}`}
                        >
                          View Details
                        </Button>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}
          
          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <Stack spacing={2} sx={{ mt: 3, display: 'flex', alignItems: 'center' }}>
              <Pagination
                count={pagination.totalPages}
                page={pagination.page}
                onChange={handlePageChange}
                color="primary"
              />
            </Stack>
          )}
        </>
      )}
    </Box>
  );
};

export default TicketList;