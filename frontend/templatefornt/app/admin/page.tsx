"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hotel, BedDouble, Calendar, DollarSign, Users, TrendingUp } from "lucide-react";

// Mock stats data
const stats = [
  {
    title: "Total Hotels",
    value: "24",
    description: "+2 this month",
    icon: Hotel,
    trend: "up",
  },
  {
    title: "Total Rooms",
    value: "156",
    description: "Across all hotels",
    icon: BedDouble,
    trend: "neutral",
  },
  {
    title: "Active Bookings",
    value: "89",
    description: "+12% from last month",
    icon: Calendar,
    trend: "up",
  },
  {
    title: "Revenue",
    value: "$45,231",
    description: "This month",
    icon: DollarSign,
    trend: "up",
  },
  {
    title: "Total Customers",
    value: "1,234",
    description: "+56 new users",
    icon: Users,
    trend: "up",
  },
  {
    title: "Occupancy Rate",
    value: "78%",
    description: "+5% from last week",
    icon: TrendingUp,
    trend: "up",
  },
];

const recentBookings = [
  { id: 1, customer: "John Smith", hotel: "Grand Palace Hotel", room: "Deluxe Room", status: "Confirmed", amount: "$750" },
  { id: 2, customer: "Sarah Johnson", hotel: "Seaside Resort", room: "Ocean Suite", status: "Pending", amount: "$1,200" },
  { id: 3, customer: "Michael Brown", hotel: "Mountain Lodge", room: "Standard", status: "CheckedIn", amount: "$450" },
  { id: 4, customer: "Emily Davis", hotel: "City Center Inn", room: "Executive", status: "Confirmed", amount: "$580" },
  { id: 5, customer: "David Wilson", hotel: "Historic Boutique", room: "Deluxe", status: "Pending", amount: "$890" },
];

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your hotel management system
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Bookings */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Bookings</CardTitle>
          <CardDescription>Latest booking activity across all hotels</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-muted-foreground">
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Hotel</th>
                  <th className="pb-3 font-medium">Room</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((booking) => (
                  <tr key={booking.id} className="border-b last:border-0">
                    <td className="py-3">{booking.customer}</td>
                    <td className="py-3">{booking.hotel}</td>
                    <td className="py-3">{booking.room}</td>
                    <td className="py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                          booking.status === "Confirmed"
                            ? "bg-green-500/20 text-green-500"
                            : booking.status === "CheckedIn"
                            ? "bg-blue-500/20 text-blue-500"
                            : "bg-yellow-500/20 text-yellow-500"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-medium">{booking.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Design Patterns in Use</CardTitle>
            <CardDescription>GoF patterns implemented in this system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">Singleton</span>
                <span className="text-xs text-muted-foreground">Configuration</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">Factory Method</span>
                <span className="text-xs text-muted-foreground">Commands</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">Abstract Factory</span>
                <span className="text-xs text-muted-foreground">Rooms</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">Builder + Director</span>
                <span className="text-xs text-muted-foreground">Bookings</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">Prototype</span>
                <span className="text-xs text-muted-foreground">Booking Clone</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>More Patterns</CardTitle>
            <CardDescription>Structural and behavioral patterns</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">Decorator</span>
                <span className="text-xs text-muted-foreground">Pricing Chain</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">Proxy</span>
                <span className="text-xs text-muted-foreground">Availability Cache</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">State</span>
                <span className="text-xs text-muted-foreground">Booking Status</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">Command</span>
                <span className="text-xs text-muted-foreground">Booking Actions</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">Observer</span>
                <span className="text-xs text-muted-foreground">Notifications</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
