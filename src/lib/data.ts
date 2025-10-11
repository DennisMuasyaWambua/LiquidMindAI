export type Product = {
  name: string;
  type: 'Software' | 'Service';
  status: 'Active' | 'Inactive';
};

export type Payment = {
  id: string;
  amount: number;
  date: string;
  status: 'Paid' | 'Due' | 'Overdue';
};

export type Issue = {
  id: string;
  summary: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  reportedDate: string;
  priority: 'High' | 'Medium' | 'Low';
};

export type Client = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  company: string;
  role: string;
  renewalDate: string;
  contractValue: number;
  riskScore: number; // 0-100
  products: Product[];
  paymentHistory: Payment[];
  issues: Issue[];
};

// The 'clients' array is now deprecated and will be removed in a future update.
// Data is now fetched from the API.
export const clients: Client[] = [];

export const financialData = {
  revenue: [
    { month: 'Jan', revenue: 150500 },
    { month: 'Feb', revenue: 145300 },
    { month: 'Mar', revenue: 162400 },
    { month: 'Apr', revenue: 158900 },
    { month: 'May', revenue: 175100 },
    { month: 'Jun', revenue: 180200 },
    { month: 'Jul', revenue: 195600 },
  ],
  expenses: [
    { month: 'Jan', expenses: 80000 },
    { month: 'Feb', expenses: 82500 },
    { month: 'Mar', expenses: 85000 },
    { month: 'Apr', expenses: 83000 },
    { month: 'May', expenses: 92000 },
    { month: 'Jun', expenses: 95000 },
    { month: 'Jul', expenses: 98000 },
  ],
  profit: [
    { month: 'Jan', profit: 70500 },
    { month: 'Feb', profit: 62800 },
    { month: 'Mar', profit: 77400 },
    { month: 'Apr', profit: 75900 },
    { month: 'May', profit: 83100 },
    { month: 'Jun', profit: 85200 },
    { month: 'Jul', profit: 97600 },
  ],
};

export const sampleTransactionData = `Date,Amount,Vendor,Category,Status
2024-07-01,-15000.00,"AWS","Cloud Services","Processed"
2024-07-01,-2500.00,"Slack","Communication","Processed"
2024-07-02,-850.00,"Figma","Design Tools","Processed"
2024-07-03,25000.00,"Innovate Corp","Invoice Payment","Completed"
2024-07-04,-120.00,"Office Supplies Co.","Office Supplies","Processed"
2024-07-05,-500000.00,"DataCenter Hosting","Infrastructure","Flagged"
2024-07-06,15000.00,"Synergy Ltd","Invoice Payment","Completed"
2024-07-07,-3200.00,"Marketing Agency X","Marketing","Processed"
`;

export type ClientData = {
  products: string[],
  paymentHistory: string,
  recentIssues: string[],
  futureNeeds: string,
};

// This function is now deprecated and will be removed in a future update.
// AI insight data should be constructed from the live API response.
export function getClientDataForAI(clientId: string): ClientData | null {
  const client = clients.find(c => c.id === clientId);
  if (!client) return null;

  return {
    products: client.products.map(p => p.name),
    paymentHistory: client.paymentHistory.every(p => p.status === 'Paid') ? 'All payments are up to date.' : 'Some payments are due or overdue.',
    recentIssues: client.issues.map(i => `${i.summary} (Priority: ${i.priority}, Status: ${i.status})`),
    futureNeeds: client.riskScore > 50 ? 'Client is at risk of churn, focus on retention.' : 'Client is stable, potential for upsell to premium services.',
  }
}
