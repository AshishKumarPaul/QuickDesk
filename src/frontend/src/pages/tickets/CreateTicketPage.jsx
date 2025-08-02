import { Box, Typography } from '@mui/material';
import CreateTicketForm from '../../components/tickets/CreateTicketForm';

const CreateTicketPage = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Create New Ticket
      </Typography>
      <CreateTicketForm />
    </Box>
  );
};

export default CreateTicketPage;