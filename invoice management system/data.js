const invoices = [
    {
        id: '404-002',
        dueDate: 'In 2 days',
        status: 'Unsent',
        amount: '80,770.00',
        avatar: 'https://i.pravatar.cc/150?img=11',
        company: 'OceanTech',
        customerName: 'David Smith',
        customerRole: 'CTO OceanTech Inc.',
        items: [
            { val: '₹40,000.00', name: 'UI/UX Design' },
            { val: '₹40,770.00', name: 'Frontend Dev' }
        ],
        subTotal: '₹80,770.00',
        total: '₹80,770.00',
        balanceDue: '₹80,770.00'
    },
    {
        id: '426-001',
        dueDate: 'In 4 days',
        status: 'Viewed',
        amount: '27,114.00',
        avatar: 'https://i.pravatar.cc/150?img=12',
        company: 'Stark Ind.',
        customerName: 'Tony Stark',
        customerRole: 'CEO Stark Ind.',
        items: [
            { val: '₹27,114.00', name: 'Consulting' }
        ],
        subTotal: '₹27,114.00',
        total: '₹27,114.00',
        balanceDue: '₹27,114.00'
    },
    {
        id: '427-012',
        dueDate: 'In 5 days',
        status: 'Unsent',
        amount: '53,154.00',
        avatar: 'https://i.pravatar.cc/150?img=5',
        company: 'BlueRock',
        companyIcon: 'ph-gem',
        customerName: 'Maria Jones',
        customerRole: 'CEO BlueRock Pvt Ltd.',
        items: [
            { val: '₹10,630.80', name: 'Concept Development' },
            { val: '₹31,892.40', name: 'CRM Development' },
            { val: '₹10,630.80', name: 'CRM Integration' }
        ],
        subTotal: '₹53,154.00',
        total: '₹53,154.00',
        balanceDue: '₹53,154.00'
    },
    {
        id: '424-112',
        dueDate: 'In 16 days',
        status: 'Viewed',
        amount: '61,223.00',
        avatar: 'https://i.pravatar.cc/150?img=14',
        company: 'Globex',
        customerName: 'Hank Scorpio',
        customerRole: 'Founder Globex',
        items: [
            { val: '₹61,223.00', name: 'Server Architecture' }
        ],
        subTotal: '₹61,223.00',
        total: '₹61,223.00',
        balanceDue: '₹61,223.00'
    },
    {
        id: '417-020',
        dueDate: 'In 19 days',
        status: 'Viewed',
        amount: '7,311.00',
        avatar: 'https://i.pravatar.cc/150?img=15',
        company: 'Initech',
        customerName: 'Peter Gibbons',
        customerRole: 'Lead Dev Initech',
        items: [
            { val: '₹7,311.00', name: 'Software Update' }
        ],
        subTotal: '₹7,311.00',
        total: '₹7,311.00',
        balanceDue: '₹7,311.00'
    }
];
