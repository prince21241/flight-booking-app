import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import dayjs from 'dayjs';

const prisma = new PrismaClient();

async function ensureDbReady() {
  try {
    // Probe one expected table; if missing, this will throw
    await prisma.$queryRawUnsafe('SELECT 1 FROM Airport LIMIT 1');
    return true;
  } catch {
    console.log('[seed] Database schema not initialized yet. Start the Keystone API once, then re-run seed.');
    return false;
  }
}

async function main() {
  const ready = await ensureDbReady();
  if (!ready) return;

  // Airports
  const rdu = await prisma.airport.upsert({
    where: { code: 'RDU' },
    update: {},
    create: { code: 'RDU', city: 'Raleigh-Durham', country: 'USA' }
  });
  const jfk = await prisma.airport.upsert({
    where: { code: 'JFK' },
    update: {},
    create: { code: 'JFK', city: 'New York', country: 'USA' }
  });

  // Flight ~3 days from now
  const dep = dayjs().add(3, 'day').hour(10).minute(0).second(0).millisecond(0).toDate();
  const arr = dayjs(dep).add(1, 'hour').add(45, 'minute').toDate();

  const flight = await prisma.flight.upsert({
    where: { flightNo: 'FB101' },
    update: { originId: rdu.id, destinationId: jfk.id, departureTime: dep, arrivalTime: arr, baseFare: 120, aircraft: 'A320', status: 'SCHEDULED' },
    create: {
      flightNo: 'FB101',
      originId: rdu.id,
      destinationId: jfk.id,
      departureTime: dep,
      arrivalTime: arr,
      aircraft: 'A320',
      baseFare: 120,
      status: 'SCHEDULED'
    }
  });

  // Seats: rows 1-20, A-F
  const seatLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
  // Clean existing seats for this flight to avoid duplicates
  await prisma.seat.deleteMany({ where: { flightId: flight.id } }).catch(() => {});

  const seatsData = [] as Array<any>;
  for (let row = 1; row <= 20; row++) {
    for (const letter of seatLetters) {
      const seatNo = `${row}${letter}`;
      const priceAdjustment = row <= 3 ? 50 : 0;
      seatsData.push({
        seatNo,
        cabin: 'ECONOMY',
        isBooked: false,
        priceAdjustment,
        flightId: flight.id
      });
    }
  }
  if (seatsData.length) {
    // createMany for speed
    await prisma.seat.createMany({ data: seatsData });
  }

  console.log('[seed] Seeded airports, flight FB101, and seats.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
