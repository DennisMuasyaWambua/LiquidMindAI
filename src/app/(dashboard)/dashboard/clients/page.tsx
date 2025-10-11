
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { proxyDashboardRequest } from '@/ai/flows/dashboard-proxy';

async function getClients() {
  try {
    const data = await proxyDashboardRequest({ path: '/api/dashboard/contracts/' });
    const contracts = data.results || [];

    // Use a Map to store unique clients by their ID, ensuring we only keep the one with the earliest start date.
    const clientMap = new Map<string, { id: string; customer_name: string; startDate: Date }>();

    contracts.forEach((contract: any) => {
      // Skip any contract that doesn't have the required information.
      if (!contract.customer_id || !contract.customer_name || !contract.start_date) {
        return;
      }
      
      const contractStartDate = new Date(contract.start_date);
      const existingClient = clientMap.get(contract.customer_id);

      // If we haven't seen this client before, or if this new contract has an earlier start date,
      // add or update the client in our map.
      if (!existingClient || contractStartDate < existingClient.startDate) {
        clientMap.set(contract.customer_id, {
          id: contract.customer_id,
          customer_name: contract.customer_name,
          startDate: contractStartDate,
        });
      }
    });

    // Convert the map's values back into an array to be rendered.
    return Array.from(clientMap.values());

  } catch (error) {
    console.error('Error fetching and processing clients:', error);
    return [];
  }
}

export default async function ClientsPage() {
  const clients = await getClients();
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Clients</h1>
        <p className="text-muted-foreground">
          Manage and view detailed information about your clients.
        </p>
      </div>
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead className="hidden sm:table-cell">Client Since</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.length > 0 ? (
              clients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={`https://picsum.photos/seed/${client.id}/100/100`} alt={client.customer_name} data-ai-hint="company logo" />
                        <AvatarFallback>{client.customer_name ? client.customer_name.charAt(0) : 'C'}</AvatarFallback>
                      </Avatar>
                      <div className="font-medium">{client.customer_name}</div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {client.startDate ? client.startDate.toLocaleDateString() : 'N/A'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/dashboard/clients/${client.id}`} passHref>
                      <Button variant="ghost" size="icon">
                        <ArrowRight className="h-4 w-4" />
                        <span className="sr-only">View Client</span>
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground">
                  No clients found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
