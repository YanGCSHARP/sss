import Link from "next/link";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Building2, Search, Calendar, Shield } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-muted/50 to-background px-4 py-24 md:py-32">
          <div className="container mx-auto">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-balance text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
                Find Your Perfect Stay
              </h1>
              <p className="mt-6 text-pretty text-lg text-muted-foreground md:text-xl">
                Discover and book hotels worldwide with ease. From budget-friendly rooms to luxury suites, we have the perfect accommodation for every traveler.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Button size="lg" asChild className="w-full sm:w-auto">
                  <Link href="/hotels">
                    <Search className="mr-2 h-4 w-4" />
                    Search Hotels
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="w-full sm:w-auto"
                >
                  <Link href="/auth/register">Create Account</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="border-t px-4 py-24">
          <div className="container mx-auto">
            <h2 className="text-center text-3xl font-bold">Why Choose MyHotel</h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
              We make hotel booking simple, secure, and enjoyable
            </p>

            <div className="mt-16 grid gap-8 md:grid-cols-3">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <Search className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mt-6 text-xl font-semibold">Easy Search</h3>
                <p className="mt-2 text-muted-foreground">
                  Filter hotels by city, dates, guests, and price range to find exactly what you need.
                </p>
              </div>

              <div className="flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mt-6 text-xl font-semibold">Flexible Booking</h3>
                <p className="mt-2 text-muted-foreground">
                  Modify or cancel your bookings with ease. Repeat previous bookings with one click.
                </p>
              </div>

              <div className="flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mt-6 text-xl font-semibold">Secure Payments</h3>
                <p className="mt-2 text-muted-foreground">
                  Multiple payment options with secure processing. Your data is always protected.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="border-t bg-muted/30 px-4 py-24">
          <div className="container mx-auto">
            <div className="mx-auto max-w-2xl text-center">
              <Building2 className="mx-auto h-12 w-12 text-primary" />
              <h2 className="mt-6 text-3xl font-bold">Start Your Journey Today</h2>
              <p className="mt-4 text-muted-foreground">
                Join thousands of travelers who trust MyHotel for their accommodation needs.
              </p>
              <Button size="lg" className="mt-8" asChild>
                <Link href="/hotels">Browse Hotels</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t px-4 py-8">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground md:flex-row">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            <span>MyHotel</span>
          </div>
          <p>A hotel reservation system demonstrating 15 GoF design patterns</p>
        </div>
      </footer>
    </div>
  );
}
