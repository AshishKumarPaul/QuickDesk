import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Paper,
  Tabs,
  Tab,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import TicketList from '../../components/tickets/TicketList';

const TicketsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  
  // Get filter values from URL query parameters
  const initialStatus = queryParams.get('status') || 'all';
  const initialPriority = queryParams.get('priority') || 'all';
  const initialCategory = queryParams.get('category') || 'all';
  const initialSearch = queryParams.get('search') || '';
  
  // Tab state
  const [tabValue, setTabValue] = useState(getInitialTabValue(initialStatus));
  
  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    
    // Update URL and filter based on tab
    let status = 'all';
    switch (newValue) {
      case 0: status = 'all'; break;
      case 1: status = 'open'; break;
      case 2: status = 'in_progress'; break;
      case 3: status = 'resolved'; break;
      case 4: status = 'closed'; break;
      default: status = 'all';
    }
    
    // Update URL with new status
    const newParams = new URLSearchParams(location.search);
    if (status === 'all') {
      newParams.delete('status');
    } else {
      newParams.set('status', status);
    }
    
    navigate({
      pathname: location.pathname,
      search: newParams.toString()
    });
  };
  
  // Helper function to determine initial tab value based on status filter
  function getInitialTabValue(status) {
    switch (status) {
      case 'open': return 1;
      case 'in_progress': return 2;
      case 'resolved': return 3;
      case 'closed': return 4;
      default: return 0;
    }
  }
  
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Support Tickets
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => navigate('/tickets/create')}
        >
          Create Ticket
        </Button>
      </Box>
      
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab label="All Tickets" />
          <Tab label="Open" />
          <Tab label="In Progress" />
          <Tab label="Resolved" />
          <Tab label="Closed" />
        </Tabs>
      </Paper>
      
      <TicketList 
        initialStatus={initialStatus}
        initialPriority={initialPriority}
        initialCategory={initialCategory}
        initialSearch={initialSearch}
      />
    </Box>
  );
};

export default TicketsPage;