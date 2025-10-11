import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

async function getClients() {
  try {
    const res = await fetch(
      'https://whatsappinventoryragbot-production.up.railway.app/api/dashboard/customers/',
      { next: { revalidate: 60 } }
    );
    if (!res.ok) {
      console.error('Failed to fetch clients');
      return [];
    }
    const data = await res.json();
    return data.results || [];
  } catch (error) {
    console.error('Error fetching clients:', error);
    return [];
  }
}

export default async function ClientsPage() {
  const clients = await getClients();

  const getRiskScore = (id: number) => (id % 100) + 1;

  const formatCurrency = (value: string | number) => {
    const numberValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numberValue)) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numberValue);
  };
  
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
              <TableHead className="hidden sm:table-cell">Status</TableHead>
              <TableHead className="hidden md:table-cell">Total Value</TableHead>
              <TableHead className="hidden md:table-cell">Risk Score</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map((client: any) => {
              const riskScore = getRiskScore(client.id);
              return (
              <TableRow key={client.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={`https://picsum.photos/seed/${client.id}/100/100`} alt={client.customer_name} data-ai-hint="company logo" />
                      <AvatarFallback>{client.customer_name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="font-medium">{client.customer_name}</div>
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                   <Badge variant={client.status === 'Active' ? 'default' : 'secondary'}>{client.status}</Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {formatCurrency(client.total_contract_value)}
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <Badge
                    variant={riskScore > 70 ? 'destructive' : riskScore > 40 ? 'secondary' : 'default'}
                    className={cn(
                        riskScore > 70 ? 'bg-red-100 text-red-800' :
                        riskScore > 40 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                    )}
                  >
                    {riskScore}%
                  </Badge>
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
            )})}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
