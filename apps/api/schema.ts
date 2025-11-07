import { list } from '@keystone-6/core';
import { text, password, checkbox, relationship, timestamp, float, select } from '@keystone-6/fields';
import type { Lists } from '.keystone/types';
import { customAlphabet } from 'nanoid';

const isAdmin = ({ session }: any) => !!session?.data?.isAdmin;

const generatePNR = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const nano = customAlphabet(alphabet, 6);
  return nano();
};

export const lists: Lists = {
  User: list({
    access: {
      operation: {
        query: isAdmin,
        create: isAdmin,
        update: isAdmin,
        delete: isAdmin
      }
    },
    fields: {
      name: text({ validation: { isRequired: true } }),
      email: text({ validation: { isRequired: true }, isIndexed: 'unique' }),
      password: password({ validation: { isRequired: true } }),
      isAdmin: checkbox({ defaultValue: false })
    }
  }),

  Airport: list({
    access: {
      operation: {
        query: () => true,
        create: isAdmin,
        update: isAdmin,
        delete: isAdmin
      }
    },
    fields: {
      code: text({ validation: { isRequired: true }, isIndexed: 'unique' }),
      city: text({ validation: { isRequired: true } }),
      country: text({ validation: { isRequired: true } })
    }
  }),

  Flight: list({
    access: {
      operation: {
        query: () => true,
        create: isAdmin,
        update: isAdmin,
        delete: isAdmin
      }
    },
    fields: {
      flightNo: text({ validation: { isRequired: true }, isIndexed: 'unique' }),
      origin: relationship({ ref: 'Airport', ui: { displayMode: 'select' } }),
      destination: relationship({ ref: 'Airport', ui: { displayMode: 'select' } }),
      departureTime: timestamp({ validation: { isRequired: true } }),
      arrivalTime: timestamp({ validation: { isRequired: true } }),
      aircraft: text({ validation: { isRequired: true } }),
      baseFare: float({ validation: { isRequired: true } }),
      status: select({
        type: 'enum',
        options: [
          { label: 'Scheduled', value: 'SCHEDULED' },
          { label: 'Delayed', value: 'DELAYED' },
          { label: 'Cancelled', value: 'CANCELLED' }
        ],
        defaultValue: 'SCHEDULED',
        ui: { displayMode: 'segmented-control' }
      }),
      seats: relationship({ ref: 'Seat.flight', many: true })
    }
  }),

  Seat: list({
    access: {
      operation: {
        query: () => true,
        create: isAdmin,
        update: isAdmin,
        delete: isAdmin
      }
    },
    fields: {
      seatNo: text({ validation: { isRequired: true } }),
      cabin: select({
        type: 'enum',
        options: [
          { label: 'Economy', value: 'ECONOMY' },
          { label: 'Premium', value: 'PREMIUM' },
          { label: 'Business', value: 'BUSINESS' }
        ],
        defaultValue: 'ECONOMY'
      }),
      isBooked: checkbox({ defaultValue: false }),
      priceAdjustment: float({ defaultValue: 0 }),
      flight: relationship({ ref: 'Flight.seats' })
    }
  }),

  Passenger: list({
    access: {
      operation: {
        query: () => true,
        create: () => true,
        update: isAdmin,
        delete: isAdmin
      }
    },
    fields: {
      firstName: text({ validation: { isRequired: true } }),
      lastName: text({ validation: { isRequired: true } }),
      email: text({ validation: { isRequired: true } }),
      phone: text({})
    }
  }),

  Booking: list({
    access: {
      operation: {
        query: () => true,
        create: () => true,
        update: isAdmin,
        delete: isAdmin
      }
    },
    hooks: {
      resolveInput: async ({ operation, resolvedData }) => {
        if (operation === 'create') {
          if (!resolvedData.pnr) {
            resolvedData.pnr = generatePNR();
          }
          if (!resolvedData.currency) {
            resolvedData.currency = 'USD';
          }
          if (!resolvedData.status) {
            resolvedData.status = 'PENDING';
          }
        }
        return resolvedData;
      }
    },
    fields: {
      pnr: text({ isIndexed: 'unique' }),
      flight: relationship({ ref: 'Flight' }),
      passengers: relationship({ ref: 'Passenger', many: true }),
      totalAmount: float({ validation: { isRequired: true } }),
      currency: text({ defaultValue: 'USD' }),
      status: select({
        type: 'enum',
        options: [
          { label: 'Pending', value: 'PENDING' },
          { label: 'Confirmed', value: 'CONFIRMED' },
          { label: 'Cancelled', value: 'CANCELLED' }
        ],
        defaultValue: 'PENDING'
      }),
      paymentIntentId: text({ ui: { description: 'Stripe PaymentIntent id (optional for MVP)' } })
    }
  })
};
