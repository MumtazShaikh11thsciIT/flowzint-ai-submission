'use client';

import { Users, Flame, CalendarDays, TrendingUp } from 'lucide-react';

interface AnalyticsData {
  totalLeads: number;
  hotLeads: number;
  leadsThisWeek: number;
  conversionRate: number;
}

interface AnalyticsCardsProps {
  data: AnalyticsData;
}

export default function AnalyticsCards({ data }: AnalyticsCardsProps) {
  const cards = [
    {
      label: 'Total Leads',
      value: data.totalLeads,
      icon: Users,
      borderColor: 'border-l-gold',
      iconColor: 'text-gold',
    },
    {
      label: 'Hot Leads',
      value: data.hotLeads,
      icon: Flame,
      borderColor: 'border-l-red-500',
      iconColor: 'text-red-500',
    },
    {
      label: 'Leads This Week',
      value: data.leadsThisWeek,
      icon: CalendarDays,
      borderColor: 'border-l-blue-500',
      iconColor: 'text-blue-500',
    },
    {
      label: 'Conversion Rate',
      value: `${data.conversionRate}%`,
      icon: TrendingUp,
      borderColor: 'border-l-green-500',
      iconColor: 'text-green-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`bg-white rounded-lg border-l-4 ${card.borderColor} p-6 shadow-sm`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-2xl font-bold text-charcoal mt-1">{card.value}</p>
              </div>
              <Icon className={`${card.iconColor}`} size={28} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
