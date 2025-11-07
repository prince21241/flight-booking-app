import { graphql } from '@keystone-6/core';

function startEndOfDate(dateStr: string) {
  const d = new Date(dateStr);
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0));
  const end = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59));
  return { start, end };
}

export const extendGraphqlSchema = graphql.extend((base) => ({
  typeDefs: graphql.gql`
    extend type Query {
      searchFlights(originCode: String!, destinationCode: String!, date: String!): [Flight!]!
    }

    extend type Mutation {
      createBookingWithSeats(
        flightId: ID!,
        passengerIds: [ID!]!,
        seatIds: [ID!]!
      ): Booking!
    }
  `,
  resolvers: {
    Query: {
      async searchFlights(root, { originCode, destinationCode, date }, context) {
        const [origin] = await context.db.Airport.findMany({ where: { code: { equals: originCode } }, take: 1 });
        const [destination] = await context.db.Airport.findMany({ where: { code: { equals: destinationCode } }, take: 1 });
        if (!origin || !destination) return [];
        const { start, end } = startEndOfDate(date);
        return context.db.Flight.findMany({
          where: {
            origin: { id: { equals: origin.id } },
            destination: { id: { equals: destination.id } },
            departureTime: { gte: start, lte: end }
          },
          orderBy: { departureTime: 'asc' }
        });
      }
    },
    Mutation: {
      async createBookingWithSeats(root, { flightId, passengerIds, seatIds }, context) {
        if (!Array.isArray(seatIds) || seatIds.length === 0) {
          throw new Error('At least one seat must be selected');
        }
        const flight = await context.db.Flight.findOne({ where: { id: flightId } });
        if (!flight) throw new Error('Flight not found');

        const seats = await context.db.Seat.findMany({
          where: {
            id: { in: seatIds },
            flight: { id: { equals: flightId } }
          }
        });
        if (seats.length !== seatIds.length) {
          throw new Error('Some seats do not belong to the selected flight');
        }
        const alreadyBooked = seats.filter(s => s.isBooked);
        if (alreadyBooked.length > 0) {
          throw new Error('Some selected seats are already booked');
        }

        const sumAdj = seats.reduce((acc, s) => acc + (s.priceAdjustment || 0), 0);
        const perPax = (flight.baseFare || 0) + sumAdj;
        const total = perPax * seats.length;

        // Mark seats as booked
        await Promise.all(
          seats.map(s => context.db.Seat.updateOne({ where: { id: s.id }, data: { isBooked: true } }))
        );

        // Create booking
        const created = await context.db.Booking.createOne({
          data: {
            flight: { connect: { id: flightId } },
            passengers: { connect: passengerIds.map((id: string) => ({ id })) },
            totalAmount: total,
            currency: 'USD',
            status: 'PENDING'
          }
        });

        // Return with fields
        const result = await context.db.Booking.findOne({ where: { id: created.id } });
        return result;
      }
    }
  }
}));
