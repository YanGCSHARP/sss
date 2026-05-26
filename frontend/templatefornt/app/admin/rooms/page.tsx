"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Factory, Layers, BedDouble } from "lucide-react";
import type { Room } from "@/lib/types";

const MOCK_ROOMS: Room[] = [
  {
    id: 1,
    hotelId: 1,
    name: "Standard Room",
    description: "Comfortable room with essential amenities",
    type: "Standard",
    pricePerNight: 150,
    capacity: 2,
    amenities: ["WiFi", "TV", "Air Conditioning"],
    imageUrl: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800",
    isAvailable: true,
  },
  {
    id: 2,
    hotelId: 1,
    name: "Deluxe Room",
    description: "Spacious room with premium furnishings",
    type: "Deluxe",
    pricePerNight: 250,
    capacity: 2,
    amenities: ["WiFi", "TV", "Air Conditioning", "Mini Bar"],
    imageUrl: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800",
    isAvailable: true,
  },
  {
    id: 3,
    hotelId: 1,
    name: "Executive Suite",
    description: "Luxury suite with separate living area",
    type: "Suite",
    pricePerNight: 450,
    capacity: 3,
    amenities: ["WiFi", "TV", "Air Conditioning", "Mini Bar", "Jacuzzi"],
    imageUrl: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800",
    isAvailable: true,
  },
];

export default function AdminRoomsPage() {
  const [rooms, setRooms] = useState<Room[]>(MOCK_ROOMS);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isPackageDialogOpen, setIsPackageDialogOpen] = useState(false);
  const [factoryType, setFactoryType] = useState<"Luxury" | "Budget">("Luxury");
  const [formData, setFormData] = useState({
    hotelId: "1",
    name: "",
    description: "",
    capacity: "2",
  });
  const [packageName, setPackageName] = useState("");
  const [selectedRooms, setSelectedRooms] = useState<number[]>([]);

  const handleCreateRoom = () => {
    // Abstract Factory pattern - creates room based on factory type
    const basePrice = factoryType === "Luxury" ? 400 : 120;
    const type = factoryType === "Luxury" ? "Luxury" : "Standard";
    const amenities =
      factoryType === "Luxury"
        ? ["WiFi", "TV", "Air Conditioning", "Mini Bar", "Safe", "Jacuzzi", "Butler Service"]
        : ["WiFi", "TV", "Air Conditioning"];

    const newRoom: Room = {
      id: Date.now(),
      hotelId: parseInt(formData.hotelId),
      name: formData.name,
      description: formData.description,
      type,
      pricePerNight: basePrice,
      capacity: parseInt(formData.capacity),
      amenities,
      imageUrl: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800",
      isAvailable: true,
    };

    setRooms([...rooms, newRoom]);
    setIsAddDialogOpen(false);
    toast.success(`${factoryType} room created using Abstract Factory pattern`);
    setFormData({ hotelId: "1", name: "", description: "", capacity: "2" });
  };

  const handleCreatePackage = () => {
    // Composite pattern - creates a package from multiple rooms
    if (selectedRooms.length < 2) {
      toast.error("Select at least 2 rooms for a package");
      return;
    }

    const packageRooms = rooms.filter((r) => selectedRooms.includes(r.id));
    const totalPrice = packageRooms.reduce((sum, r) => sum + r.pricePerNight, 0);
    const discountedPrice = Math.round(totalPrice * 0.85); // 15% discount

    toast.success(
      `Package "${packageName}" created using Composite pattern!\nTotal: $${totalPrice} → Discounted: $${discountedPrice}`
    );
    setIsPackageDialogOpen(false);
    setPackageName("");
    setSelectedRooms([]);
  };

  const toggleRoomSelection = (roomId: number) => {
    setSelectedRooms((prev) =>
      prev.includes(roomId)
        ? prev.filter((id) => id !== roomId)
        : [...prev, roomId]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Rooms</h1>
          <p className="text-muted-foreground">
            Manage rooms using Abstract Factory and Composite patterns
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isPackageDialogOpen} onOpenChange={setIsPackageDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Layers className="mr-2 h-4 w-4" />
                Create Package (Composite)
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Room Package</DialogTitle>
                <DialogDescription>
                  Composite Pattern: Combine multiple rooms into a package with a
                  discount
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="packageName">Package Name</Label>
                  <Input
                    id="packageName"
                    placeholder="Family Suite Package"
                    value={packageName}
                    onChange={(e) => setPackageName(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Select Rooms</Label>
                  <div className="mt-2 space-y-2">
                    {rooms.map((room) => (
                      <div
                        key={room.id}
                        className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${
                          selectedRooms.includes(room.id)
                            ? "border-primary bg-primary/10"
                            : "hover:bg-muted"
                        }`}
                        onClick={() => toggleRoomSelection(room.id)}
                      >
                        <div>
                          <p className="font-medium">{room.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {room.type}
                          </p>
                        </div>
                        <span className="font-semibold">
                          ${room.pricePerNight}/night
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                {selectedRooms.length >= 2 && (
                  <div className="rounded-lg bg-muted p-3">
                    <p className="text-sm text-muted-foreground">
                      Package includes 15% discount
                    </p>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button onClick={handleCreatePackage}>Create Package</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Room (Factory)
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Room</DialogTitle>
                <DialogDescription>
                  Abstract Factory Pattern: Choose a factory type to create a room
                  with predefined policies
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Factory Type</Label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <Card
                      className={`cursor-pointer transition-all ${
                        factoryType === "Luxury"
                          ? "ring-2 ring-primary"
                          : "hover:bg-muted"
                      }`}
                      onClick={() => setFactoryType("Luxury")}
                    >
                      <CardContent className="p-4 text-center">
                        <Factory className="mx-auto mb-2 h-8 w-8 text-primary" />
                        <p className="font-semibold">Luxury Factory</p>
                        <p className="text-xs text-muted-foreground">
                          Premium amenities, higher price
                        </p>
                      </CardContent>
                    </Card>
                    <Card
                      className={`cursor-pointer transition-all ${
                        factoryType === "Budget"
                          ? "ring-2 ring-primary"
                          : "hover:bg-muted"
                      }`}
                      onClick={() => setFactoryType("Budget")}
                    >
                      <CardContent className="p-4 text-center">
                        <Factory className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
                        <p className="font-semibold">Budget Factory</p>
                        <p className="text-xs text-muted-foreground">
                          Essential amenities, lower price
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
                <div>
                  <Label htmlFor="roomName">Room Name</Label>
                  <Input
                    id="roomName"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="roomDescription">Description</Label>
                  <Textarea
                    id="roomDescription"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="roomCapacity">Capacity</Label>
                  <Select
                    value={formData.capacity}
                    onValueChange={(value) =>
                      setFormData({ ...formData, capacity: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5].map((num) => (
                        <SelectItem key={num} value={num.toString()}>
                          {num} guest{num !== 1 ? "s" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="rounded-lg bg-muted p-3">
                  <p className="text-sm font-medium">
                    Factory will create: {factoryType} Room
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Base price: ${factoryType === "Luxury" ? "400" : "120"}/night
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleCreateRoom}>Create Room</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Rooms Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {rooms.map((room) => (
          <Card key={room.id}>
            <div className="relative h-40 overflow-hidden rounded-t-lg">
              <img
                src={room.imageUrl}
                alt={room.name}
                className="h-full w-full object-cover"
              />
              <Badge
                className="absolute right-2 top-2"
                variant={room.type === "Luxury" || room.type === "Suite" ? "default" : "secondary"}
              >
                {room.type}
              </Badge>
            </div>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg">{room.name}</CardTitle>
                <span className="text-xl font-bold">${room.pricePerNight}</span>
              </div>
              <CardDescription>{room.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
                <BedDouble className="h-4 w-4" />
                <span>Up to {room.capacity} guests</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {room.amenities.slice(0, 3).map((amenity) => (
                  <span
                    key={amenity}
                    className="rounded bg-secondary px-2 py-0.5 text-xs"
                  >
                    {amenity}
                  </span>
                ))}
                {room.amenities.length > 3 && (
                  <span className="rounded bg-secondary px-2 py-0.5 text-xs">
                    +{room.amenities.length - 3}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pattern Info */}
      <Card>
        <CardHeader>
          <CardTitle>Design Patterns Used</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border p-4">
            <h4 className="mb-2 font-semibold">Abstract Factory Pattern</h4>
            <p className="text-sm text-muted-foreground">
              LuxuryRoomFactory and BudgetRoomFactory create rooms with different
              pricing policies, cancellation policies, and amenity sets.
            </p>
          </div>
          <div className="rounded-lg border p-4">
            <h4 className="mb-2 font-semibold">Composite Pattern</h4>
            <p className="text-sm text-muted-foreground">
              RoomPackageComponent allows combining rooms and services into
              packages with recursive price calculation.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
