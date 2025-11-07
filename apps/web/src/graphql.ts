import { gql } from '@apollo/client';

export const SEARCH_FLIGHTS = gql`
  query SearchFlights($originCode: String!, $destinationCode: String!, $date: String!) {
    searchFlights(originCode: $originCode, destinationCode: $destinationCode, date: $date) {
      id
      flightNo
      departureTime
      arrivalTime
      baseFare
      status
      origin { code city }
      destination { code city }
    }
  }
`;

export const GET_SEATS = gql`
  query FlightSeats($flightId: ID!) {
    flight(where: { id: $flightId }) {
      id
      baseFare
      seats(orderBy: { seatNo: asc }) {
        id
        seatNo
        cabin
        isBooked
        priceAdjustment
      }
    }
  }
`;

export const CREATE_PASSENGERS = gql`
  mutation CreatePassengers($data: [PassengerCreateInput!]!) {
    createPassengers(data: $data) {
      id
      firstName
      lastName
      email
    }
  }
`;

export const CREATE_BOOKING = gql`
  mutation CreateBookingWithSeats($flightId: ID!, $passengerIds: [ID!]!, $seatIds: [ID!]!) {
    createBookingWithSeats(flightId: $flightId, passengerIds: $passengerIds, seatIds: $seatIds) {
      id
      pnr
      totalAmount
      status
    }
  }
`;
