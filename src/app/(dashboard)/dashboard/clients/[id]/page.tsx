import { notFound } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Briefcase,
  CircleDollarSign,
  MessageSquareWarning,
  User,
  Mail,
  Phone,
  FileText,
  List,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { proxyDashboardRequest } from '@/ai/flows/dashboard-proxy';

async function getClientDetails(id: string) {
  try {
    const data = await proxyDashboardRequest({ path: `/api/dashboard/customers/${id}/comprehensive/` });
    return data;
  } catch (error) {
    console.error('Failed to fetch client details:', error);
    return null;
  }
}

const formatCurrency = (value: string | number) => {
    const numberValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numberValue)) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(numberValue);
};

export default async function ClientDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const client = await getClientDetails(params.id);

  if (!client) {
    notFound();
  }
  
  const mainContract = client.contracts?.[0];

  return (
    <div className="space-y-6">
      <Card>
          <CardHeader>
             <CardTitle className="text-3xl font-bold font-headline">{client.customer_name}</CardTitle>
          </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-6">
        {/* Contract Details */}
        {mainContract && (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Briefcase className="text-primary" />
                        Contract Details
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableBody>
                            <TableRow>
                                <TableHead>Contract Value</TableHead>
                                <TableCell>{formatCurrency(mainContract.contract_value_usd)}</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableHead>Client MRR</TableHead>
                                <TableCell>{formatCurrency(mainContract.client_mrr_usd)}</TableCell>
                            </TableRow>
                             <TableRow>
                                <TableHead>Start Date</TableHead>
                                <TableCell>{mainContract.start_date ? new Date(mainContract.start_date).toLocaleDateString() : 'N/A'}</TableCell>
                            </TableRow>
                             <TableRow>
                                <TableHead>End Date</TableHead>
                                <TableCell>{mainContract.end_date ? new Date(mainContract.end_date).toLocaleDateString() : 'N/A'}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        )}

        {/* Products */}
        {mainContract?.contract_products && mainContract.contract_products.length > 0 && (
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <List className="text-primary" />
                        Products
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Quantity</TableHead>
                                <TableHead>Unit Price</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                        {mainContract.contract_products.map((p: any) => (
                           <TableRow key={p.id}>
                               <TableCell>{p.product.name}</TableCell>
                               <TableCell>{p.product.description}</TableCell>
                               <TableCell>{p.quantity}</TableCell>
                               <TableCell>{formatCurrency(p.unit_price_usd)}</TableCell>
                           </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        )}

        {/* Financial Breakdown */}
        {mainContract && (
            <Card>
                <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <CircleDollarSign className="text-primary" />
                    Financial Breakdown
                </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                         <TableHeader>
                            <TableRow>
                                <TableHead>Billing Cycle</TableHead>
                                <TableHead>Billing Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow>
                                <TableCell className="capitalize">{mainContract.billing_cycle}</TableCell>
                                <TableCell>
                                    <Badge variant={mainContract.billing_status === 'active' ? 'default' : 'secondary'}>
                                        {mainContract.billing_status}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                    
                    <h4 className="font-semibold text-lg mt-6 mb-2">Billing Breakdown</h4>
                     <Table>
                         <TableHeader>
                            <TableRow>
                                <TableHead>Description</TableHead>
                                <TableHead>Amount (USD)</TableHead>
                                <TableHead>Percentage</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {mainContract.billing_breakdowns?.map((b: any) => (
                                <TableRow key={b.id}>
                                    <TableCell>{b.description}</TableCell>
                                    <TableCell>{formatCurrency(b.amount_usd)}</TableCell>
                                    <TableCell>{b.percentage}%</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        )}

        {/* Complaint History */}
        {client.support_tickets && client.support_tickets.length > 0 && (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <MessageSquareWarning className="text-primary" />
                        Complaint History
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Ticket Number</TableHead>
                                <TableHead>Subject</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Priority</TableHead>
                                <TableHead>Created At</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                        {client.support_tickets.map((ticket: any) => (
                            <TableRow key={ticket.id}>
                                <TableCell>{ticket.ticket_number}</TableCell>
                                <TableCell>{ticket.subject}</TableCell>
                                <TableCell>
                                    <Badge variant={ticket.status === 'resolved' ? 'default' : 'destructive'}>{ticket.status}</Badge>
                                </TableCell>
                                 <TableCell>
                                    <Badge variant={ticket.priority === 'high' ? 'destructive' : ticket.priority === 'medium' ? 'secondary' : 'default'}>{ticket.priority}</Badge>
                                </TableCell>
                                <TableCell>{ticket.created_at ? new Date(ticket.created_at).toLocaleString() : 'N/A'}</TableCell>
                            </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                     <h4 className="font-semibold text-lg mt-6 mb-2">Ticket History</h4>
                      <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Action</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Performed By</TableHead>
                                <TableHead>Date</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                        {client.support_tickets.flatMap((ticket: any) => ticket.history).map((h: any) => (
                            <TableRow key={h.id}>
                                <TableCell className="capitalize">{h.action}</TableCell>
                                <TableCell>{h.description}</TableCell>
                                <TableCell>{h.created_by}</TableCell>
                                <TableCell>{h.created_at ? new Date(h.created_at).toLocaleString() : 'N/A'}</TableCell>
                            </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        )}
        
        {/* Contact Information */}
        {client.contact_info && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="text-primary" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableBody>
                        <TableRow>
                            <TableHead>
                                 <div className="flex items-center gap-3">
                                    <User className="w-4 h-4 text-muted-foreground" />
                                    <span>Contact Name</span>
                                </div>
                            </TableHead>
                            <TableCell>{client.contact_info.contact_name}</TableCell>
                        </TableRow>
                         <TableRow>
                            <TableHead>
                                 <div className="flex items-center gap-3">
                                    <Mail className="w-4 h-4 text-muted-foreground" />
                                    <span>Email</span>
                                </div>
                            </TableHead>
                            <TableCell>{client.contact_info.email}</TableCell>
                        </TableRow>
                         <TableRow>
                            <TableHead>
                                 <div className="flex items-center gap-3">
                                    <Phone className="w-4 h-4 text-muted-foreground" />
                                    <span>Phone Number</span>
                                </div>
                            </TableHead>
                            <TableCell>{client.contact_info.phone_number}</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </CardContent>
          </Card>
        )}

      </div>
    </div>
  );
}
