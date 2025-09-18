import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import BookingForm from "./BookingForm";

test("renders booking form fields", () => {
  render(<BookingForm />);
  expect(screen.getByLabelText(/Full name/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/Date/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/Time/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/Party size/i)).toBeInTheDocument();
});

test("shows validation errors when submitting empty required fields", async () => {
  render(<BookingForm />);
  fireEvent.click(screen.getByRole("button", { name: /Reserve Table/i }));

  expect(await screen.findByText(/Please enter your full name/i)).toBeInTheDocument();
  expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument();
  expect(screen.getByText(/Please select a date/i)).toBeInTheDocument();
});

test("successful submission shows success message", async () => {
  render(<BookingForm />);
  fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: "Alice" } });
  fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: "alice@example.com" } });
  // set a date in the future; using a static value is fine for test purpose
  fireEvent.change(screen.getByLabelText(/Date/i), { target: { value: "2030-01-01" } });
  fireEvent.change(screen.getByLabelText(/Time/i), { target: { value: "19:00" } });

  fireEvent.click(screen.getByRole("button", { name: /Reserve Table/i }));

  // wait for the simulated API delay
  await waitFor(() => expect(screen.getByText(/Thanks Alice! Your table for/i)).toBeInTheDocument(), { timeout: 1500 });
});
