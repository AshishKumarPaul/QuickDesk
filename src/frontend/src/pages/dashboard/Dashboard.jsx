import { useState, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  Link,
} from '@mui/material';
import {
  ConfirmationNumber as TicketIcon,
  CheckCircle as ResolvedIcon,
  Pending as PendingIcon,
  Error as UrgentIcon,
  Category as CategoryIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { getTickets } from '../../services/ticketService';
import { getCategories } from '../../services/categoryService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';

// Dashboard component for different user roles
const Dashboard = () => {
  const { user, isAdmin, isSupportAgent } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
    urgent: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch tickets
        const ticketsData = await getTickets();
        setTickets(ticketsData);
        
        // Calculate stats
        const statsData = {
          total: ticketsData.length,
          open: ticketsData.filter(t => t.status === 'open').length,
          inProgress: ticketsData.filter(t => t.status === 'in_progress').length,
          resolved: ticketsData.filter(t => t.status === 'resolved').length,
          closed: ticketsData.filter(t => t.status === 'closed').length,
          urgent: ticketsData.filter(t => t.priority === 'urgent').length,
        };
        setStats(statsData);
        
        // Fetch categories
        const categoriesData = await getCategories();
        setCategories(categoriesData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'info';
      case 'in_progress': return 'warning';
      case 'resolved': return 'success';
      case 'closed': return 'default';
      default: return 'default';
    }
  };

  // Get priority color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'low': return 'success';
      case 'medium': return 'info';
      case 'high': return 'warning';
      case 'urgent': return 'error';
      default: return 'default';
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Dashboard
      </Typography>
      
      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <StatsCard 
            title="Total Tickets" 
            value={stats.total} 
            icon={<TicketIcon fontSize="large" />} 
            color="#3f51b5"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <StatsCard 
            title="Open" 
            value={stats.open} 
            icon={<TicketIcon fontSize="large" />} 
            color="#2196f3"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <StatsCard 
            title="In Progress" 
            value={stats.inProgress} 
            icon={<PendingIcon fontSize="large" />} 
            color="#ff9800"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <StatsCard 
            title="Resolved" 
            value={stats.resolved} 
            icon={<ResolvedIcon fontSize="large" />} 
            color="#4caf50"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <StatsCard 
            title="Closed" 
            value={stats.closed} 
            icon={<CheckCircle fontSize="large" />} 
            color="#9e9e9e"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <StatsCard 
            title="Urgent" 
            value={stats.urgent} 
            icon={<UrgentIcon fontSize="large" />} 
            color="#f44336"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Recent Tickets */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" component="h2">
                Recent Tickets
              </Typography>
              <Button 
                component={RouterLink} 
                to="/tickets/create" 
                startIcon={<AddIcon />}
                variant="contained"
                size="small"
              >
                New Ticket
              </Button>
            </Box>
            <Divider sx={{ mb: 2 }} />
            
            {tickets.length > 0 ? (
              <List>
                {tickets.slice(0, 5).map((ticket) => (
                  <ListItem 
                    key={ticket._id} 
                    alignItems="flex-start"
                    sx={{ 
                      mb: 1, 
                      borderLeft: `4px solid ${ticket.priority === 'urgent' ? '#f44336' : '#e0e0e0'}`,
                      '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.04)' } 
                    }}
                    component={RouterLink}
                    to={`/tickets/${ticket._id}`}
                    sx={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: getPriorityColor(ticket.priority) }}>
                        <TicketIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Typography variant="subtitle1" component="span">
                            {ticket.subject}
                          </Typography>
                          <Chip 
                            label={ticket.status.replace('_', ' ')}
                            size="small"
                            color={getStatusColor(ticket.status)}
                            sx={{ ml: 1 }}
                          />
                        </Box>
                      }
                      secondary={
                        <>
                          <Typography
                            component="span"
                            variant="body2"
                            color="text.primary"
                          >
                            {ticket.creator?.name || 'Unknown'}
                          </Typography>
                          {` — ${ticket.description.substring(0, 60)}${ticket.description.length > 60 ? '...' : ''}`}
                          <Typography component="span" variant="caption" display="block">
                            Created: {formatDate(ticket.createdAt)}
                          </Typography>
                        </>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography variant="body1" sx={{ textAlign: 'center', py: 3 }}>
                No tickets found. Create your first ticket!
              </Typography>
            )}
            
            {tickets.length > 5 && (
              <Box sx={{ textAlign: 'center', mt: 2 }}>
                <Button 
                  component={RouterLink} 
                  to="/tickets"
                  variant="outlined"
                >
                  View All Tickets
                </Button>
              </Box>
            )}
          </Paper>
        </Grid>
        
        {/* Categories and Quick Links */}
        <Grid item xs={12} md={4}>
          <Grid container spacing={3} direction="column">
            {/* Categories */}
            <Grid item>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" component="h2" gutterBottom>
                  Categories
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                {categories.length > 0 ? (
                  <List dense>
                    {categories.map((category) => (
                      <ListItem key={category._id}>
                        <ListItemAvatar>
                          <Avatar>
                            <CategoryIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={category.name}
                          secondary={`${tickets.filter(t => t.category?._id === category._id).length} tickets`}
                        />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography variant="body2" sx={{ textAlign: 'center', py: 2 }}>
                    No categories found
                  </Typography>
                )}
                
                {isAdmin() && (
                  <Box sx={{ textAlign: 'center', mt: 2 }}>
                    <Button 
                      component={RouterLink} 
                      to="/admin/categories"
                      variant="outlined"
                      size="small"
                    >
                      Manage Categories
                    </Button>
                  </Box>
                )}
              </Paper>
            </Grid>
            
            {/* Quick Links */}
            <Grid item>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" component="h2" gutterBottom>
                  Quick Links
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                <List dense>
                  <ListItem component={RouterLink} to="/tickets/create" sx={{ color: 'inherit' }}>
                    <ListItemText primary="Create New Ticket" />
                  </ListItem>
                  <ListItem component={RouterLink} to="/tickets" sx={{ color: 'inherit' }}>
                    <ListItemText primary="View All Tickets" />
                  </ListItem>
                  {(isAdmin() || isSupportAgent()) && (
                    <>
                      <ListItem component={RouterLink} to="/tickets?status=open" sx={{ color: 'inherit' }}>
                        <ListItemText primary="View Open Tickets" />
                      </ListItem>
                      <ListItem component={RouterLink} to="/tickets?priority=urgent" sx={{ color: 'inherit' }}>
                        <ListItemText primary="View Urgent Tickets" />
                      </ListItem>
                    </>
                  )}
                  {isAdmin() && (
                    <>
                      <ListItem component={RouterLink} to="/admin/users" sx={{ color: 'inherit' }}>
                        <ListItemText primary="Manage Users" />
                      </ListItem>
                      <ListItem component={RouterLink} to="/admin/categories" sx={{ color: 'inherit' }}>
                        <ListItemText primary="Manage Categories" />
                      </ListItem>
                    </>
                  )}
                </List>
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

// Stats Card Component
const StatsCard = ({ title, value, icon, color }) => {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h5" component="div">
              {value}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>
          </Box>
          <Avatar sx={{ bgcolor: color, width: 56, height: 56 }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
      <CardActions>
        <Button 
          size="small" 
          component={RouterLink} 
          to={`/tickets?${title === 'Total Tickets' ? '' : title === 'In Progress' ? 'status=in_progress' : `status=${title.toLowerCase()}`}`}
        >
          View Tickets
        </Button>
      </CardActions>
    </Card>
  );
};

export default Dashboard;