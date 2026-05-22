import axios from "axios";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

export const sendStkPush = async ({ phone, amount, bookingId }) => {
  let formatted = phone.trim();
  if (formatted.startsWith("0")) {
    formatted = "254" + formatted.slice(1);
  } else if (formatted.startsWith("+254")) {
    formatted = formatted.slice(1);
  }

  const response = await axios.post(
    `${BACKEND_URL}/api/mpesa/stk-push`,
    {
      phone: formatted,
      amount: Math.ceil(amount),
      bookingId,
    },
    {
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
    }
  );

  return response.data;
};