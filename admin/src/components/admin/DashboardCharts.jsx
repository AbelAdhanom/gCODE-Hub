import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

// Sample data for charts
const contentDistributionData = [
  { name: 'Products', value: 45, color: '#8b5cf6' },
  { name: 'Services', value: 32, color: '#10b981' },
  { name: 'Vacancies', value: 28, color: '#f59e0b' },
  { name: 'Events', value: 18, color: '#0ea5e9' },
];

const contentTypeData = [
  { type: 'Products', count: 45, published: 40, draft: 5 },
  { type: 'Services', count: 32, published: 30, draft: 2 },
  { type: 'Vacancies', count: 28, published: 25, draft: 3 },
  { type: 'Events', count: 18, published: 18, draft: 0 },
  { type: 'News', count: 12, published: 12, draft: 0 },
];

const activityData = [
  { date: 'Mon', applications: 12, submissions: 8, views: 45 },
  { date: 'Tue', applications: 19, submissions: 12, views: 58 },
  { date: 'Wed', applications: 15, submissions: 9, views: 52 },
  { date: 'Thu', applications: 25, submissions: 15, views: 68 },
  { date: 'Fri', applications: 22, submissions: 18, views: 72 },
  { date: 'Sat', applications: 8, submissions: 5, views: 30 },
  { date: 'Sun', applications: 5, submissions: 3, views: 20 },
];

const customTooltip = ({ active, payload }) => {
  if (active && payload && payload[0]) {
    return (
      <div style={{
        background: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '8px 12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
      }}>
        <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600, color: '#030359' }}>
          {payload[0].payload.name || payload[0].payload.date || payload[0].name}
        </p>
        <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: payload[0].color }}>
          {payload[0].name}: {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

export function ContentDistributionChart() {
  return (
    <div className="chart-card">
      <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#030359', marginBottom: 20 }}>
        Content Distribution
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={contentDistributionData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {contentDistributionData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => `${value} items`} />
        </PieChart>
      </ResponsiveContainer>
      <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
        {contentDistributionData.map((item) => (
          <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: item.color }}></div>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{item.name}: {item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContentTypeBarChart() {
  return (
    <div className="chart-card">
      <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#030359', marginBottom: 20 }}>
        Content Status Overview
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={contentTypeData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="type" stroke="#94a3b8" style={{ fontSize: '0.8rem' }} />
          <YAxis stroke="#94a3b8" style={{ fontSize: '0.8rem' }} />
          <Tooltip content={customTooltip} />
          <Legend />
          <Bar dataKey="published" stackId="a" fill="#10b981" name="Published" />
          <Bar dataKey="draft" stackId="a" fill="#f59e0b" name="Draft" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ActivityTrendChart() {
  return (
    <div className="chart-card">
      <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#030359', marginBottom: 20 }}>
        Weekly Activity Trend
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={activityData}>
          <defs>
            <linearGradient id="colorApplications" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorSubmissions" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="date" stroke="#94a3b8" style={{ fontSize: '0.8rem' }} />
          <YAxis stroke="#94a3b8" style={{ fontSize: '0.8rem' }} />
          <Tooltip content={customTooltip} />
          <Legend />
          <Area
            type="monotone"
            dataKey="applications"
            stroke="#8b5cf6"
            fillOpacity={1}
            fill="url(#colorApplications)"
            name="Applications"
          />
          <Area
            type="monotone"
            dataKey="submissions"
            stroke="#0ea5e9"
            fillOpacity={1}
            fill="url(#colorSubmissions)"
            name="Submissions"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function EngagementLineChart() {
  return (
    <div className="chart-card">
      <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#030359', marginBottom: 20 }}>
        Content Views & Engagement
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={activityData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="date" stroke="#94a3b8" style={{ fontSize: '0.8rem' }} />
          <YAxis stroke="#94a3b8" style={{ fontSize: '0.8rem' }} />
          <Tooltip content={customTooltip} />
          <Legend />
          <Line
            type="monotone"
            dataKey="views"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={{ fill: '#f59e0b', r: 4 }}
            activeDot={{ r: 6 }}
            name="Page Views"
          />
          <Line
            type="monotone"
            dataKey="applications"
            stroke="#10b981"
            strokeWidth={2}
            dot={{ fill: '#10b981', r: 4 }}
            activeDot={{ r: 6 }}
            name="Applications"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
