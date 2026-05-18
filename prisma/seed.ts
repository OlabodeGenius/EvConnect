import { PrismaClient, ConnectorType, ChargerSpeed, ChargerStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const stationSeed = [
  ["Victoria Island SuperCharge Hub", "1 Ahmadu Bello Way, Victoria Island, Lagos", 6.4281, 3.4219, "EkoCharge"],
  ["Lekki Phase 1 GreenVolt Station", "12 Admiralty Way, Lekki, Lagos", 6.4474, 3.4726, "GreenVolt NG"],
  ["Ikeja Smart Charge Center", "28 Allen Ave, Ikeja, Lagos", 6.5969, 3.3428, "Lagos Power Mobility"],
  ["Yaba Tech EV Port", "5 Herbert Macaulay Way, Yaba, Lagos", 6.5095, 3.3775, "ChargeNaija"],
  ["Surulere FastCharge Point", "9 Adeniran Ogunsanya, Surulere, Lagos", 6.5002, 3.3515, "EkoCharge"],
  ["Ikoyi Rapid EV Bay", "15 Bourdillon Rd, Ikoyi, Lagos", 6.4491, 3.4333, "Tesla Africa"],
  ["Ajah Mobility Station", "Monastery Rd, Ajah, Lagos", 6.4699, 3.5852, "GreenVolt NG"],
  ["Maryland Urban Charge", "Mobolaji Bank Anthony Way, Maryland, Lagos", 6.5534, 3.3677, "Lagos Power Mobility"],
  ["Apapa Portside Chargers", "Point Road, Apapa, Lagos", 6.4485, 3.3607, "ChargeNaija"],
  ["Festac EV Plaza", "23 Road, Festac Town, Lagos", 6.4684, 3.2839, "EkoCharge"],
  ["Ogba ConnectCharge Spot", "Acme Rd, Ogba, Lagos", 6.6411, 3.3433, "GreenVolt NG"],
  ["Magodo Eco Charging", "CMD Rd, Magodo, Lagos", 6.6192, 3.3741, "ChargeNaija"],
  ["Ajegunle Metro Charge", "Boundary Rd, Ajegunle, Lagos", 6.4615, 3.3276, "Lagos Power Mobility"],
  ["Epe Highway EV Stop", "Lekki-Epe Expressway, Epe, Lagos", 6.5853, 3.9836, "EkoCharge"],
  ["Alimosho SmartPlug Station", "Egbeda-Idimu Rd, Alimosho, Lagos", 6.6039, 3.2915, "GreenVolt NG"]
] as const;

async function main() {
  await prisma.reservation.deleteMany();
  await prisma.review.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.charger.deleteMany();
  await prisma.chargingStation.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.user.deleteMany();

  const user = await prisma.user.create({
    data: {
      email: "demo@chargereserve.app",
      name: "Demo Driver",
      authProvider: "email",
      passwordHash: await bcrypt.hash("password123", 10),
      vehicles: {
        create: [
          { model: "Hyundai IONIQ 5", batterySizeKwh: 72.6, currentSoc: 32, maxAcKw: 11, maxDcKw: 220 },
          { model: "BYD Atto 3", batterySizeKwh: 60.5, currentSoc: 48, maxAcKw: 7, maxDcKw: 88 }
        ]
      }
    }
  });

  for (const [name, address, latitude, longitude, operator] of stationSeed) {
    await prisma.chargingStation.create({
      data: {
        name,
        address,
        city: "Lagos",
        latitude,
        longitude,
        operator,
        amenities: ["WiFi", "Restroom", "Cafe"],
        photos: [
          "https://images.unsplash.com/photo-1593941707882-a5bac6861d75",
          "https://images.unsplash.com/photo-1617788138017-80ad40651399"
        ],
        reliabilityScore: 0.84 + Math.random() * 0.15,
        chargers: {
          create: [
            {
              name: `${name.split(" ")[0]} - A1`,
              connectorType: ConnectorType.CCS,
              speed: ChargerSpeed.DC_FAST,
              powerKw: 90,
              voltage: 500,
              currentAmp: 180,
              status: ChargerStatus.AVAILABLE
            },
            {
              name: `${name.split(" ")[0]} - B1`,
              connectorType: ConnectorType.TYPE2,
              speed: ChargerSpeed.LEVEL2,
              powerKw: 22,
              voltage: 400,
              currentAmp: 55,
              status: ChargerStatus.OCCUPIED
            },
            {
              name: `${name.split(" ")[0]} - C1`,
              connectorType: ConnectorType.TESLA_NACS,
              speed: ChargerSpeed.ULTRA_FAST,
              powerKw: 250,
              voltage: 800,
              currentAmp: 320,
              status: Math.random() > 0.85 ? ChargerStatus.OUT_OF_SERVICE : ChargerStatus.AVAILABLE
            }
          ]
        },
        reviews: {
          create: [
            { userId: user.id, rating: 5, comment: "Fast charging and easy access." },
            { userId: user.id, rating: 4, comment: "Great location, but parking can be tight." }
          ]
        }
      }
    });
  }
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
