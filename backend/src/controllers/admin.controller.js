import asyncHandler from '../utils/asyncHandler.js';
import * as adminService from '../services/admin.service.js';

export const listUsers = asyncHandler(async (req, res) => {
  res.json(await adminService.listUsers(req.query));
});

export const getStats = asyncHandler(async (req, res) => {
  res.json(await adminService.getStats());
});

export const updateUser = asyncHandler(async (req, res) => {
  res.json({ user: await adminService.updateUser(req.params.id, req.user.id, req.body) });
});
