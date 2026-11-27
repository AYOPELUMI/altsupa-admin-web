// Shared mock app users used for development/demo.
export const mockAppUsers = [
  {
    id: 'USR-001',
    name: 'Alice Johnson',
    email: 'alice.johnson@email.com',
    phone: '+1 (555) 123-4567',
    address: '123 Main St, New York, NY 10001',
    status: 'verified',
    registrationDate: '2024-01-10',
    lastLogin: '2024-01-20',
    kycStatus: 'completed',
    creditScore: 750,
    totalLoans: 2,
    activeLoans: 1,
    deviceInfo: 'iPhone 14 Pro',
    appVersion: '2.1.0',
    location: 'New York, NY'
  },
  {
    id: 'USR-002',
    name: 'Bob Smith',
    email: 'bob.smith@email.com',
    phone: '+1 (555) 987-6543',
    address: '456 Oak Ave, Los Angeles, CA 90210',
    status: 'pending',
    registrationDate: '2024-01-15',
    lastLogin: '2024-01-19',
    kycStatus: 'pending',
    creditScore: 680,
    totalLoans: 0,
    activeLoans: 0,
    deviceInfo: 'Samsung Galaxy S23',
    appVersion: '2.1.0',
    location: 'Los Angeles, CA'
  },
  {
    id: 'USR-003',
    name: 'Carol Davis',
    email: 'carol.davis@email.com',
    phone: '+1 (555) 456-7890',
    address: '789 Pine Rd, Chicago, IL 60601',
    status: 'suspended',
    registrationDate: '2023-12-20',
    lastLogin: '2024-01-18',
    kycStatus: 'completed',
    creditScore: 620,
    totalLoans: 3,
    activeLoans: 0,
    deviceInfo: 'iPhone 13',
    appVersion: '2.0.5',
    location: 'Chicago, IL'
  },
  {
    id: 'USR-004',
    name: 'David Wilson',
    email: 'david.wilson@email.com',
    phone: '+1 (555) 321-0987',
    address: '321 Elm St, Miami, FL 33101',
    status: 'verified',
    registrationDate: '2024-01-05',
    lastLogin: '2024-01-21',
    kycStatus: 'completed',
    creditScore: 720,
    totalLoans: 1,
    activeLoans: 1,
    deviceInfo: 'Google Pixel 8',
    appVersion: '2.1.0',
    location: 'Miami, FL'
  },
  {
    id: 'USR-005',
    name: 'Eva Brown',
    email: 'eva.brown@email.com',
    phone: '+1 (555) 654-3210',
    address: '654 Maple Dr, Boston, MA 02101',
    status: 'pending',
    registrationDate: '2024-01-18',
    lastLogin: '2024-01-20',
    kycStatus: 'documents_required',
    creditScore: 0,
    totalLoans: 0,
    activeLoans: 0,
    deviceInfo: 'iPhone 15',
    appVersion: '2.1.0',
    location: 'Boston, MA'
  }
];

// Additional programmatically generated users for local testing
for (let i = 6; i <= 50; i++) {
  mockAppUsers.push({
    id: `USR-${String(i).padStart(3, '0')}`,
    name: `User ${i}`,
    email: `user${i}@email.com`,
    phone: `+1 (555) ${100 + (i % 900)}-${1000 + i}`,
    address: `${i} Example St, City, ST 00000`,
    status: ['verified', 'pending', 'suspended'][i % 3],
    registrationDate: '2024-01-10',
    lastLogin: '2024-01-20',
    kycStatus: ['completed', 'pending', 'documents_required'][i % 3],
    creditScore: 600 + (i % 200),
    totalLoans: i % 5,
    activeLoans: i % 3,
    deviceInfo: 'Device',
    appVersion: '2.1.0',
    location: 'City'
  });
}

export default mockAppUsers;
