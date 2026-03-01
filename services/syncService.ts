import { UserProfile, Appointment } from "../types";

const API_BASE = "/api";

/**
 * Fetches the global list of all users from MongoDB.
 */
export const fetchGlobalUsers = async (): Promise<UserProfile[]> => {
  try {
    const response = await fetch(`${API_BASE}/users`);
    if (!response.ok) throw new Error("Failed to fetch users");
    return await response.json();
  } catch (error) {
    console.error("Fetch Users Error:", error);
    return [];
  }
};

/**
 * Updates a user in MongoDB.
 */
export const syncUserToCloud = async (updatedUser: UserProfile): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE}/users/${updatedUser.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedUser)
    });
    if (!response.ok) throw new Error("Failed to sync user");
  } catch (error) {
    console.error("Sync User Error:", error);
  }
};

/**
 * Registers a new user in MongoDB.
 */
export const registerUser = async (userData: UserProfile): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return response.ok;
  } catch (error) {
    console.error("Register Error:", error);
    return false;
  }
};

/**
 * Logins a user from MongoDB.
 */
export const loginUser = async (email: string, password: string): Promise<UserProfile | null> => {
  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error("Login Error:", error);
    return null;
  }
};

/**
 * Fetches all appointments.
 */
export const fetchAppointments = async (): Promise<Appointment[]> => {
  try {
    const response = await fetch(`${API_BASE}/appointments`);
    if (!response.ok) throw new Error("Failed to fetch appointments");
    return await response.json();
  } catch (error) {
    console.error("Fetch Appointments Error:", error);
    return [];
  }
};

/**
 * Creates a new appointment.
 */
export const createAppointment = async (appointment: Appointment): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appointment)
    });
    return response.ok;
  } catch (error) {
    console.error("Create Appointment Error:", error);
    return false;
  }
};

/**
 * Updates an appointment.
 */
export const updateAppointment = async (appointment: Appointment): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE}/appointments/${appointment.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appointment)
    });
    return response.ok;
  } catch (error) {
    console.error("Update Appointment Error:", error);
    return false;
  }
};
