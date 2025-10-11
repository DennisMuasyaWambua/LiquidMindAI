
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

type Client = {
  id: string;
  name: string;
  clientSince: string;
};

async function getClients(): Promise<Client[]> {
  try {
    const contractsData = await proxyDashboardRequest({ path: '/api/dashboard/contracts/' });
    
    if (!contractsData.results || !Array.isArray(contractsData.results)) {
      console.error('Unexpected API response structure for contracts:', contractsData);
      return [];
    }
    
    const clientMap = new Map<string, { id: string; name: string; clientSince: Date }>();

    for (const contract of contractsData.results) {
      if (!contract.customer_id || !contract.customer_name || !contract.start_date) {
        continue;
      }

      const contractStartDate = new Date(contract.start_date);
      const existingClient = clientMap.get(contract.customer_id);

      if (!existingClient || contractStartDate < existingClient.clientSince) {
        clientMap.set(contract.customer_id, {
          id: contract.customer_id,
          name: contract.customer_name,
          clientSince: contractStartDate,
        });
      }
    }
    
    const clients = Array.from(clientMap.values()).map(client => ({
      ...client,
      clientSince: client.clientSince.toISOString(),
    }));

    return clients;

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
                        <AvatarImage src={`https://picsum.photos/seed/${client.id}/100/100`} alt={client.name} data-ai-hint="company logo" />
                        <AvatarFallback>{client.name ? client.name.charAt(0) : 'C'}</AvatarFallback>
                      </Avatar>
                      <div className="font-medium">{client.name}</div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {client.clientSince ? new Date(client.clientSince).toLocaleDateString() : 'N/A'}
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
