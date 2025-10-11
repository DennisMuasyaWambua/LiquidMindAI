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

async function getClientsFromContracts() {
  try {
    const data = await proxyDashboardRequest({ path: '/api/dashboard/contracts/' });
    
    // To avoid duplicates, we can create a map of clients
    const clientsMap = new Map();
    (data.results || []).forEach((contract: any) => {
      if (!clientsMap.has(contract.customer_id)) {
        clientsMap.set(contract.customer_id, {
          id: contract.customer_id,
          customer_name: contract.customer_name,
          contract_start_date: contract.start_date,
        });
      }
    });
    return Array.from(clientsMap.values());

  } catch (error) {
    console.error('Error fetching clients from contracts:', error);
    return [];
  }
}

export default async function ClientsPage() {
  const clients = await getClientsFromContracts();
  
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
              clients.map((client: any, index: number) => (
                <TableRow key={`${client.id}-${index}`}>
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
                    {client.contract_start_date ? new Date(client.contract_start_date).toLocaleDateString() : 'N/A'}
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
