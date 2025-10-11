'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { financialData } from '@/lib/data';
import { financialAnomalyDetection, type FinancialAnomalyDetectionOutput } from '@/ai/flows/financial-anomaly-detection';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type ClientSummary = {
  id: string;
  customer_name: string;
}

function TransactionTable({ data }: { data: string }) {
  if (!data || data.trim() === '') {
    return <p className="text-sm text-muted-foreground text-center py-4">No transaction data available for this client.</p>;
  }
  const rows = data.trim().split('\n');
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">No transaction data to display.</p>;
  }
  const headers = rows.length > 0 ? rows[0].split(',') : [];
  const body = rows.length > 1 ? rows.slice(1).map(row => row.split(',')) : [];

  return (
    <ScrollArea className="h-[200px] rounded-md border">
        <Table>
            <TableHeader>
                <TableRow>
                    {headers.map(header => <TableHead key={header}>{header.trim()}</TableHead>)}
                </TableRow>
            </TableHeader>
            <TableBody>
              {body.length > 0 ? (
                body.map((row, i) => (
                    <TableRow key={i}>
                        {row.map((cell, j) => <TableCell key={j}>{cell.trim()}</TableCell>)}
                    </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={headers.length} className="text-center">No transactions found.</TableCell>
                </TableRow>
              )}
            </TableBody>
        </Table>
    </ScrollArea>
  );
}

export default function FinancePage() {
  const [clients, setClients] = useState<ClientSummary[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [transactionData, setTransactionData] = useState<string>('');
  const [isFetchingClients, setIsFetchingClients] = useState(true);
  const [isFetchingTransactions, setIsFetchingTransactions] = useState(false);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<FinancialAnomalyDetectionOutput | null>(null);

  useEffect(() => {
    async function fetchClients() {
      setIsFetchingClients(true);
      try {
        const res = await fetch('https://whatsappinventoryragbot-production.up.railway.app/api/dashboard/customers/');
        const data = await res.json();
        setClients(data.results || []);
      } catch (error) {
        console.error("Failed to fetch clients for finance page", error);
      } finally {
        setIsFetchingClients(false);
      }
    }
    fetchClients();
  }, []);
  
  useEffect(() => {
    async function fetchComprehensiveData() {
      if (!selectedClientId) {
        setTransactionData('');
        return;
      };

      setIsFetchingTransactions(true);
      setTransactionData('');
      setAnalysisResult(null);

      try {
        const res = await fetch(`https://whatsappinventoryragbot-production.up.railway.app/api/dashboard/customers/${selectedClientId}/comprehensive/`);
        if (!res.ok) {
            throw new Error(`Failed to fetch comprehensive data. Status: ${res.status}`);
        }
        // Assuming the comprehensive data is a CSV string in a 'financial_data_csv' field
        const data = await res.json();
        setTransactionData(data.financial_data_csv || '');
      } catch (error) {
        console.error("Error fetching comprehensive data:", error);
        setTransactionData('');
      } finally {
        setIsFetchingTransactions(false);
      }
    }
    fetchComprehensiveData();
  }, [selectedClientId]);

  const handleAnalyze = async () => {
    if (!transactionData) return;
    setIsLoadingAnalysis(true);
    setAnalysisResult(null);
    try {
      const result = await financialAnomalyDetection({
        financialData: transactionData,
        dataDescription: "A CSV of financial transactions with columns: Date, Amount, Vendor, Category, Status.",
      });
      setAnalysisResult(result);
    } catch (error) {
      console.error("Error analyzing data:", error);
    } finally {
      setIsLoadingAnalysis(false);
    }
  };
  
  const chartConfig = {
    profit: {
      label: "Profit",
      color: "hsl(var(--chart-1))",
    },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Financial Optimization</h1>
        <p className="text-muted-foreground">
          Real-time dashboards and AI-powered anomaly flagging for better financial planning.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Financial Health Dashboard</CardTitle>
          <CardDescription>Monthly Revenue, Expenses, and Profit</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="min-h-[200px] w-full h-[350px]">
            <BarChart accessibilityLayer data={financialData.profit}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${value / 1000}k`}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent />}
              />
              <Bar dataKey="profit" fill="var(--color-profit)" radius={4} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>AI-Powered Anomaly Detection</CardTitle>
          <CardDescription>
            Select a client to view their transaction history, then use the AI to find potential anomalies.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Select onValueChange={setSelectedClientId} disabled={isFetchingClients}>
              <SelectTrigger className="w-full sm:w-[280px]">
                <SelectValue placeholder={isFetchingClients ? "Loading clients..." : "Select a client"} />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.customer_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleAnalyze} disabled={isLoadingAnalysis || isFetchingTransactions || !transactionData}>
              <Sparkles className="mr-2 h-4 w-4" />
              {isLoadingAnalysis ? 'Analyzing...' : 'Find Anomalies'}
            </Button>
          </div>

          {isFetchingTransactions ? (
            <div className="space-y-2 pt-4">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : (
            <TransactionTable data={transactionData} />
          )}

        </CardContent>
      </Card>

      {isLoadingAnalysis && (
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-4">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full mt-4" />
              <Skeleton className="h-4 w-2/3" />
          </CardContent>
        </Card>
      )}

      {analysisResult && (
        <Card className="bg-amber-50 border-amber-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-900">
              <AlertTriangle className="text-accent" />
              Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-amber-800">
            <div>
              <h3 className="font-semibold text-lg mb-2">Detected Anomalies</h3>
              <p className="text-sm">{analysisResult.anomalies}</p>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Summary</h3>
              <p className="text-sm">{analysisResult.summary}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
