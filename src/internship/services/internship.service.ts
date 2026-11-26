import { prisma } from "../../config/prisma";
import { APIError } from "../../middleware/errorHandler";
import { DarajaService } from "../../services/daraja.service";
import { PaymentMethod, PaymentStatus } from "@prisma/client";

export class InternshipService {
  static async getOpportunities(query: any) {
    const page = parseInt(query.page as string) || 1;
    const limit = parseInt(query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const where: any = { status: "PUBLISHED" };
    if (query.search) {
      where.OR = [
        { title: { contains: query.search as string, mode: "insensitive" } },
        { organization: { contains: query.search as string, mode: "insensitive" } },
        { field: { contains: query.search as string, mode: "insensitive" } },
      ];
    }
    if (query.field) where.field = query.field as string;
    if (query.location) where.location = { contains: query.location as string, mode: "insensitive" };

    const [opportunities, total] = await Promise.all([
      prisma.internshipOpportunity.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" } }),
      prisma.internshipOpportunity.count({ where }),
    ]);

    return { data: opportunities, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  static async getOpportunityById(id: string) {
    const opportunity = await prisma.internshipOpportunity.findUnique({ where: { id } });
    if (!opportunity) throw new APIError("Internship opportunity not found", 404, "INTERNSHIP_OPPORTUNITY_NOT_FOUND");
    return opportunity;
  }

  static async createApplication(userId: string, data: any) {
    const existing = await prisma.internshipApplication.findFirst({ where: { userId, opportunityId: data.opportunityId } });
    if (existing) throw new APIError("You have already applied to this opportunity", 409, "APPLICATION_EXISTS");

    const application = await prisma.internshipApplication.create({
      data: { userId, opportunityId: data.opportunityId, status: "PENDING", details: data.details || {} },
    });

    await prisma.internshipApplication.update({ where: { id: application.id }, data: { applicationNumber: `INT-${application.id.slice(0, 8).toUpperCase()}` } });

    return application;
  }

  static async getMyApplications(userId: string) {
    const applications = await prisma.internshipApplication.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, include: { opportunity: true } });
    return applications;
  }

  static async getApplicationById(userId: string, applicationId: string) {
    const application = await prisma.internshipApplication.findFirst({ where: { id: applicationId, userId }, include: { opportunity: true } });
    if (!application) throw new APIError("Application not found", 404, "APPLICATION_NOT_FOUND");
    return application;
  }

  static async updateApplication(userId: string, applicationId: string, data: any) {
    const application = await prisma.internshipApplication.findFirst({ where: { id: applicationId, userId } });
    if (!application) throw new APIError("Application not found", 404, "APPLICATION_NOT_FOUND");
    if (application.status !== "DRAFT" && application.status !== "PENDING") throw new APIError("Only draft or pending applications can be updated", 400, "CANNOT_UPDATE_APPLICATION");

    return prisma.internshipApplication.update({ where: { id: applicationId }, data: { details: Object.assign({}, application.details || {}, data || {}) } });
  }

  static async deleteApplication(userId: string, applicationId: string) {
    const application = await prisma.internshipApplication.findFirst({ where: { id: applicationId, userId } });
    if (!application) throw new APIError("Application not found", 404, "APPLICATION_NOT_FOUND");
    if (application.status !== "DRAFT" && application.status !== "PENDING") throw new APIError("Only draft or pending applications can be deleted", 400, "CANNOT_DELETE_APPLICATION");

    await prisma.internshipApplication.delete({ where: { id: applicationId } });
  }

  static async getProfile(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId }, include: { studentProfile: true } });
    if (!user) throw new APIError("User not found", 404, "USER_NOT_FOUND");
    return {
      id: user.id, email: user.email, firstName: user.firstName, middleName: user.middleName, lastName: user.lastName,
      phoneNumber: user.phoneNumber, profileImage: user.profileImage, institution: user.studentProfile?.institution,
      course: user.studentProfile?.course, currentYear: user.studentProfile?.currentYear,
      preferredPlacementArea: user.studentProfile?.preferredPlacementArea, preferredLocation: user.studentProfile?.preferredLocation,
      preferredIndustry: user.studentProfile?.preferredIndustry, studentProfile: user.studentProfile,
    };
  }

  static async updateProfile(userId: string, data: any) {
    const profile = await prisma.studentProfile.upsert({
      where: { userId }, create: { userId }, update: data,
    });
    return profile;
  }

  static async getDocuments(userId: string) {
    return prisma.document.findMany({ where: { userId }, orderBy: { uploadedAt: "desc" } });
  }

  static async getPayments(userId: string) {
    const payments = await prisma.payment.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
    return payments.map((p) => ({
      id: p.id, amount: p.amount, currency: p.currency, method: p.method, status: p.status,
      mpesaPhoneNumber: p.mpesaPhoneNumber, transactionId: p.transactionId, checkoutRequestId: p.checkoutRequestId,
      confirmedAt: p.confirmedAt, createdAt: p.createdAt, paymentType: p.paymentType || "INTERNSHIP_APPLICATION",
    }));
  }

  static async initiateInternshipPayment(userId: string, phoneNumber: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new APIError("User not found", 404, "USER_NOT_FOUND");

    const studentProfile = await prisma.studentProfile.findUnique({ where: { userId } });
    const studentPhone = phoneNumber || user.phoneNumber || studentProfile?.idNumber;
    if (!studentPhone) throw new APIError("Phone number is required", 400, "PHONE_REQUIRED");

    const existingPending = await prisma.payment.findFirst({
      where: { userId, paymentType: "INTERNSHIP_APPLICATION", status: { in: ["PENDING", "PROCESSING"] } },
    });
    if (existingPending) {
      return {
        paymentId: existingPending.id,
        checkoutRequestId: existingPending.checkoutRequestId,
        amount: 3000,
        currency: "KES",
        phoneNumber: studentPhone,
        status: existingPending.status,
        message: "Payment already in progress. Check your phone to complete.",
        mpesaPrompt: true,
      };
    }

    const payment = await prisma.payment.create({
      data: {
        userId,
        amount: 3000,
        currency: "KES",
        method: "MPESA",
        status: "PROCESSING",
        paymentType: "INTERNSHIP_APPLICATION",
        mpesaPhoneNumber: studentPhone,
      },
    });

    const accountReference = `INT-${payment.id.slice(0, 8)}`;
    const stkResponse = await DarajaService.initiateSTKPush(
      studentPhone,
      3000,
      accountReference,
      "Internship Application Fee",
      userId,
    );

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        checkoutRequestId: stkResponse?.CheckoutRequestID || payment.checkoutRequestId,
      },
    });

    return {
      paymentId: payment.id,
      checkoutRequestId: stkResponse?.CheckoutRequestID,
      amount: 3000,
      currency: "KES",
      phoneNumber: studentPhone,
      status: "PROCESSING",
      message: "STK push sent. Check your phone to complete payment.",
      mpesaPrompt: true,
    };
  }
}
