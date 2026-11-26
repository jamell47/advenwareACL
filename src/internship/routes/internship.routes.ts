import { Router } from "express";
import { InternshipController } from "../controllers/internship.controller";
import { authenticate } from "../../middleware/auth";
import { validate } from "../../middleware/validation";
import {
  CreateInternshipApplicationSchema,
  UpdateInternshipApplicationSchema,
  InternshipOpportunityQuerySchema,
} from "../../schemas/internship.schema";
import { APIError } from "../../middleware/errorHandler";

const router = Router();

router.get("/opportunities", authenticate, validate(InternshipOpportunityQuerySchema), InternshipController.getOpportunities);

router.get("/opportunities/:id", authenticate, InternshipController.getOpportunityById);

router.post("/applications", authenticate, validate(CreateInternshipApplicationSchema), InternshipController.createApplication);

router.get("/applications", authenticate, InternshipController.getMyApplications);

router.get("/applications/:id", authenticate, InternshipController.getApplicationById);

router.patch("/applications/:id", authenticate, validate(UpdateInternshipApplicationSchema), InternshipController.updateApplication);

router.delete("/applications/:id", authenticate, InternshipController.deleteApplication);

router.get("/profile", authenticate, InternshipController.getProfile);

router.patch("/profile", authenticate, InternshipController.updateProfile);

router.get("/documents", authenticate, InternshipController.getDocuments);

router.get("/payments", authenticate, InternshipController.getPayments);

router.post("/payments/stk-push", authenticate, InternshipController.initiatePayment);

export default router;
