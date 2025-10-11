import { StatCard } from '@/components/dashboard/StatCard';
import {
  Users,
  FileText,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight } from 'lucide-react';

async function getDashboardSummary() {
  try {
    const res = await fetch(
      'https://whatsappinventoryragbot-production.up.railway.app/api/dashboard/summary/',
      { next: { revalidate: 60 } } // Revalidate every 60 seconds
    );
    if (!res.ok) {
      console.error('Failed to fetch dashboard summary');
      return null;
    }
    return res.json();
  } catch (error) {
    console.error('Error fetching dashboard summary:', error);
    return null;
  }
}

async function getRecentClients() {
  try {
    const res = await fetch(
      'https://whatsappinventoryragbot-production.up.railway.app/api/dashboard/customers/?page_size=5',
      { next: { revalidate: 60 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return data.results || [];
  } catch (error) {
    console.error('Error fetching recent clients:', error);
    return [];
  }
}

export default async function DashboardPage() {
  const summary = await getDashboardSummary();
  const recentClients = await getRecentClients();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">
          Welcome Back, Admin!
        </h1>
        <p className="text-muted-foreground">
          Here's a snapshot of your business performance.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Clients"
          value={summary?.customer_count?.toString() ?? 'N/A'}
          icon={Users}
          period="All-time"
        />
        <StatCard
          title="Active Contracts"
          value={summary?.active_contracts?.toString() ?? 'N/A'}
          icon={FileText}
          period="Currently active"
        />
        <StatCard
          title="Open Tickets"
          value={summary?.open_tickets?.toString() ?? 'N/A'}
          icon={AlertTriangle}
          period="Needs attention"
        />
        <StatCard
          title="Total Contract Value"
          value={summary ? formatCurrency(summary.total_contract_value_usd) : 'N/A'}
          icon={TrendingUp}
          period="All-time"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Clients</CardTitle>
              <CardDescription>
                A look at the newest clients added.
              </CardDescription>
            </div>
            <Link href="/dashboard/clients" passHref>
              <Button variant="outline">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentClients.length > 0 ? (
                recentClients.map((client: any) => (
                  <div
                    key={client.id}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="font-medium">{client.customer_name}</p>
                        <p className="text-sm text-muted-foreground">
                          {client.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                       <Badge variant="secondary" className="hidden sm:inline-flex">{client.status}</Badge>
                      <Link href={`/dashboard/clients/${client.id}`} passHref>
                        <Button variant="ghost" size="icon">
                          <ArrowRight className="h-4 w-4" />
                          <span className="sr-only">View Client</span>
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">
                  No recent clients found.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
