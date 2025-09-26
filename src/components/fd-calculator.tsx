"use client";

import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { IndianRupee, Percent, Calendar, RefreshCw } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Separator } from "@/components/ui/separator";

const formSchema = z.object({
  principal: z.coerce
    .number({ invalid_type_error: "Please enter a valid number." })
    .positive({ message: "Amount must be positive." }),
  rate: z.coerce
    .number({ invalid_type_error: "Please enter a valid number." })
    .positive({ message: "Interest rate must be positive." })
    .max(100, { message: "Interest rate cannot exceed 100%." }),
  period: z.coerce
    .number({ invalid_type_error: "Please enter a valid number." })
    .positive({ message: "Period must be positive." }),
  compounding: z.coerce.number().positive(),
});

type CalculationResult = {
  principal: number;
  interest: number;
  maturity: number;
};

const compoundingFrequencies = [
  { label: "Annually", value: 1 },
  { label: "Half-yearly", value: 2 },
  { label: "Quarterly", value: 4 },
  { label: "Monthly", value: 12 },
];

const defaultFormValues = {
  principal: 100000,
  rate: 6.5,
  period: 5,
  compounding: 1,
};

const chartConfig = {
  principal: {
    label: "Principal",
  },
  interest: {
    label: "Interest",
  },
};

export function FdCalculator() {
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultFormValues,
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    const { principal, rate, period, compounding } = values;
    const r = rate / 100;
    const n = compounding;
    const t = period;

    const maturityValue = principal * Math.pow(1 + r / n, n * t);
    const interestEarned = maturityValue - principal;

    setResult({
      principal: principal,
      interest: interestEarned,
      maturity: maturityValue,
    });
  }
  
  const handleReset = () => {
    form.reset(defaultFormValues);
    setResult(null);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value);
  };
  
  const chartData = result ? [
    { name: "Principal", value: result.principal, fill: "hsl(var(--chart-2))" },
    { name: "Interest", value: result.interest, fill: "hsl(var(--chart-1))" },
  ] : [];

  if (!isClient) {
    return null;
  }

  return (
    <Card className="w-full shadow-lg">
      <CardContent className="p-6 md:p-8">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          <div className="space-y-6">
            <CardHeader className="p-0">
                <CardTitle className="font-headline">Investment Details</CardTitle>
                <CardDescription>Enter your fixed deposit details to calculate.</CardDescription>
            </CardHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="principal"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>FD Amount</FormLabel>
                      <div className="relative">
                        <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <FormControl>
                          <Input type="number" placeholder="100,000" className="pl-9" {...field} />
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="rate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Interest Rate</FormLabel>
                        <div className="relative">
                           <Percent className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                           <FormControl>
                            <Input type="number" step="0.1" placeholder="6.5" className="pl-9" {...field} />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="period"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Period (Years)</FormLabel>
                         <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                           <FormControl>
                                <Input type="number" placeholder="5" className="pl-9" {...field} />
                           </FormControl>
                         </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="compounding"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Compounding Frequency</FormLabel>
                       <div className="relative">
                         <RefreshCw className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Select onValueChange={(value) => field.onChange(Number(value))} defaultValue={String(field.value)}>
                            <FormControl>
                              <SelectTrigger className="pl-9">
                                <SelectValue placeholder="Select frequency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {compoundingFrequencies.map((freq) => (
                                <SelectItem key={freq.value} value={String(freq.value)}>
                                  {freq.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                       </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <Button type="submit" className="w-full font-semibold">
                    Calculate
                  </Button>
                  <Button type="button" onClick={handleReset} variant="default" className="w-full font-semibold">
                    Reset
                  </Button>
                </div>
              </form>
            </Form>
          </div>

          <div className="flex flex-col rounded-lg bg-accent/30 p-6 space-y-6">
            <CardHeader className="p-0 text-center">
                <CardTitle className="font-headline">Your Results</CardTitle>
                <CardDescription>Maturity amount and interest earned.</CardDescription>
            </CardHeader>
            {result ? (
              <div className="w-full text-center space-y-6 flex-1 flex flex-col justify-center">
                <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Maturity Amount</p>
                    <p className="text-4xl font-bold tracking-tight text-primary">{formatCurrency(result.maturity)}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                        <p className="text-sm text-muted-foreground">Principal</p>
                        <p className="text-lg font-semibold">{formatCurrency(result.principal)}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Interest Earned</p>
                        <p className="text-lg font-semibold text-green-600">{formatCurrency(result.interest)}</p>
                    </div>
                </div>

                <Separator />
                
                <ChartContainer config={chartConfig} className="mx-auto aspect-square h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart accessibilityLayer>
                        <Tooltip
                            cursor={false}
                            content={<ChartTooltipContent hideLabel indicator="dot" formatter={(value) => formatCurrency(value as number)} />}
                        />
                        <Pie
                            data={chartData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            strokeWidth={2}
                        >
                          {chartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} className="focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2" />
                          ))}
                        </Pie>
                        <Legend content={({ payload }) => (
                            <div className="flex items-center justify-center gap-4 mt-2">
                                {payload?.map((entry, index) => (
                                <div key={`item-${index}`} className="flex items-center gap-1.5 text-sm">
                                    <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                                    <span>{entry.value}</span>
                                </div>
                                ))}
                            </div>
                        )} />
                        </PieChart>
                    </ResponsiveContainer>
                </ChartContainer>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center">
                <div className="p-8 border-2 border-dashed rounded-lg text-center">
                    <p className="text-muted-foreground">Your calculation results will appear here.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
