import { Request, Response, NextFunction } from "express";
import { prisma } from "../../config/prisma";
import { APIError } from "../../middleware/errorHandler";
import { InternshipService } from "../services/internship.service";

export class InternshipController {
  static async getOpportunities(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await InternshipService.getOpportunities(req.query);
      res.status(200).json({ success: true, message: "Opportunities retrieved successfully", data: result });
    } catch (error) { next(error); }
  }

  static async getOpportunityById(req: Request, res: Response, next: NextFunction) {
    try {
      const opportunity = await InternshipService.getOpportunityById(req.params.id);
      res.status(200).json({ success: true, message: "Opportunity retrieved successfully", data: opportunity });
    } catch (error) { next(error); }
  }

  static async createApplication(req: Request, res: Response, next: NextFunction) {
    try {
      const application = await InternshipService.createApplication(req.user!.id, req.body);
      res.status(201).json({ success: true, message: "Application created successfully", data: application });
    } catch (error) { next(error); }
  }

  static async getMyApplications(req: Request, res: Response, next: NextFunction) {
    try {
      const applications = await InternshipService.getMyApplications(req.user!.id);
      res.status(200).json({ success: true, message: "Applications retrieved successfully", data: applications });
    } catch (error) { next(error); }
  }

  static async getApplicationById(req: Request, res: Response, next: NextFunction) {
    try {
      const application = await InternshipService.getApplicationById(req.user!.id, req.params.id);
      res.status(200).json({ success: true, message: "Application retrieved successfully", data: application });
    } catch (error) { next(error); }
  }

  static async updateApplication(req: Request, res: Response, next: NextFunction) {
    try {
      const application = await InternshipService.updateApplication(req.user!.id, req.params.id, req.body);
      res.status(200).json({ success: true, message: "Application updated successfully", data: application });
    } catch (error) { next(error); }
  }

  static async deleteApplication(req: Request, res: Response, next: NextFunction) {
    try {
      await InternshipService.deleteApplication(req.user!.id, req.params.id);
      res.status(200).json({ success: true, message: "Application deleted successfully" });
    } catch (error) { next(error); }
  }

  static async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const profile = await InternshipService.getProfile(req.user!.id);
      res.status(200).json({ success: true, message: "Profile retrieved successfully", data: profile });
    } catch (error) { next(error); }
  }

  static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const profile = await InternshipService.updateProfile(req.user!.id, req.body);
      res.status(200).json({ success: true, message: "Profile updated successfully", data: profile });
    } catch (error) { next(error); }
  }

  static async getDocuments(req: Request, res: Response, next: NextFunction) {
    try {
      const documents = await InternshipService.getDocuments(req.user!.id);
      res.status(200).json({ success: true, message: "Documents retrieved successfully", data: documents });
    } catch (error) { next(error); }
  }

  static async getPayments(req: Request, res: Response, next: NextFunction) {
    try {
      const payments = await InternshipService.getPayments(req.user!.id);
      res.status(200).json({ success: true, message: "Payments retrieved successfully", data: payments });
    } catch (error) { next(error); }
  }

  static async initiatePayment(req: Request, res: Response, next: NextFunction) {
    try {
      const { phoneNumber } = req.body;
      const result = await InternshipService.initiateInternshipPayment(req.user!.id, phoneNumber);
      res.status(200).json({ success: true, message: "Payment initiated successfully", data: result });
    } catch (error) { next(error); }
  }
}
