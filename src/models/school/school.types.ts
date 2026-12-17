
import { SchoolStatus } from "../../generated/prisma/index.js";

export interface SchoolProfile {
  id: number;
  code: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  board: string | null;
  logo: string | null;
  slug: string | null;
  timezone: string;
  status: SchoolStatus;
  blockedReason: string | null;
  createdById: number | null;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SchoolListItem {
  id: number;
  code: string;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  state: string | null;
  board: string | null;
  logo: string | null;
  status: SchoolStatus;
  createdAt: Date;
}

export interface ActivateSchoolInput {
  userId: number;
  schoolId: number;
}

export interface SchoolIdParams {
  id: number;
}

export interface SchoolActivationParams {
  schoolId: number;
  userId: number;
}
