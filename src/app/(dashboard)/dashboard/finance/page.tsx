'use client';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { financialData, sampleTransactionData } from '@/lib/data';
import { financialAnomalyDetection, type FinancialAnomalyDetectionOutput } from '@/ai/flows/financial-anomaly-detection';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';

function TransactionTable({ data }: { data: string }) {
  const rows = data.trim().split('\n');
  if (rows.length === 0) {
    return <p>No transaction data available.</p>;
  }
  const headers = rows[0].split(',');
  const body = rows.length > 1 ? rows.slice(1).map(row => row.split(',')) : [];

  return (
    <ScrollArea className="h-[200px] rounded-md border">
        <Table>
            <TableHeader>
                <TableRow>
                    {headers.map(header => <TableHead key={header}>{header}</TableHead>)}
                </TableRow>
            </TableHeader>
            <TableBody>
                {body.map((row, i) => (
                    <TableRow key={i}>
                        {row.map((cell, j) => <TableCell key={j}>{cell}</TableCell>)}
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    </ScrollArea>
  );
}

export default function FinancePage() {
  const [dataToAnalyze, setDataToAnalyze] = useState(sampleTransactionData);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<FinancialAnomalyDetectionOutput | null>(null);

  const handleAnalyze = async () => {
    setIsLoading(true);
    setAnalysisResult(null);
    try {
      const result = await financialAnomalyDetection({
        financialData: dataToAnalyze,
        dataDescription: "A CSV of financial transactions with columns: Date, Amount, Vendor, Category, Status.",
      });
      setAnalysisResult(result);
    } catch (error) {
      console.error("Error analyzing data:", error);
    } finally {
      setIsLoading(false);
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
          <div className="h-[350px] w-full">
             <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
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
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>AI-Powered Anomaly Detection</CardTitle>
          <CardDescription>
            The table below shows sample transaction data. Click the button to have the AI identify potential anomalies from this data.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <TransactionTable data={dataToAnalyze} />
          <Button onClick={handleAnalyze} disabled={isLoading}>
            <Sparkles className="mr-2 h-4 w-4" />
            {isLoading ? 'Analyzing...' : 'Find Anomalies'}
          </Button>
        </CardContent>
      </Card>

      {isLoading && (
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
