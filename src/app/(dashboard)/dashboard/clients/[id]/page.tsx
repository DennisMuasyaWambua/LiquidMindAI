
import { notFound } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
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
  BrainCircuit,
  FileText,
  User,
  Mail,
  Phone,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { predictUpsellCrossSell } from '@/ai/flows/upsell-cross-sell-predictions';

async function getClientDetails(id: string) {
  try {
    const res = await fetch(
      `https://whatsappinventoryragbot-production.up.railway.app/api/dashboard/customers/${id}/`
    );
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error('Failed to fetch client details:', error);
    return null;
  }
}

async function AIEnhancedInsights({ client }: { client: any }) {
  // Constructing a simplified client data object for the AI flow
  const clientDataForAI = {
    products: client.contracts?.map((c: any) => c.service) ?? [],
    paymentHistory: `Client has ${
      client.contracts?.filter((c: any) => c.billing_status === 'paid').length
    } paid contracts.`,
    recentIssues:
      client.tickets?.map(
        (t: any) => `${t.title} (Priority: ${t.priority}, Status: ${t.status})`
      ) ?? [],
  };

  const predictions = await predictUpsellCrossSell({
    clientData: JSON.stringify(clientDataForAI),
    currentProducts:
      client.contracts?.map((c: any) => c.service).join(', ') ?? '',
    businessGoals: 'Increase efficiency and reduce operational costs.',
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BrainCircuit className="text-primary" />
          AI-Powered Insights
        </CardTitle>
        <CardDescription>
          Actionable recommendations based on client data and usage patterns.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="font-semibold mb-2">Upsell Opportunities</h4>
          {predictions.upsellOpportunities.length > 0 ? (
            <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
              {predictions.upsellOpportunities.map((opp, i) => (
                <li key={`up-${i}`}>{opp}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              No specific upsell opportunities identified.
            </p>
          )}
        </div>
        <div>
          <h4 className="font-semibold mb-2">Cross-sell Opportunities</h4>
          {predictions.crossSellOpportunities.length > 0 ? (
            <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
              {predictions.crossSellOpportunities.map((opp, i) => (
                <li key={`cross-${i}`}>{opp}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              No specific cross-sell opportunities identified.
            </p>
          )}
        </div>
        <div>
          <h4 className="font-semibold mb-2">Reasoning</h4>
          <p className="text-sm text-muted-foreground italic">
            "{predictions.reasoning}"
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default async function ClientDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const client = await getClientDetails(params.id);

  if (!client) {
    notFound();
  }

  const riskScore = (client.id % 100) + 1; // Placeholder for risk score

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20 border-2 border-primary">
            <AvatarImage
              src={`https://picsum.photos/seed/${client.id}/100/100`}
              alt={client.customer_name}
              data-ai-hint="company logo"
            />
            <AvatarFallback className="text-2xl">
              {client.customer_name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-bold font-headline">
              {client.customer_name}
            </h1>
            <p className="text-muted-foreground">{client.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Risk Score</p>
            <p
              className={cn(
                'text-2xl font-bold',
                riskScore > 70
                  ? 'text-red-500'
                  : riskScore > 40
                  ? 'text-yellow-500'
                  : 'text-green-500'
              )}
            >
              {riskScore}%
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                <Briefcase className="inline-block mr-2 text-primary" />
                Products & Services
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Value (USD)</TableHead>
                    <TableHead>MRR (USD)</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {client.contracts?.map((contract: any) => (
                    <TableRow key={contract.id}>
                      <TableCell className="font-medium">
                        {contract.service}
                      </TableCell>
                      <TableCell>
                        {new Intl.NumberFormat('en-US', {
                          style: 'currency',
                          currency: 'USD',
                        }).format(contract.contract_value)}
                      </TableCell>
                      <TableCell>
                        {new Intl.NumberFormat('en-US', {
                          style: 'currency',
                          currency: 'USD',
                        }).format(contract.mrr)}
                      </TableCell>
                      <TableCell>
                        {new Date(contract.start_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {new Date(contract.end_date).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                <CircleDollarSign className="inline-block mr-2 text-primary" />
                Financial Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Contract</TableHead>
                    <TableHead>Billing Cycle</TableHead>
                    <TableHead>Billing Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {client.contracts?.map((contract: any) => (
                    <TableRow key={contract.id}>
                      <TableCell>{contract.service}</TableCell>
                      <TableCell>{contract.billing_cycle}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            contract.billing_status === 'paid'
                              ? 'default'
                              : contract.billing_status === 'overdue'
                              ? 'destructive'
                              : 'secondary'
                          }
                          className={cn(
                            contract.billing_status === 'paid' &&
                              'bg-green-100 text-green-800'
                          )}
                        >
                          {contract.billing_status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                <MessageSquareWarning className="inline-block mr-2 text-primary" />
                Complaint History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {client.tickets?.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ticket Number</TableHead>
                      <TableHead>Summary</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {client.tickets.map((ticket: any) => (
                      <TableRow key={ticket.id}>
                        <TableCell className="font-medium">
                          #{ticket.id}
                        </TableCell>
                        <TableCell>{ticket.title}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              ticket.status === 'Resolved'
                                ? 'default'
                                : ticket.status === 'Open'
                                ? 'destructive'
                                : 'secondary'
                            }
                            className={cn(
                              ticket.status === 'Resolved' &&
                                'bg-green-100 text-green-800',
                              ticket.status === 'In Progress' &&
                                'bg-blue-100 text-blue-800'
                            )}
                          >
                            {ticket.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(ticket.created_at).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No issues reported. Great!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                <User className="inline-block mr-2 text-primary" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">{client.customer_name}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">{client.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">{client.phone_number || 'N/A'}</span>
              </div>
            </CardContent>
          </Card>
          <AIEnhancedInsights client={client} />
        </div>
      </div>
    </div>
  );
}
