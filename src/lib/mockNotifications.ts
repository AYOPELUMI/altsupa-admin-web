// Shared mock notifications used by list and detail pages
export const mockNotifications = [
  {
    id: 'NOT-001',
    title: 'New Loan Application Submitted',
    message: 'John Doe has submitted a new personal loan application for $50,000. Review required.',
    type: 'info',
    priority: 'high',
    read: false,
    timestamp: '2024-01-21T10:30:00Z',
    category: 'loan_application',
    relatedId: 'LR-2024-001',
    sender: 'System'
  },
  {
    id: 'NOT-002',
    title: 'Loan Application Approved',
    message: 'Business loan application BL-2024-015 has been approved and is ready for disbursement.',
    type: 'success',
    priority: 'medium',
    read: true,
    timestamp: '2024-01-21T09:15:00Z',
    category: 'loan_approval',
    relatedId: 'BL-2024-015',
    sender: 'Sarah Johnson'
  },
  {
    id: 'NOT-003',
    title: 'KYC Documents Required',
    message: 'User Alice Johnson needs to submit additional KYC documents to complete verification.',
    type: 'warning',
    priority: 'high',
    read: false,
    timestamp: '2024-01-21T08:45:00Z',
    category: 'kyc',
    relatedId: 'USR-001',
    sender: 'Compliance Team'
  },
  {
    id: 'NOT-004',
    title: 'Payment Overdue',
    message: 'Payment for loan LN-2024-088 is overdue by 5 days. Immediate action required.',
    type: 'error',
    priority: 'high',
    read: false,
    timestamp: '2024-01-21T07:20:00Z',
    category: 'payment',
    relatedId: 'LN-2024-088',
    sender: 'Collections Team'
  },
  {
    id: 'NOT-005',
    title: 'New Vendor Registration',
    message: 'FastCash Financial has registered as a new vendor and requires approval.',
    type: 'info',
    priority: 'medium',
    read: true,
    timestamp: '2024-01-20T16:30:00Z',
    category: 'vendor',
    relatedId: 'VND-055',
    sender: 'System'
  },
  {
    id: 'NOT-006',
    title: 'System Maintenance Scheduled',
    message: 'Scheduled maintenance will occur on January 25th from 2:00 AM to 4:00 AM EST.',
    type: 'info',
    priority: 'low',
    read: true,
    timestamp: '2024-01-20T14:00:00Z',
    category: 'system',
    relatedId: null,
    sender: 'IT Department'
  },
  // Add extra generated mock items
  ...Array.from({ length: 44 }, (_, i) => ({
    id: `NOT-${String(i + 7).padStart(3, '0')}`,
    title: `Notification ${i + 7}`,
    message: `This is a sample notification message for notification ${i + 7}. It contains important information.`,
    type: ['info', 'success', 'warning', 'error'][i % 4],
    priority: ['high', 'medium', 'low'][i % 3],
    read: Math.random() > 0.5,
    timestamp: new Date(2024, 0, Math.floor(Math.random() * 21) + 1, Math.floor(Math.random() * 24), Math.floor(Math.random() * 60)).toISOString(),
    category: ['loan_application', 'loan_approval', 'kyc', 'payment', 'vendor', 'system'][i % 6],
    relatedId: `REL-${String(i + 7).padStart(3, '0')}`,
    sender: ['System', 'Sarah Johnson', 'Compliance Team', 'Collections Team', 'IT Department'][i % 5]
  }))
];

export function findNotificationById(id: string) {
  return mockNotifications.find(n => n.id === id) || null;
}
