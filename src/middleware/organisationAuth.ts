import { Request, Response, NextFunction } from "express";
import { OrganisationService } from "../services/organisation.service";
import { APIError } from "./errorHandler";

export interface AuthenticatedOrganisationRequest extends Request {
  organisation?: {
    id: string;
    email: string;
    role: string;
  };
}

export const authenticateOrganisation = async (
  req: AuthenticatedOrganisationRequest,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new APIError("Session is required", 401, "SESSION_REQUIRED"));
  }

  const sessionId = authHeader.split(" ")[1];

  if (!sessionId) {
    return next(new APIError("Session is required", 401, "SESSION_REQUIRED"));
  }

  try {
    const organisation = await OrganisationService.validateSession(sessionId);

    if (!organisation) {
      return next(new APIError("Invalid or expired session", 401, "INVALID_SESSION"));
    }

    if (organisation.status !== "ACTIVE") {
      return next(new APIError("Organisation account is not active", 403, "ORGANISATION_NOT_ACTIVE"));
    }

    req.organisation = {
      id: organisation.id,
      email: organisation.email ?? "",
      role: "ORGANISATION",
    };
    next();
  } catch (error: any) {
    if (error instanceof APIError) {
      return next(error);
    }
    return next(new APIError("Invalid or expired session", 401, "INVALID_SESSION"));
  }
};
