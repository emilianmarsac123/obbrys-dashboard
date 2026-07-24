import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const chartConfig = {
  total: {
    label: 'Productions',
    color: 'var(--chart-1)',
  },
} satisfies ChartConfig;

export default function ProductionsChart({ data }: { data: { semaine: string; total: number }[] }) {
  return (
    <Card className="border-border bg-card obbrys-card-shadow">
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Productions par semaine (8 dernières semaines)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-56 w-full">
          <BarChart data={data}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="semaine" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="total" fill="var(--color-total)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
