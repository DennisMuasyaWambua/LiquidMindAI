import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { proxyDashboardRequest } from '@/ai/flows/dashboard-proxy';

async function getContracts() {
    try {
        const data = await proxyDashboardRequest({ path: '/api/dashboard/contracts/' });
        return data.results || [];
    } catch(e) {
        console.error("Error fetching contracts", e);
        return [];
    }
}

export default async function RenewalsPage() {
    const contracts = await getContracts();

    const upcomingRenewals = contracts
    .map((c: any) => ({...c, renewalDateObj: c.end_date ? new Date(c.end_date) : null}))
    .filter((c: any) => c.renewalDateObj && c.renewalDateObj > new Date())
    .sort((a: any,b: any) => a.renewalDateObj.getTime() - b.renewalDateObj.getTime());


  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Proactive Renewal Management</h1>
        <p className="text-muted-foreground">
          Track upcoming renewals and associated client risk scores to boost retention.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming Renewals</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Renewal Date</TableHead>
                <TableHead>Days Left</TableHead>
                <TableHead>Contract Value</TableHead>
                <TableHead>Risk Score</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {upcomingRenewals.map((contract: any) => {
                if (!contract.renewalDateObj) return null;
                const daysLeft = Math.ceil((contract.renewalDateObj.getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                const riskScore = (contract.customer_id % 100) + 1;
                return (
                <TableRow key={contract.id}>
                  <TableCell className="font-medium">{contract.customer_name}</TableCell>
                  <TableCell>{contract.renewalDateObj.toLocaleDateString()}</TableCell>
                  <TableCell>
                    <span className={cn(daysLeft < 30 ? 'text-red-600 font-bold' : daysLeft < 90 ? 'text-yellow-600 font-semibold' : '')}>
                      {daysLeft} days
                    </span>
                  </TableCell>
                  <TableCell>
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(contract.contract_value)}
                  </TableCell>
                  <TableCell>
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
                   <TableCell>
                    <Link href={`/dashboard/clients/${contract.customer_id}`}>
                      <Button variant="outline" size="sm">View Client</Button>
                    </Link>
                  </TableCell>
                </TableRow>
              )})}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
