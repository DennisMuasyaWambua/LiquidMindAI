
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
  clientSince: string | null;
};

async function getClients(): Promise<Client[]> {
  try {
    const customersResponse = await proxyDashboardRequest({ path: '/api/dashboard/customers/' });
    const customers = customersResponse.results;

    if (!customers || !Array.isArray(customers)) {
      console.error('Unexpected API response structure for customers:', customersResponse);
      return [];
    }
    
    const clientPromises = customers.map(async (customer: any) => {
        if (!customer || !customer.id) {
            console.warn('Skipping customer with missing ID', customer);
            return null;
        }

        try {
            const comprehensiveData = await proxyDashboardRequest({ path: `/api/dashboard/customers/${customer.id}/comprehensive/` });
            
            let earliestStartDate: Date | null = null;
            if (comprehensiveData.contracts && Array.isArray(comprehensiveData.contracts)) {
                for (const contract of comprehensiveData.contracts) {
                    if (contract.start_date) {
                        const startDate = new Date(contract.start_date);
                        if (!earliestStartDate || startDate < earliestStartDate) {
                            earliestStartDate = startDate;
                        }
                    }
                }
            }

            return {
                id: customer.id,
                name: customer.customer_name,
                clientSince: earliestStartDate ? earliestStartDate.toISOString() : customer.created_at,
            };
        } catch (error) {
            console.error(`Failed to fetch comprehensive data for client ${customer.id}`, error);
            // Fallback to basic customer data if comprehensive fetch fails
            return {
                id: customer.id,
                name: customer.customer_name,
                clientSince: customer.created_at, 
            };
        }
    });

    const clients = (await Promise.all(clientPromises)).filter((client): client is Client => client !== null);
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
                  No clients found or there was an error fetching data.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
