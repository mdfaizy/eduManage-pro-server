import type { RequestHandler } from "express";
import prisma from "../../config/prisma.js";
import { principal, schoolActor } from "../../middlewares/permission.middleware.js";
import { SchoolRepository } from "./school.repository.js";
import { SchoolService } from "./school.service.js";
import * as input from "./school.validation.js";
import * as onboarding from "./onboarding.service.js";
import { z } from "zod";

export const SchoolController = {
  async list(req, res) {
    res.json({ success: true, ...(await SchoolRepository.list(input.search.parse(req.query))) });
  },
  async get(req, res) {
    res.json({ success: true, data: await SchoolRepository.get(input.id.parse(req.params.id)) });
  },
  async create(req, res) {
    res
      .status(201)
      .json({
        success: true,
        data: await SchoolService.create(principal(res).id, input.create.parse(req.body)),
      });
  },
  async profile(_req, res) {
    res.json({ success: true, data: await SchoolRepository.get(schoolActor(res).schoolId) });
  },
  async update(req, res) {
    const schoolId = req.params.id ? input.id.parse(req.params.id) : schoolActor(res).schoolId;
    res.json({
      success: true,
      data: await SchoolService.update(principal(res).id, schoolId, input.profile.parse(req.body)),
    });
  },
  async submit(req, res) {
    await onboarding.submit(input.request.parse(req.body));
    res.status(202).json({ success: true, message: "Request received" });
  },
  async requests(req, res) {
    const { limit, page, status } = input.page
      .extend({ status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional() })
      .strict()
      .parse(req.query);
    const data = await prisma.schoolRequest.findMany({
      where: { status },
      orderBy: { id: "desc" },
      take: limit,
      skip: (page - 1) * limit,
    });
    res.json({ success: true, data });
  },
  async approve(req, res) {
    const data = await onboarding.approve(
      principal(res).id,
      input.id.parse(req.params.id),
      input.approval.parse(req.body),
    );
    res.json({ success: true, data });
  },
  async reject(req, res) {
    res.json({
      success: true,
      data: await onboarding.reject(
        principal(res).id,
        input.id.parse(req.params.id),
        input.reason.parse(req.body).reason,
      ),
    });
  },
  catalog(_req, res) {
    res.json({ success: true, data: onboarding.administratorKeys });
  },
  async firstAdmin(req, res) {
    const data = await onboarding.firstAdmin(
      principal(res).id,
      input.id.parse(req.params.id),
      input.admin.parse(req.body),
    );
    res.status(201).json({ success: true, data });
  },
  async retry(req, res) {
    res.json({
      success: true,
      data: await onboarding.invite(
        principal(res).id,
        input.id.parse(req.params.id),
        input.id.parse(req.params.userId),
      ),
    });
  },
} satisfies Record<string, RequestHandler>;
export function state(action: "activate" | "block" | "unblock" | "delete" | "restore"): RequestHandler {
  return async (req, res) => {
    const data = await SchoolService.state(
      principal(res).id,
      input.id.parse(req.params.id),
      action,
      action === "block" ? input.reason.parse(req.body).reason : undefined,
      req.params.userId ? input.id.parse(req.params.userId) : undefined,
    );
    res.json({ success: true, data });
  };
}
